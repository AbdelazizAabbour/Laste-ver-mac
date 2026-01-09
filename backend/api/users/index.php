<?php
/**
 * API Users Management - MacroEvent
 * Version LOCALHOST - SANS authentification requise
 */

ini_set('display_errors', 1);
error_reporting(E_ALL);

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// ========== CONNEXION DATABASE LOCALHOST ==========
$host = 'localhost';
$dbname = 'event_platform';
$username = 'root';
$password = '';

try {
    $pdo = new PDO(
        "mysql:host=$host;dbname=$dbname;charset=utf8mb4",
        $username,
        $password,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
        ]
    );
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Connexion DB échouée: ' . $e->getMessage()]);
    exit();
}

$method = $_SERVER['REQUEST_METHOD'];

try {
    switch ($method) {
        
        // ========== GET - Récupérer les utilisateurs ==========
        case 'GET':
            if (isset($_GET['id'])) {
                $stmt = $pdo->prepare("SELECT id, username, email, role, created_at FROM users WHERE id = ?");
                $stmt->execute([$_GET['id']]);
                $user = $stmt->fetch();
                
                if (!$user) {
                    http_response_code(404);
                    echo json_encode(['success' => false, 'error' => 'Utilisateur non trouvé']);
                    exit();
                }
                
                $stmt2 = $pdo->prepare("SELECT COUNT(*) as count FROM participations WHERE user_id = ?");
                $stmt2->execute([$_GET['id']]);
                $partCount = $stmt2->fetch();
                
                $stmt3 = $pdo->prepare("SELECT COUNT(*) as count FROM evaluations WHERE user_id = ?");
                $stmt3->execute([$_GET['id']]);
                $evalCount = $stmt3->fetch();
                
                $user['total_participations'] = $partCount['count'] ?? 0;
                $user['total_evaluations'] = $evalCount['count'] ?? 0;
                
                echo json_encode(['success' => true, 'data' => $user]);
                
            } else {
                $search = isset($_GET['search']) ? '%' . $_GET['search'] . '%' : null;
                $role = isset($_GET['role']) ? $_GET['role'] : null;
                
                $sql = "SELECT u.id, u.username, u.email, u.role, u.created_at FROM users u WHERE 1=1";
                $params = [];
                
                if ($search) {
                    $sql .= " AND (u.username LIKE ? OR u.email LIKE ?)";
                    $params[] = $search;
                    $params[] = $search;
                }
                
                if ($role) {
                    $sql .= " AND u.role = ?";
                    $params[] = $role;
                }
                
                $sql .= " ORDER BY u.created_at DESC";
                
                $stmt = $pdo->prepare($sql);
                $stmt->execute($params);
                $users = $stmt->fetchAll();
                
                foreach ($users as &$u) {
                    $stmt2 = $pdo->prepare("SELECT COUNT(*) as count FROM participations WHERE user_id = ?");
                    $stmt2->execute([$u['id']]);
                    $partCount = $stmt2->fetch();
                    $u['total_participations'] = $partCount['count'] ?? 0;
                    
                    $stmt3 = $pdo->prepare("SELECT COUNT(*) as count FROM evaluations WHERE user_id = ?");
                    $stmt3->execute([$u['id']]);
                    $evalCount = $stmt3->fetch();
                    $u['total_evaluations'] = $evalCount['count'] ?? 0;
                }
                
                $totalUsers = count($users);
                $totalAdmins = count(array_filter($users, fn($u) => $u['role'] === 'admin'));
                $totalRegular = $totalUsers - $totalAdmins;
                
                echo json_encode([
                    'success' => true,
                    'data' => $users,
                    'stats' => [
                        'total' => $totalUsers,
                        'admins' => $totalAdmins,
                        'users' => $totalRegular
                    ]
                ]);
            }
            break;
            
        // ========== POST - Créer un utilisateur ==========
        case 'POST':
            $input = file_get_contents('php://input');
            $data = json_decode($input, true);
            
            if (empty($data['username']) || empty($data['email']) || empty($data['password'])) {
                http_response_code(400);
                echo json_encode(['success' => false, 'error' => 'Username, email et password requis']);
                exit();
            }
            
            $username = trim($data['username']);
            $email = trim($data['email']);
            $password = password_hash($data['password'], PASSWORD_DEFAULT);
            $role = isset($data['role']) ? $data['role'] : 'user';
            
            $stmt = $pdo->prepare("SELECT id FROM users WHERE email = ?");
            $stmt->execute([$email]);
            if ($stmt->fetch()) {
                http_response_code(400);
                echo json_encode(['success' => false, 'error' => 'Cet email existe déjà']);
                exit();
            }
            
            $stmt = $pdo->prepare("SELECT id FROM users WHERE username = ?");
            $stmt->execute([$username]);
            if ($stmt->fetch()) {
                http_response_code(400);
                echo json_encode(['success' => false, 'error' => 'Ce nom d\'utilisateur existe déjà']);
                exit();
            }
            
            $stmt = $pdo->prepare("INSERT INTO users (username, email, password, role, created_at) VALUES (?, ?, ?, ?, NOW())");
            $stmt->execute([$username, $email, $password, $role]);
            
            $userId = $pdo->lastInsertId();
            
            $stmt = $pdo->prepare("SELECT id, username, email, role, created_at FROM users WHERE id = ?");
            $stmt->execute([$userId]);
            $user = $stmt->fetch();
            
            http_response_code(201);
            echo json_encode([
                'success' => true,
                'message' => 'Utilisateur créé avec succès',
                'data' => $user
            ]);
            break;
            
        // ========== PUT - Modifier un utilisateur ==========
        case 'PUT':
            if (!isset($_GET['id'])) {
                http_response_code(400);
                echo json_encode(['success' => false, 'error' => 'ID requis']);
                exit();
            }
            
            $id = $_GET['id'];
            $input = file_get_contents('php://input');
            $data = json_decode($input, true);
            
            $stmt = $pdo->prepare("SELECT * FROM users WHERE id = ?");
            $stmt->execute([$id]);
            $user = $stmt->fetch();
            
            if (!$user) {
                http_response_code(404);
                echo json_encode(['success' => false, 'error' => 'Utilisateur non trouvé']);
                exit();
            }
            
            $username = isset($data['username']) ? trim($data['username']) : $user['username'];
            $email = isset($data['email']) ? trim($data['email']) : $user['email'];
            $role = isset($data['role']) ? $data['role'] : $user['role'];
            
            if ($email !== $user['email']) {
                $stmt = $pdo->prepare("SELECT id FROM users WHERE email = ? AND id != ?");
                $stmt->execute([$email, $id]);
                if ($stmt->fetch()) {
                    http_response_code(400);
                    echo json_encode(['success' => false, 'error' => 'Cet email est déjà utilisé']);
                    exit();
                }
            }
            
            if (!empty($data['password'])) {
                $password = password_hash($data['password'], PASSWORD_DEFAULT);
                $stmt = $pdo->prepare("UPDATE users SET username=?, email=?, password=?, role=? WHERE id=?");
                $stmt->execute([$username, $email, $password, $role, $id]);
            } else {
                $stmt = $pdo->prepare("UPDATE users SET username=?, email=?, role=? WHERE id=?");
                $stmt->execute([$username, $email, $role, $id]);
            }
            
            $stmt = $pdo->prepare("SELECT id, username, email, role, created_at FROM users WHERE id = ?");
            $stmt->execute([$id]);
            $updatedUser = $stmt->fetch();
            
            echo json_encode([
                'success' => true,
                'message' => 'Utilisateur modifié avec succès',
                'data' => $updatedUser
            ]);
            break;
            
        // ========== DELETE - Supprimer un utilisateur ==========
        case 'DELETE':
            if (!isset($_GET['id'])) {
                http_response_code(400);
                echo json_encode(['success' => false, 'error' => 'ID requis']);
                exit();
            }
            
            $id = $_GET['id'];
            
            $stmt = $pdo->prepare("SELECT * FROM users WHERE id = ?");
            $stmt->execute([$id]);
            $user = $stmt->fetch();
            
            if (!$user) {
                http_response_code(404);
                echo json_encode(['success' => false, 'error' => 'Utilisateur non trouvé']);
                exit();
            }
            
            if ($user['role'] === 'admin') {
                $stmt = $pdo->prepare("SELECT COUNT(*) as count FROM users WHERE role = 'admin'");
                $stmt->execute();
                $adminCount = $stmt->fetch();
                if ($adminCount['count'] <= 1) {
                    http_response_code(400);
                    echo json_encode(['success' => false, 'error' => 'Impossible de supprimer le dernier administrateur']);
                    exit();
                }
            }
            
            $stmt = $pdo->prepare("DELETE FROM participations WHERE user_id = ?");
            $stmt->execute([$id]);
            
            $stmt = $pdo->prepare("DELETE FROM evaluations WHERE user_id = ?");
            $stmt->execute([$id]);
            
            $stmt = $pdo->prepare("DELETE FROM users WHERE id = ?");
            $stmt->execute([$id]);
            
            echo json_encode([
                'success' => true,
                'message' => 'Utilisateur supprimé avec succès'
            ]);
            break;
            
        default:
            http_response_code(405);
            echo json_encode(['success' => false, 'error' => 'Méthode non autorisée']);
    }
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false, 
        'error' => 'Erreur serveur: ' . $e->getMessage()
    ]);
}