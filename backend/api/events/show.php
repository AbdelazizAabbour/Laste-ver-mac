<?php
/**
 * ============================================================================
 * MACROEVE - PLATEFORME DE GESTION D'ÉVÉNEMENTS
 * Fichier : api/events/show.php
 * Description : Détails, modification et suppression d'événement avec image
 * Méthodes : GET, PUT, DELETE
 * ============================================================================
 */

error_reporting(0);
ini_set('display_errors', 0);

require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../config/helpers.php';

setCorsHeaders();

$eventId = isset($_GET['id']) ? (int)$_GET['id'] : 0;

if ($eventId <= 0) {
    errorResponse('ID d\'événement invalide');
}

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        getEvent($eventId);
        break;
    case 'PUT':
        updateEvent($eventId);
        break;
    case 'POST':
        // Pour l'update avec fichier (multipart)
        if (isset($_GET['_method']) && $_GET['_method'] === 'PUT') {
            updateEventWithImage($eventId);
        } else {
            errorResponse('Méthode non autorisée', 405);
        }
        break;
    case 'DELETE':
        deleteEvent($eventId);
        break;
    default:
        errorResponse('Méthode non autorisée', 405);
}

/**
 * GET - Récupère les détails d'un événement
 */
function getEvent(int $eventId): void {
    try {
        $db = Database::getInstance();
        $baseUrl = getBaseUrl();
        
        $event = $db->fetchOne(
            "SELECT e.*, 
                    u.username as creator_name,
                    fn_get_available_spots(e.id) as available_spots,
                    fn_is_event_full(e.id) as is_full,
                    fn_get_event_status_label(e.status) as status_label
             FROM events e
             LEFT JOIN users u ON e.created_by = u.id
             WHERE e.id = ?",
            [$eventId]
        );
        
        if (!$event) {
            errorResponse('Événement non trouvé', 404);
        }
        
        // Ajouter l'URL de l'image
        $event['image_url'] = $event['image'] ? $baseUrl . '/uploads/events/' . $event['image'] : null;
        
        $participants = $db->fetchAll(
            "SELECT u.id, u.username, p.registration_date, p.status
             FROM participations p
             JOIN users u ON p.user_id = u.id
             WHERE p.event_id = ? AND p.status = 'registered'
             ORDER BY p.registration_date ASC",
            [$eventId]
        );
        
        $evaluations = $db->fetchAll(
            "SELECT ev.*, u.username
             FROM evaluations ev
             JOIN users u ON ev.user_id = u.id
             WHERE ev.event_id = ?
             ORDER BY ev.created_at DESC",
            [$eventId]
        );
        
        $userParticipation = null;
        $userEvaluation = null;
        
        if (isLoggedIn()) {
            $userId = getCurrentUserId();
            
            $participation = $db->fetchOne(
                "SELECT * FROM participations WHERE user_id = ? AND event_id = ?",
                [$userId, $eventId]
            );
            $userParticipation = $participation ?: null;
            
            $evaluation = $db->fetchOne(
                "SELECT * FROM evaluations WHERE user_id = ? AND event_id = ?",
                [$userId, $eventId]
            );
            $userEvaluation = $evaluation ?: null;
        }
        
        successResponse([
            'event' => [
                'id' => (int)$event['id'],
                'title' => $event['title'],
                'description' => $event['description'],
                'image' => $event['image_url'],
                'image_name' => $event['image'],
                'event_date' => $event['event_date'],
                'location' => $event['location'],
                'max_capacity' => (int)$event['max_capacity'],
                'current_participants' => (int)$event['current_participants'],
                'available_spots' => (int)$event['available_spots'],
                'is_full' => (bool)$event['is_full'],
                'status' => $event['status'],
                'status_label' => $event['status_label'],
                'average_rating' => (float)$event['average_rating'],
                'total_ratings' => (int)$event['total_ratings'],
                'creator_name' => $event['creator_name'],
                'created_by' => (int)$event['created_by'],
                'created_at' => $event['created_at'],
                'updated_at' => $event['updated_at']
            ],
            'participants' => array_map(function($p) {
                return [
                    'id' => (int)$p['id'],
                    'username' => $p['username'],
                    'registration_date' => $p['registration_date'],
                    'status' => $p['status']
                ];
            }, $participants),
            'evaluations' => array_map(function($e) {
                return [
                    'id' => (int)$e['id'],
                    'user_id' => (int)$e['user_id'],
                    'username' => $e['username'],
                    'rating' => (int)$e['rating'],
                    'comment' => $e['comment'],
                    'created_at' => $e['created_at']
                ];
            }, $evaluations),
            'user_participation' => $userParticipation,
            'user_evaluation' => $userEvaluation
        ]);
        
    } catch (Exception $e) {
        logError('Erreur lors de la récupération de l\'événement', [
            'event_id' => $eventId,
            'error' => $e->getMessage()
        ]);
        errorResponse('Erreur lors de la récupération de l\'événement', 500);
    }
}

