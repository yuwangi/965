<?php
require_once __DIR__ . '/backend/src/Services/DingTalkService.php';
require_once __DIR__ . '/backend/config/database.php';

try {
    echo "Testing DingTalk Service...\n";
    $service = new DingTalkService();
    $result = $service->sendText("Test notification from Shift System");
    echo "Result: " . json_encode($result) . "\n";
} catch (Exception $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
