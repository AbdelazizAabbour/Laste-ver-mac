<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Credentials: true');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once __DIR__ . '/../../config/database.php';


if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Méthode non autorisée']);
    exit();
}


$data = json_decode(file_get_contents('php://input'), true);
$token = trim($data['token'] ?? '');
$password = $data['password'] ?? '';


if (empty($token)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Token manquant']);
    exit();
}

if (empty($password)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Le mot de passe est requis']);
    exit();
}

if (strlen($password) < 6) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Le mot de passe doit contenir au moins 6 caractères']);
    exit();
}

try {
    $db = Database::getInstance()->getConnection();
    
    // Vérifier le token
    $stmt = $db->prepare("
        SELECT pr.*, u.email, u.username 
        FROM password_resets pr 
        JOIN users u ON pr.user_id = u.id 
        WHERE pr.token = ? AND pr.expires_at > NOW()
    ");
    $stmt->execute([$token]);
    $reset = $stmt->fetch(PDO::FETCH_ASSOC);
    
    if (!$reset) {
        http_response_code(400);
        echo json_encode([
            'success' => false, 
            'error' => 'Lien invalide ou expiré. Veuillez demander un nouveau lien de réinitialisation.'
        ]);
        exit();
    }
    
    // Hasher le nouveau mot de passe
    $hashedPassword = password_hash($password, PASSWORD_DEFAULT);
    
    
    $stmt = $db->prepare("UPDATE users SET password = ? WHERE id = ?");
    $stmt->execute([$hashedPassword, $reset['user_id']]);
    
    
    $stmt = $db->prepare("DELETE FROM password_resets WHERE user_id = ?");
    $stmt->execute([$reset['user_id']]);
    
    // Optionnel : Envoyer un email de confirmation
    $to = $reset['email'];
    $subject = "MacroEvent - Mot de passe modifié";
    
    $htmlMessage = "
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset='UTF-8'>
        <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #1B8B3D, #0F5C28); padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .header h1 { color: white; margin: 0; font-size: 24px; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .success { background: #d4edda; border: 1px solid #28a745; padding: 15px; border-radius: 5px; text-align: center; }
            .footer { text-align: center; margin-top: 20px; color: #888; font-size: 12px; }
        </style>
    </head>
    <body>
        <div class='container'>
            <div class='header'>
                <h1> MacroEvent</h1>
            </div>
            <div class='content'>
                <h2>Bonjour {$reset['username']},</h2>
                
                <div class='success'>
                    <h3> Mot de passe modifié avec succès !</h3>
                </div>
                
                <p>Votre mot de passe a été réinitialisé avec succès.</p>
                <p>Vous pouvez maintenant vous connecter avec votre nouveau mot de passe.</p>
                
                <p><strong> Si vous n'avez pas effectué cette modification</strong>, veuillez nous contacter immédiatement à support@macroeve.ma</p>
            </div>
            <div class='footer'>
                <p>© 2024 MacroEvent - Votre plateforme de gestion d'événements</p>
            </div>
        </div>
    </body>
    </html>
    ";
    
    $headers = "MIME-Version: 1.0\r\n";
    $headers .= "Content-Type: text/html; charset=UTF-8\r\n";
    $headers .= "From: MacroEvent <noreply@macroeve.ma>\r\n";
    
    @mail($to, $subject, $htmlMessage, $headers);
    
    echo json_encode([
        'success' => true,
        'message' => 'Votre mot de passe a été réinitialisé avec succès !'
    ]);
    
} catch (PDOException $e) {
    error_log("Reset Password Error: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => 'Erreur serveur']);
}
?>