/**
 * PUT - Modifie un événement (sans image)
 */
function updateEvent(int $eventId): void {
    requireAdmin();
    
    $data = getJsonInput();
    
    try {
        $db = Database::getInstance();
        
        $event = $db->fetchOne("SELECT * FROM events WHERE id = ?", [$eventId]);
        
        if (!$event) {
            errorResponse('Événement non trouvé', 404);
        }
        
        $updates = [];
        $params = [];
        
        if (isset($data['title'])) {
            $title = sanitizeString($data['title']);
            if (strlen($title) >= 3 && strlen($title) <= 200) {
                $updates[] = "title = ?";
                $params[] = $title;
            }
        }
        
        if (isset($data['description'])) {
            $updates[] = "description = ?";
            $params[] = sanitizeString($data['description']);
        }
        
        if (isset($data['event_date'])) {
            $eventDate = $data['event_date'];
            if (strtotime($eventDate) !== false) {
                $updates[] = "event_date = ?";
                $params[] = $eventDate;
            }
        }
        
        if (isset($data['location'])) {
            $updates[] = "location = ?";
            $params[] = sanitizeString($data['location']);
        }
        
        if (isset($data['max_capacity'])) {
            $maxCapacity = (int)$data['max_capacity'];
            if ($maxCapacity >= $event['current_participants']) {
                $updates[] = "max_capacity = ?";
                $params[] = $maxCapacity;
            } else {
                errorResponse('La capacité ne peut pas être inférieure au nombre de participants actuels');
            }
        }
        
        if (isset($data['status'])) {
            $status = $data['status'];
            if (in_array($status, ['open', 'full', 'cancelled', 'completed'])) {
                $updates[] = "status = ?";
                $params[] = $status;
            }
        }
        
        if (empty($updates)) {
            errorResponse('Aucune donnée à mettre à jour');
        }
        
        $params[] = $eventId;
        
        $sql = "UPDATE events SET " . implode(', ', $updates) . " WHERE id = ?";
        $db->query($sql, $params);
        
        $db->query("CALL sp_update_event_status(?)", [$eventId]);
        
        $updatedEvent = $db->fetchOne(
            "SELECT e.*, u.username as creator_name
             FROM events e
             LEFT JOIN users u ON e.created_by = u.id
             WHERE e.id = ?",
            [$eventId]
        );
        
        $baseUrl = getBaseUrl();
        $updatedEvent['image_url'] = $updatedEvent['image'] ? $baseUrl . '/uploads/events/' . $updatedEvent['image'] : null;
        
        successResponse([
            'event' => $updatedEvent
        ], 'Événement mis à jour avec succès');
        
    } catch (Exception $e) {
        logError('Erreur lors de la mise à jour de l\'événement', [
            'event_id' => $eventId,
            'error' => $e->getMessage()
        ]);
        errorResponse('Erreur lors de la mise à jour', 500);
    }
}

/**
 * POST avec _method=PUT - Modifie un événement avec image
 */
