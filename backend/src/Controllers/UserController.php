<?php
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../src/Middleware/AuthMiddleware.php';

class UserController {
    public function index() {
        AuthMiddleware::auth();
        $dept_id = $_GET['department_id'] ?? null;
        $db = Database::getInstance()->getConnection();
        
        $sql = "SELECT u.id, u.username, u.role, u.department_id, d.name as department_name 
                FROM users u 
                LEFT JOIN departments d ON u.department_id = d.id";
        
        if ($dept_id) {
            $sql .= " WHERE u.department_id = :dept_id";
            $stmt = $db->prepare($sql);
            $stmt->execute([':dept_id' => $dept_id]);
        } else {
            $stmt = $db->query($sql);
        }
        
        echo json_encode($stmt->fetchAll());
    }

    public function create() {
        AuthMiddleware::auth(['admin']);
        $data = json_decode(file_get_contents('php://input'), true);
        
        $db = Database::getInstance()->getConnection();
        
        // Check for duplicate username
        $checkStmt = $db->prepare("SELECT id FROM users WHERE username = :username");
        $checkStmt->execute([':username' => $data['username']]);
        if ($checkStmt->fetch()) {
            http_response_code(409);
            echo json_encode(['error' => '用户名已存在，请使用其他用户名']);
            return;
        }

        $stmt = $db->prepare("INSERT INTO users (username, password, role, department_id) VALUES (:username, :password, :role, :department_id)");
        $stmt->execute([
            ':username' => $data['username'],
            ':password' => password_hash($data['password'], PASSWORD_BCRYPT),
            ':role' => $data['role'] ?? 'employee',
            ':department_id' => $data['department_id']
        ]);
        
        echo json_encode(['message' => 'User created']);
    }

    public function update($params) {
        $data = json_decode(file_get_contents('php://input'), true);
        AuthMiddleware::auth();
        
        // Employees can only change their own password, admins can change anyone's
        if ($_SESSION['role'] !== 'admin' && $_SESSION['user_id'] != $params['id']) {
            http_response_code(403);
            echo json_encode(['error' => 'Permission denied']);
            return;
        }

        $db = Database::getInstance()->getConnection();
        $fields = [];
        $values = [':id' => $params['id']];

        if (isset($data['password']) && !empty($data['password'])) {
            $fields[] = "password = :password";
            $values[':password'] = password_hash($data['password'], PASSWORD_BCRYPT);
        }

        if ($_SESSION['role'] === 'admin') {
            if (isset($data['role'])) {
                $fields[] = "role = :role";
                $values[':role'] = $data['role'];
            }
            if (isset($data['department_id'])) {
                $fields[] = "department_id = :department_id";
                $values[':department_id'] = $data['department_id'];
            }
        }

        if (empty($fields)) {
            echo json_encode(['message' => 'No changes']);
            return;
        }

        $sql = "UPDATE users SET " . implode(", ", $fields) . " WHERE id = :id";
        $stmt = $db->prepare($sql);
        $stmt->execute($values);
        
        echo json_encode(['message' => 'User updated']);
    }

    public function delete($params) {
        AuthMiddleware::auth(['admin']);
        $db = Database::getInstance()->getConnection();
        
        // Check if trying to delete admin account
        $stmt = $db->prepare("SELECT username FROM users WHERE id = :id");
        $stmt->execute([':id' => $params['id']]);
        $user = $stmt->fetch();
        
        if ($user && $user['username'] === 'admin') {
            http_response_code(403);
            echo json_encode(['error' => 'Cannot delete admin account']);
            return;
        }
        
        // Requirement: 自动清理离职员工的排班记录
        // Our DB has ON DELETE CASCADE on shifts table, so deleting user automatically clears shifts.
        $stmt = $db->prepare("DELETE FROM users WHERE id = :id");
        $stmt->execute([':id' => $params['id']]);
        
        echo json_encode(['message' => 'User deleted and shifts cleared']);
    }

    public function departments() {
        AuthMiddleware::auth();
        $db = Database::getInstance()->getConnection();
        $stmt = $db->query("SELECT * FROM departments");
        echo json_encode($stmt->fetchAll());
    }
}
