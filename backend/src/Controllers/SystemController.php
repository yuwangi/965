<?php
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../src/Middleware/AuthMiddleware.php';

class SystemController {
    public function getConfigs() {
        AuthMiddleware::auth(['admin']);
        $db = Database::getInstance()->getConnection();
        $stmt = $db->query("SELECT * FROM system_config");
        echo json_encode($stmt->fetchAll());
    }

    public function updateConfig() {
        AuthMiddleware::auth(['admin']);
        $data = json_decode(file_get_contents('php://input'), true);
        $db = Database::getInstance()->getConnection();
        
        $stmt = $db->prepare("UPDATE system_config SET config_value = :val WHERE config_key = :key");
        foreach ($data['configs'] as $key => $val) {
            $stmt->execute([':key' => $key, ':val' => $val]);
        }
        
        echo json_encode(['message' => 'Configuration updated']);
    }
}
