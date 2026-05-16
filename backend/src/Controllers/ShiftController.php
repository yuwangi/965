<?php
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../src/Middleware/AuthMiddleware.php';

class ShiftController {
    public function index() {
        AuthMiddleware::auth();
        $month = $_GET['month'] ?? date('Y-m');
        $dept_id = $_GET['department_id'] ?? null;
        
        $db = Database::getInstance()->getConnection();
        $sql = "SELECT s.*, u.username, u.department_id 
                FROM shifts s 
                JOIN users u ON s.user_id = u.id 
                WHERE s.shift_date LIKE :month";
        
        $params = [':month' => $month . '%'];
        if ($dept_id) {
            $sql .= " AND u.department_id = :dept_id";
            $params[':dept_id'] = $dept_id;
        }

        $stmt = $db->prepare($sql);
        $stmt->execute($params);
        echo json_encode($stmt->fetchAll());
    }

    public function save() {
        AuthMiddleware::auth(['admin']);
        $data = json_decode(file_get_contents('php://input'), true);
        
        $db = Database::getInstance()->getConnection();
        $stmt = $db->prepare("INSERT INTO shifts (user_id, shift_date, shift_type) 
                            VALUES (:user_id, :shift_date, :shift_type) 
                            ON DUPLICATE KEY UPDATE shift_type = :shift_type");
        
        $count = 0;
        foreach ($data['shifts'] as $shift) {
            $stmt->execute([
                ':user_id' => $shift['user_id'],
                ':shift_date' => $shift['shift_date'],
                ':shift_type' => $shift['shift_type']
            ]);
            $count++;
        }
        
        echo json_encode(['message' => "$count shifts saved"]);
    }

    public function stats() {
        AuthMiddleware::auth();
        $date = $_GET['date'] ?? date('Y-m-d');
        $dept_id = $_GET['department_id'] ?? null;
        
        $db = Database::getInstance()->getConnection();
        $sql = "SELECT shift_type, COUNT(*) as count 
                FROM shifts s
                JOIN users u ON s.user_id = u.id
                WHERE s.shift_date = :date";
        
        $params = [':date' => $date];
        if ($dept_id) {
            $sql .= " AND u.department_id = :dept_id";
            $params[':dept_id'] = $dept_id;
        }
        $sql .= " GROUP BY shift_type";

        $stmt = $db->prepare($sql);
        $stmt->execute($params);
        echo json_encode($stmt->fetchAll());
    }

    public function userStats() {
        AuthMiddleware::auth();
        $user_id = $_GET['user_id'] ?? $_SESSION['user_id'];
        $month = $_GET['month'] ?? date('Y-m');

        $db = Database::getInstance()->getConnection();
        
        // Get month limits
        $stmt = $db->prepare("SELECT * FROM rest_limits WHERE month = :month");
        $stmt->execute([':month' => $month]);
        $limit = $stmt->fetch();

        $stmt = $db->prepare("SELECT COUNT(*) as rest_count FROM shifts 
                            WHERE user_id = :user_id AND shift_date LIKE :month AND shift_type = 'rest'");
        $stmt->execute([':user_id' => $user_id, ':month' => $month . '%']);
        $rest_done = $stmt->fetch()['rest_count'];

        echo json_encode([
            'rest_done' => $rest_done,
            'max_rest' => $limit['max_rest_days'] ?? 8,
            'remaining' => ($limit['max_rest_days'] ?? 8) - $rest_done
        ]);
    }

    public function getRestLimits() {
        AuthMiddleware::auth();
        $month = $_GET['month'] ?? date('Y-m');
        $db = Database::getInstance()->getConnection();
        $stmt = $db->prepare("SELECT * FROM rest_limits WHERE month = :month");
        $stmt->execute([':month' => $month]);
        echo json_encode($stmt->fetch() ?: [
            'month' => $month,
            'max_rest_days' => 8,
            'max_morning_rest' => 2,
            'max_afternoon_rest' => 2
        ]);
    }

    public function saveRestLimits() {
        AuthMiddleware::auth(['admin']);
        $data = json_decode(file_get_contents('php://input'), true);
        $db = Database::getInstance()->getConnection();
        $stmt = $db->prepare("INSERT INTO rest_limits (month, max_rest_days, max_morning_rest, max_afternoon_rest) 
                            VALUES (:month, :max_rest, :max_m, :max_a) 
                            ON DUPLICATE KEY UPDATE max_rest_days = :max_rest, max_morning_rest = :max_m, max_afternoon_rest = :max_a");
        $stmt->execute([
            ':month' => $data['month'],
            ':max_rest' => $data['max_rest_days'],
            ':max_m' => $data['max_morning_rest'],
            ':max_a' => $data['max_afternoon_rest']
        ]);
        echo json_encode(['message' => 'Limits saved']);
    }
}
