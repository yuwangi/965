<?php
header("Access-Control-Allow-Origin: http://localhost:3000");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS, DELETE, PUT");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Access-Control-Allow-Credentials: true");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once __DIR__ . '/../src/Router.php';
require_once __DIR__ . '/../src/Controllers/AuthController.php';
require_once __DIR__ . '/../src/Controllers/UserController.php';
require_once __DIR__ . '/../src/Controllers/ShiftController.php';
require_once __DIR__ . '/../src/Controllers/NotificationController.php';
require_once __DIR__ . '/../src/Controllers/SystemController.php';

$router = new Router();

// Auth Routes
$auth = new AuthController();
$router->add('POST', '/api/login', [$auth, 'login']);
$router->add('POST', '/api/logout', [$auth, 'logout']);
$router->add('GET', '/api/auth/check', [$auth, 'check']);

// User Management
$user = new UserController();
$router->add('GET', '/api/users', [$user, 'index']);
$router->add('POST', '/api/users', [$user, 'create']);
$router->add('PUT', '/api/users/{id}', [$user, 'update']);
$router->add('DELETE', '/api/users/{id}', [$user, 'delete']);
$router->add('GET', '/api/departments', [$user, 'departments']);

// Shift & Rest Management
$shift = new ShiftController();
$router->add('GET', '/api/shifts', [$shift, 'index']);
$router->add('POST', '/api/shifts', [$shift, 'save']);
$router->add('GET', '/api/shifts/stats', [$shift, 'stats']);
$router->add('GET', '/api/shifts/user-stats', [$shift, 'userStats']);
$router->add('GET', '/api/shifts/limits', [$shift, 'getRestLimits']);
$router->add('POST', '/api/shifts/limits', [$shift, 'saveRestLimits']);

// Notifications
$notif = new NotificationController();
$router->add('GET', '/api/notifications', [$notif, 'index']);
$router->add('POST', '/api/notifications', [$notif, 'create']);
$router->add('POST', '/api/notifications/{id}/publish', [$notif, 'publish']);
$router->add('POST', '/api/notifications/{id}/resend', [$notif, 'resend']);
$router->add('DELETE', '/api/notifications/{id}', [$notif, 'delete']);

// System Config
$system = new SystemController();
$router->add('GET', '/api/config', [$system, 'getConfigs']);
$router->add('POST', '/api/config', [$system, 'updateConfig']);

$router->run();
