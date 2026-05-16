<?php

class DingTalkService {
    public static function send($webhook, $secret, $message) {
        if (empty($webhook)) return ['error' => 'Webhook not configured'];

        $timestamp = round(microtime(true) * 1000);
        $sign = "";
        if (!empty($secret)) {
            $stringToSign = $timestamp . "\n" . $secret;
            $sign = urlencode(base64_encode(hash_hmac('sha256', $stringToSign, $secret, true)));
            $webhook .= "&timestamp=" . $timestamp . "&sign=" . $sign;
        }

        $data = [
            'msgtype' => 'text',
            'text' => [
                'content' => $message
            ]
        ];

        $ch = curl_init($webhook);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
        curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
        
        $response = curl_exec($ch);
        curl_close($ch);
        
        return json_decode($response, true);
    }
}
