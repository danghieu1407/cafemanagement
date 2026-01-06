<?php

namespace App\Controllers;

use App\Models\Order;
use App\Database\Database;
use PDO;

class OrderController extends ApiController
{
    public function index(): void
    {
        try {
            $status = $_GET['status'] ?? null;
            
            if ($status) {
                $orders = Order::findByStatus($status);
            } else {
                $orders = Order::all();
            }
            
            $data = array_map(fn($o) => $o->toArray(), $orders);
            $this->successResponse($data);
        } catch (\Exception $e) {
            $this->errorResponse($e->getMessage(), 500);
        }
    }

    public function show(string $id): void
    {
        try {
            $order = Order::find($id);
            
            if (!$order) {
                $this->errorResponse('Order not found', 404);
                return;
            }
            
            $orderData = $order->toArray();
            $orderData['items'] = $order->getItems();
            
            $this->successResponse($orderData);
        } catch (\Exception $e) {
            $this->errorResponse($e->getMessage(), 500);
        }
    }

    public function store(): void
    {
        try {
            $data = $this->getJsonInput();
            
            if (!$data) {
                $this->errorResponse('Invalid JSON input');
                return;
            }

            if (!isset($data['items']) || empty($data['items'])) {
                $this->errorResponse('Order items are required');
                return;
            }

            $db = Database::getConnection();
            $db->beginTransaction();

            try {
                // Create order
                $order = new Order();
                $order->customer_id = $data['customer_id'] ?? null;
                $order->employee_id = $data['employee_id'] ?? null;
                $order->status = $data['status'] ?? 'pending';
                $order->payment_method = $data['payment_method'] ?? null;
                $order->payment_status = $data['payment_status'] ?? 'unpaid';
                $order->notes = $data['notes'] ?? null;
                $order->total_amount = 0;

                if (!$order->save()) {
                    throw new \Exception('Failed to create order');
                }

                // Calculate total and create order items
                $total = 0;
                foreach ($data['items'] as $item) {
                    $productId = $item['product_id'];
                    $quantity = (int)($item['quantity'] ?? 1);
                    
                    // Get product price
                    $productStmt = $db->prepare("SELECT price, stock_quantity FROM products WHERE id = :id");
                    $productStmt->execute(['id' => $productId]);
                    $product = $productStmt->fetch();
                    
                    if (!$product) {
                        throw new \Exception("Product not found: {$productId}");
                    }

                    if ($product['stock_quantity'] < $quantity) {
                        throw new \Exception("Insufficient stock for product");
                    }

                    $unitPrice = (float)$product['price'];
                    $subtotal = $unitPrice * $quantity;
                    $total += $subtotal;

                    // Insert order item
                    $itemStmt = $db->prepare("
                        INSERT INTO order_items (order_id, product_id, quantity, unit_price, subtotal)
                        VALUES (:order_id, :product_id, :quantity, :unit_price, :subtotal)
                    ");
                    $itemStmt->execute([
                        'order_id' => $order->id,
                        'product_id' => $productId,
                        'quantity' => $quantity,
                        'unit_price' => $unitPrice,
                        'subtotal' => $subtotal
                    ]);

                    // Update product stock
                    $updateStmt = $db->prepare("
                        UPDATE products 
                        SET stock_quantity = stock_quantity - :quantity
                        WHERE id = :id
                    ");
                    $updateStmt->execute([
                        'quantity' => $quantity,
                        'id' => $productId
                    ]);
                }

                // Update order total
                $order->total_amount = $total;
                $order->save();

                $db->commit();

                $orderData = $order->toArray();
                $orderData['items'] = $order->getItems();
                
                $this->successResponse($orderData, 'Order created successfully', 201);
            } catch (\Exception $e) {
                $db->rollBack();
                throw $e;
            }
        } catch (\Exception $e) {
            $this->errorResponse($e->getMessage(), 500);
        }
    }

    public function update(string $id): void
    {
        try {
            $order = Order::find($id);
            
            if (!$order) {
                $this->errorResponse('Order not found', 404);
                return;
            }

            $data = $this->getJsonInput();
            
            if (!$data) {
                $this->errorResponse('Invalid JSON input');
                return;
            }

            if (isset($data['customer_id'])) $order->customer_id = $data['customer_id'];
            if (isset($data['employee_id'])) $order->employee_id = $data['employee_id'];
            if (isset($data['status'])) $order->status = $data['status'];
            if (isset($data['payment_method'])) $order->payment_method = $data['payment_method'];
            if (isset($data['payment_status'])) $order->payment_status = $data['payment_status'];
            if (isset($data['notes'])) $order->notes = $data['notes'];

            if ($order->save()) {
                $orderData = $order->toArray();
                $orderData['items'] = $order->getItems();
                $this->successResponse($orderData, 'Order updated successfully');
            } else {
                $this->errorResponse('Failed to update order', 500);
            }
        } catch (\Exception $e) {
            $this->errorResponse($e->getMessage(), 500);
        }
    }

    public function delete(string $id): void
    {
        try {
            $order = Order::find($id);
            
            if (!$order) {
                $this->errorResponse('Order not found', 404);
                return;
            }

            if ($order->delete()) {
                $this->successResponse(null, 'Order deleted successfully');
            } else {
                $this->errorResponse('Failed to delete order', 500);
            }
        } catch (\Exception $e) {
            $this->errorResponse($e->getMessage(), 500);
        }
    }
}




