<?php

class Database {
    private static $instance = null;
    private $conn;

    private $host;
    private $db_name;
    private $username;
    private $password;

    private function __construct() {
        $this->host = getenv('MYSQL_HOST') ?: 'db';
        $this->db_name = getenv('MYSQL_DATABASE') ?: 'shift_db';
        $this->username = getenv('MYSQL_USER') ?: 'user';
        $this->password = getenv('MYSQL_PASSWORD') ?: 'password';

        try {
            $dsn = "mysql:host={$this->host};dbname={$this->db_name};charset=utf8mb4";
            $this->conn = new PDO($dsn, $this->username, $this->password);
            $this->conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            $this->conn->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
        } catch(PDOException $e) {
            // Log error but don't expose in production
            error_log("Connection error: " . $e->getMessage());
            die(json_encode(["error" => "Database connection failed"]));
        }
    }

    public static function getInstance() {
        if (self::$instance == null) {
            self::$instance = new Database();
        }
        return self::$instance;
    }

    public function getConnection() {
        return $this->conn;
    }
}