function updateEventWithImage(int $eventId): void {
    requireAdmin();
    
    try {
        $db = Database::getInstance();
        
        $event = $db->fetchOne("SELECT * FROM events WHERE id = ?", [$eventId]);
        
        if (!$event) {
            errorResponse('Événement non trouvé', 404);
        }
        
        $data = $_POST;
        $updates = [];
        $params = [];
        
        if (isset($data['title']) && !empty($data['title'])) {
            $title = sanitizeString($data['title']);
            if (strlen($title) >= 3 && strlen($title) <= 200) {
                $updates[] = "title = ?";
                $params[] = $title;
            }
        }
        
        if (isset($data['description'])) {
            $updates[] = "description = ?";
            $params[] = sanitizeString($data['description']);
        }
        
        if (isset($data['event_date']) && !empty($data['event_date'])) {
            $eventDate = $data['event_date'];
            if (strtotime($eventDate) !== false) {
                $updates[] = "event_date = ?";
                $params[] = $eventDate;
            }
        }
        
        if (isset($data['location']) && !empty($data['location'])) {
            $updates[] = "location = ?";
            $params[] = sanitizeString($data['location']);
        }
        
        if (isset($data['max_capacity'])) {
            $maxCapacity = (int)$data['max_capacity'];
            if ($maxCapacity >= $event['current_participants']) {
                $updates[] = "max_capacity = ?";
                $params[] = $maxCapacity;
            }
        }
        
        if (isset($data['status'])) {
            $status = $data['status'];
            if (in_array($status, ['open', 'full', 'cancelled', 'completed'])) {
                $updates[] = "status = ?";
                $params[] = $status;
            }
        }
        
        // Traitement de l'image
        if (isset($_FILES['image']) && $_FILES['image']['error'] === UPLOAD_ERR_OK) {
            $newImageName = uploadEventImage($_FILES['image']);
            if ($newImageName) {
                // Supprimer l'ancienne image
                if ($event['image']) {
                    $oldImagePath = __DIR__ . '/../../uploads/events/' . $event['image'];
                    if (file_exists($oldImagePath)) {
                        unlink($oldImagePath);
                    }
                }
                $updates[] = "image = ?";
                $params[] = $newImageName;
            }
        }
        
        // Supprimer l'image si demandé
        if (isset($data['remove_image']) && $data['remove_image'] === '1') {
            if ($event['image']) {
                $oldImagePath = __DIR__ . '/../../uploads/events/' . $event['image'];
                if (file_exists($oldImagePath)) {
                    unlink($oldImagePath);
                }
            }
            $updates[] = "image = NULL";
        }
        
        if (!empty($updates)) {
            $params[] = $eventId;
            $sql = "UPDATE events SET " . implode(', ', $updates) . " WHERE id = ?";
            $db->query($sql, $params);
        }
        
        $updatedEvent = $db->fetchOne(
            "SELECT e.*, u.username as creator_name
             FROM events e
             LEFT JOIN users u ON e.created_by = u.id
             WHERE e.id = ?",
            [$eventId]
        );
        
        $baseUrl = getBaseUrl();
        $updatedEvent['image_url'] = $updatedEvent['image'] ? $baseUrl . '/uploads/events/' . $updatedEvent['image'] : null;
        
        successResponse([
            'event' => $updatedEvent
        ], 'Événement mis à jour avec succès');
        
    } catch (Exception $e) {
        logError('Erreur lors de la mise à jour de l\'événement', [
            'event_id' => $eventId,
            'error' => $e->getMessage()
        ]);
        errorResponse('Erreur lors de la mise à jour', 500);
    }
}

/**
 * DELETE - Supprime un événement
 */
function deleteEvent(int $eventId): void {
    requireAdmin();
    
    try {
        $db = Database::getInstance();
        
        $event = $db->fetchOne("SELECT * FROM events WHERE id = ?", [$eventId]);
        
        if (!$event) {
            errorResponse('Événement non trouvé', 404);
        }
        
        // Supprimer l'image associée
        if ($event['image']) {
            $imagePath = __DIR__ . '/../../uploads/events/' . $event['image'];
            if (file_exists($imagePath)) {
                unlink($imagePath);
            }
        }
        
        try {
            $db->query("DELETE FROM events WHERE id = ?", [$eventId]);
            successResponse(null, 'Événement supprimé avec succès');
        } catch (PDOException $e) {
            if (strpos($e->getMessage(), 'participants sont inscrits') !== false) {
                errorResponse('Impossible de supprimer : des participants sont inscrits à cet événement');
            }
            throw $e;
        }
        
    } catch (Exception $e) {
        logError('Erreur lors de la suppression de l\'événement', [
            'event_id' => $eventId,
            'error' => $e->getMessage()
        ]);
        errorResponse('Erreur lors de la suppression', 500);
    }
}

/**
 * Upload une image d'événement
 */
function uploadEventImage(array $file): string|false {
    $allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    $maxSize = 5 * 1024 * 1024;
    
    if (!in_array($file['type'], $allowedTypes)) {
        return false;
    }
    
    if ($file['size'] > $maxSize) {
        return false;
    }
    
    $uploadDir = __DIR__ . '/../../uploads/events/';
    if (!is_dir($uploadDir)) {
        mkdir($uploadDir, 0755, true);
    }
    
    $extension = pathinfo($file['name'], PATHINFO_EXTENSION);
    $fileName = 'event_' . time() . '_' . uniqid() . '.' . strtolower($extension);
    
    $destination = $uploadDir . $fileName;
    if (move_uploaded_file($file['tmp_name'], $destination)) {
        return $fileName;
    }
    
    return false;
}

/**
 * Obtenir l'URL de base de l'API
 */
function getBaseUrl(): string {
    $protocol = isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on' ? 'https' : 'http';
    $host = $_SERVER['HTTP_HOST'];
    return $protocol . '://' . $host;
}