<?php
require_once __DIR__ . '/../config/database.php';

try {
    $db = Database::getInstance()->getConnection();

    // 1. Run Schema
    $sql = file_get_contents(__DIR__ . '/schema.sql');
    $db->exec($sql);
    echo "Schema created successfully.\n";

    // Clear existing data to prevent duplicates
    $db->exec("SET FOREIGN_KEY_CHECKS = 0");
    $db->exec("TRUNCATE TABLE departments");
    $db->exec("TRUNCATE TABLE users");
    $db->exec("TRUNCATE TABLE system_config");
    $db->exec("SET FOREIGN_KEY_CHECKS = 1");
    echo "Tables cleared.\n";

    // 2. Seed Departments
    $departments = ['技术部', '人事部', '销售部', '运营部'];
    $stmt = $db->prepare("INSERT IGNORE INTO departments (name) VALUES (:name)");
    foreach ($departments as $dept) {
        $stmt->execute([':name' => $dept]);
    }
    echo "Departments seeded.\n";

    // 3. Seed Admin User
    $adminPass = password_hash('admin123', PASSWORD_BCRYPT);
    $stmt = $db->prepare("INSERT IGNORE INTO users (username, password, role) VALUES ('admin', :pass, 'admin')");
    $stmt->execute([':pass' => $adminPass]);
    echo "Admin user seeded.\n";

    // 4. Seed Config
    $configs = [
        ['dingtalk_webhook', '', '钉钉机器人 Webhook 地址'],
        ['dingtalk_secret', '', '钉钉机器人加签密钥'],
        ['min_attendance_threshold', '4', '每日最低出勤人数阈值']
    ];
    $stmt = $db->prepare("INSERT IGNORE INTO system_config (config_key, config_value, description) VALUES (:key, :val, :desc)");
    foreach ($configs as $conf) {
        $stmt->execute([':key' => $conf[0], ':val' => $conf[1], ':desc' => $conf[2]]);
    }
    echo "System config seeded.\n";

} catch (Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
