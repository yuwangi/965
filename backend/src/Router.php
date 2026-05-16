<?php

class Router {
    private $routes = [];

    public function add($method, $path, $callback) {
        $path =preg_replace('/\{([a-zA-Z0-9_]+)\}/', '(?P<$1>[a-zA-Z0-9_]+)', $path);
        $this->routes[] = [
            'method' => $method,
            'path' => '#^' . $path . '$#',
            'callback' => $callback
        ];
    }

    public function run() {
        $method = $_SERVER['REQUEST_METHOD'];
        $path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
        
        // Handle subdirectory if any (e.g. if we are in /api/)
        // For simplicity, we assume we match from the root of the domain in the container
        
        foreach ($this->routes as $route) {
            if ($route['method'] === $method && preg_match($route['path'], $path, $matches)) {
                $params = array_filter($matches, 'is_string', ARRAY_FILTER_USE_KEY);
                return call_user_func_array($route['callback'], [$params]);
            }
        }

        http_response_code(404);
        echo json_encode(['error' => 'Not Found']);
    }
}
