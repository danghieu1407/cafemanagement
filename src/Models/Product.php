<?php

namespace App\Models;

use App\Database\Database;
use PDO;

class Product
{
    public string $id;
    public ?string $category_id;
    public string $name;
    public ?string $description;
    public float $price;
    public int $stock_quantity;
    public ?string $image_url;
    public bool $is_available;
    public string $created_at;
    public string $updated_at;

    public static function all(): array
    {
        $db = Database::getConnection();
        $stmt = $db->query("SELECT * FROM products ORDER BY created_at DESC");
        return $stmt->fetchAll(PDO::FETCH_CLASS, self::class);
    }

    public static function find(string $id): ?self
    {
        $db = Database::getConnection();
        $stmt = $db->prepare("SELECT * FROM products WHERE id = :id");
        $stmt->execute(['id' => $id]);
        $stmt->setFetchMode(PDO::FETCH_CLASS, self::class);
        return $stmt->fetch() ?: null;
    }

    public static function findByCategory(string $categoryId): array
    {
        $db = Database::getConnection();
        $stmt = $db->prepare("SELECT * FROM products WHERE category_id = :category_id AND is_available = true ORDER BY name");
        $stmt->execute(['category_id' => $categoryId]);
        return $stmt->fetchAll(PDO::FETCH_CLASS, self::class);
    }

    public function save(): bool
    {
        $db = Database::getConnection();
        
        if (isset($this->id)) {
            $stmt = $db->prepare("
                UPDATE products 
                SET category_id = :category_id, name = :name, description = :description,
                    price = :price, stock_quantity = :stock_quantity, image_url = :image_url,
                    is_available = :is_available
                WHERE id = :id
            ");
            return $stmt->execute([
                'id' => $this->id,
                'category_id' => $this->category_id,
                'name' => $this->name,
                'description' => $this->description,
                'price' => $this->price,
                'stock_quantity' => $this->stock_quantity,
                'image_url' => $this->image_url,
                'is_available' => $this->is_available
            ]);
        } else {
            $stmt = $db->prepare("
                INSERT INTO products (category_id, name, description, price, stock_quantity, image_url, is_available)
                VALUES (:category_id, :name, :description, :price, :stock_quantity, :image_url, :is_available)
                RETURNING id, created_at, updated_at
            ");
            $stmt->execute([
                'category_id' => $this->category_id,
                'name' => $this->name,
                'description' => $this->description,
                'price' => $this->price,
                'stock_quantity' => $this->stock_quantity,
                'image_url' => $this->image_url,
                'is_available' => $this->is_available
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
        $stmt = $db->prepare("DELETE FROM products WHERE id = :id");
        return $stmt->execute(['id' => $this->id]);
    }

    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'category_id' => $this->category_id,
            'name' => $this->name,
            'description' => $this->description,
            'price' => (float)$this->price,
            'stock_quantity' => (int)$this->stock_quantity,
            'image_url' => $this->image_url,
            'is_available' => $this->is_available,
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at
        ];
    }
}




