<?php

namespace App\Models;

use App\Database\Database;
use PDO;

class Category
{
    public string $id;
    public string $name;
    public ?string $description;
    public string $created_at;
    public string $updated_at;

    public static function all(): array
    {
        $db = Database::getConnection();
        $stmt = $db->query("SELECT * FROM categories ORDER BY name");
        return $stmt->fetchAll(PDO::FETCH_CLASS, self::class);
    }

    public static function find(string $id): ?self
    {
        $db = Database::getConnection();
        $stmt = $db->prepare("SELECT * FROM categories WHERE id = :id");
        $stmt->execute(['id' => $id]);
        $stmt->setFetchMode(PDO::FETCH_CLASS, self::class);
        return $stmt->fetch() ?: null;
    }

    public function save(): bool
    {
        $db = Database::getConnection();
        
        if (isset($this->id)) {
            $stmt = $db->prepare("
                UPDATE categories 
                SET name = :name, description = :description
                WHERE id = :id
            ");
            return $stmt->execute([
                'id' => $this->id,
                'name' => $this->name,
                'description' => $this->description
            ]);
        } else {
            $stmt = $db->prepare("
                INSERT INTO categories (name, description)
                VALUES (:name, :description)
                RETURNING id, created_at, updated_at
            ");
            $stmt->execute([
                'name' => $this->name,
                'description' => $this->description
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
        $stmt = $db->prepare("DELETE FROM categories WHERE id = :id");
        return $stmt->execute(['id' => $this->id]);
    }

    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'description' => $this->description,
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at
        ];
    }
}




