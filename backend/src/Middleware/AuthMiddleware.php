<?php

class AuthMiddleware {
    public static function auth($roles = []) {
        session_start();
        if (!isset($_SESSION['user_id'])) {
            http_response_code(401);
            echo json_encode(['error' => '请先登录']);
            exit;
        }

        if (!empty($roles) && !in_array($_SESSION['role'], $roles)) {
            http_response_code(403);
            echo json_encode(['error' => '权限不足']);
            exit;
        }
    }
}
