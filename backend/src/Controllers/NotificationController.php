<?php
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../src/Middleware/AuthMiddleware.php';
require_once __DIR__ . '/../../src/Services/DingTalkService.php';

class NotificationController {
    public function index() {
        AuthMiddleware::auth();
        $db = Database::getInstance()->getConnection();
        $stmt = $db->query("SELECT * FROM notifications ORDER BY created_at DESC");
        echo json_encode($stmt->fetchAll());
    }

    public function create() {
        AuthMiddleware::auth(['admin']);
        $data = json_decode(file_get_contents('php://input'), true);
        
        // Convert empty string to NULL for datetime field
        $expireTime = !empty($data['expire_time']) ? $data['expire_time'] : null;
        
        $db = Database::getInstance()->getConnection();
        $stmt = $db->prepare("INSERT INTO notifications (title, message, expire_time) VALUES (:title, :message, :expire)");
        $stmt->execute([
            ':title' => $data['title'],
            ':message' => $data['message'],
            ':expire' => $expireTime
        ]);
        
        // Auto-send if it's a new system notification and DingTalk is configured?
        // Requirement: "系统通知管理（添加、发布、取消发布、删除通知）"
        
        echo json_encode(['message' => 'Notification created']);
    }

    public function publish($params) {
        AuthMiddleware::auth(['admin']);
        $db = Database::getInstance()->getConnection();
        
        // Update status to active
        $stmt = $db->prepare("UPDATE notifications SET status = 'active', publish_time = CURRENT_TIMESTAMP WHERE id = :id");
        $stmt->execute([':id' => $params['id']]);
        
        // Trigger DingTalk
        $this->sendToDingTalk($params['id']);
        
        echo json_encode(['message' => 'Notification published and sent to DingTalk']);
    }

    private function sendToDingTalk($id) {
        $db = Database::getInstance()->getConnection();
        $stmt = $db->prepare("SELECT * FROM notifications WHERE id = :id");
        $stmt->execute([':id' => $id]);
        $notif = $stmt->fetch();
        
        $stmt = $db->prepare("SELECT config_value FROM system_config WHERE config_key = :key");
        $stmt->execute([':key' => 'dingtalk_webhook']);
        $webhook = $stmt->fetch()['config_value'];
        
        $stmt->execute([':key' => 'dingtalk_secret']);
        $secret = $stmt->fetch()['config_value'] ?? '';
        
        if ($webhook) {
            $msg = "【系统通知】" . $notif['title'] . "\n" . $notif['message'];
            DingTalkService::send($webhook, $secret, $msg);
        }
    }

    public function delete($params) {
        AuthMiddleware::auth(['admin']);
        $db = Database::getInstance()->getConnection();
        $stmt = $db->prepare("DELETE FROM notifications WHERE id = :id");
        $stmt->execute([':id' => $params['id']]);
        echo json_encode(['message' => 'Notification deleted']);
    }

    public function resend($params) {
        AuthMiddleware::auth(['admin']);
        $this->sendToDingTalk($params['id']);
        echo json_encode(['message' => 'Notification resent']);
    }
}
