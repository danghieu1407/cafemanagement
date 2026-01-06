<?php

require_once __DIR__ . '/../vendor/autoload.php';

use App\Router;
use App\Controllers\ProductController;
use App\Controllers\CategoryController;
use App\Controllers\OrderController;

// CORS headers
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$router = new Router();

// Categories routes
$router->get('/api/categories', function() {
    (new CategoryController())->index();
});

$router->get('/api/categories/{id}', function($id) {
    (new CategoryController())->show($id);
});

$router->post('/api/categories', function() {
    (new CategoryController())->store();
});

$router->put('/api/categories/{id}', function($id) {
    (new CategoryController())->update($id);
});

$router->delete('/api/categories/{id}', function($id) {
    (new CategoryController())->delete($id);
});

// Products routes
$router->get('/api/products', function() {
    (new ProductController())->index();
});

$router->get('/api/products/{id}', function($id) {
    (new ProductController())->show($id);
});

$router->post('/api/products', function() {
    (new ProductController())->store();
});

$router->put('/api/products/{id}', function($id) {
    (new ProductController())->update($id);
});

$router->delete('/api/products/{id}', function($id) {
    (new ProductController())->delete($id);
});

// Orders routes
$router->get('/api/orders', function() {
    (new OrderController())->index();
});

$router->get('/api/orders/{id}', function($id) {
    (new OrderController())->show($id);
});

$router->post('/api/orders', function() {
    (new OrderController())->store();
});

$router->put('/api/orders/{id}', function($id) {
    (new OrderController())->update($id);
});

$router->delete('/api/orders/{id}', function($id) {
    (new OrderController())->delete($id);
});

// Health check
$router->get('/api/health', function() {
    header('Content-Type: application/json');
    echo json_encode([
        'status' => 'ok',
        'message' => 'Cafe Management API is running',
        'timestamp' => date('Y-m-d H:i:s')
    ], JSON_UNESCAPED_UNICODE);
});

$router->get('/', function() {
    header('Content-Type: application/json');
    echo json_encode([
        'message' => 'Cafe Management API',
        'version' => '1.0.0',
        'endpoints' => [
            'GET /api/categories' => 'List all categories',
            'GET /api/categories/{id}' => 'Get category by ID',
            'POST /api/categories' => 'Create category',
            'PUT /api/categories/{id}' => 'Update category',
            'DELETE /api/categories/{id}' => 'Delete category',
            'GET /api/products' => 'List all products',
            'GET /api/products/{id}' => 'Get product by ID',
            'POST /api/products' => 'Create product',
            'PUT /api/products/{id}' => 'Update product',
            'DELETE /api/products/{id}' => 'Delete product',
            'GET /api/orders' => 'List all orders',
            'GET /api/orders/{id}' => 'Get order by ID',
            'POST /api/orders' => 'Create order',
            'PUT /api/orders/{id}' => 'Update order',
            'DELETE /api/orders/{id}' => 'Delete order',
            'GET /api/health' => 'Health check'
        ]
    ], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
});

$router->dispatch();




