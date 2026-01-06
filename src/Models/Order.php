<?php

namespace App\Models;

use App\Database\Database;
use PDO;

class Order
{
    public string $id;
    public ?string $customer_id;
    public ?string $employee_id;
    public string $order_number;
    public string $status;
    public float $total_amount;
    public ?string $payment_method;
    public string $payment_status;
    public ?string $notes;
    public string $created_at;
    public string $updated_at;

    public static function all(): array
    {
        $db = Database::getConnection();
        $stmt = $db->query("SELECT * FROM orders ORDER BY created_at DESC");
        return $stmt->fetchAll(PDO::FETCH_CLASS, self::class);
    }

    public static function find(string $id): ?self
    {
        $db = Database::getConnection();
        $stmt = $db->prepare("SELECT * FROM orders WHERE id = :id");
        $stmt->execute(['id' => $id]);
        $stmt->setFetchMode(PDO::FETCH_CLASS, self::class);
        return $stmt->fetch() ?: null;
    }

    public static function findByStatus(string $status): array
    {
        $db = Database::getConnection();
        $stmt = $db->prepare("SELECT * FROM orders WHERE status = :status ORDER BY created_at DESC");
        $stmt->execute(['status' => $status]);
        return $stmt->fetchAll(PDO::FETCH_CLASS, self::class);
    }

    public static function generateOrderNumber(): string
    {
        return 'ORD-' . date('Ymd') . '-' . strtoupper(substr(uniqid(), -6));
    }

    public function save(): bool
    {
        $db = Database::getConnection();
        
        if (isset($this->id)) {
            $stmt = $db->prepare("
                UPDATE orders 
                SET customer_id = :customer_id, employee_id = :employee_id,
                    status = :status, total_amount = :total_amount,
                    payment_method = :payment_method, payment_status = :payment_status,
                    notes = :notes
                WHERE id = :id
            ");
            return $stmt->execute([
                'id' => $this->id,
                'customer_id' => $this->customer_id,
                'employee_id' => $this->employee_id,
                'status' => $this->status,
                'total_amount' => $this->total_amount,
                'payment_method' => $this->payment_method,
                'payment_status' => $this->payment_status,
                'notes' => $this->notes
            ]);
        } else {
            if (empty($this->order_number)) {
                $this->order_number = self::generateOrderNumber();
            }
            $stmt = $db->prepare("
                INSERT INTO orders (customer_id, employee_id, order_number, status, total_amount, payment_method, payment_status, notes)
                VALUES (:customer_id, :employee_id, :order_number, :status, :total_amount, :payment_method, :payment_status, :notes)
                RETURNING id, created_at, updated_at
            ");
            $stmt->execute([
                'customer_id' => $this->customer_id,
                'employee_id' => $this->employee_id,
                'order_number' => $this->order_number,
                'status' => $this->status ?? 'pending',
                'total_amount' => $this->total_amount ?? 0,
                'payment_method' => $this->payment_method,
                'payment_status' => $this->payment_status ?? 'unpaid',
                'notes' => $this->notes
            ]);
            $result = $stmt->fetch();
            $this->id = $result['id'];
            $this->created_at = $result['created_at'];
            $this->updated_at = $result['updated_at'];
            return true;
        }
    }

    public function delete(): bool
    {
        $db = Database::getConnection();
        $stmt = $db->prepare("DELETE FROM orders WHERE id = :id");
        return $stmt->execute(['id' => $this->id]);
    }

    public function getItems(): array
    {
        $db = Database::getConnection();
        $stmt = $db->prepare("
            SELECT oi.*, p.name as product_name 
            FROM order_items oi 
            JOIN products p ON oi.product_id = p.id 
            WHERE oi.order_id = :order_id
        ");
        $stmt->execute(['order_id' => $this->id]);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'customer_id' => $this->customer_id,
            'employee_id' => $this->employee_id,
            'order_number' => $this->order_number,
            'status' => $this->status,
            'total_amount' => (float)$this->total_amount,
            'payment_method' => $this->payment_method,
            'payment_status' => $this->payment_status,
            'notes' => $this->notes,
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at
        ];
    }
}




