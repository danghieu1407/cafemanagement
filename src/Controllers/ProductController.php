<?php

namespace App\Controllers;

use App\Models\Product;
use App\Models\Category;

class ProductController extends ApiController
{
    public function index(): void
    {
        try {
            $categoryId = $_GET['category_id'] ?? null;
            
            if ($categoryId) {
                $products = Product::findByCategory($categoryId);
            } else {
                $products = Product::all();
            }
            
            $data = array_map(fn($p) => $p->toArray(), $products);
            $this->successResponse($data);
        } catch (\Exception $e) {
            $this->errorResponse($e->getMessage(), 500);
        }
    }

    public function show(string $id): void
    {
        try {
            $product = Product::find($id);
            
            if (!$product) {
                $this->errorResponse('Product not found', 404);
                return;
            }
            
            $this->successResponse($product->toArray());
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

            $product = new Product();
            $product->category_id = $data['category_id'] ?? null;
            $product->name = $data['name'] ?? '';
            $product->description = $data['description'] ?? null;
            $product->price = (float)($data['price'] ?? 0);
            $product->stock_quantity = (int)($data['stock_quantity'] ?? 0);
            $product->image_url = $data['image_url'] ?? null;
            $product->is_available = $data['is_available'] ?? true;

            if (empty($product->name)) {
                $this->errorResponse('Product name is required');
                return;
            }

            if ($product->save()) {
                $this->successResponse($product->toArray(), 'Product created successfully', 201);
            } else {
                $this->errorResponse('Failed to create product', 500);
            }
        } catch (\Exception $e) {
            $this->errorResponse($e->getMessage(), 500);
        }
    }

    public function update(string $id): void
    {
        try {
            $product = Product::find($id);
            
            if (!$product) {
                $this->errorResponse('Product not found', 404);
                return;
            }

            $data = $this->getJsonInput();
            
            if (!$data) {
                $this->errorResponse('Invalid JSON input');
                return;
            }

            if (isset($data['category_id'])) $product->category_id = $data['category_id'];
            if (isset($data['name'])) $product->name = $data['name'];
            if (isset($data['description'])) $product->description = $data['description'];
            if (isset($data['price'])) $product->price = (float)$data['price'];
            if (isset($data['stock_quantity'])) $product->stock_quantity = (int)$data['stock_quantity'];
            if (isset($data['image_url'])) $product->image_url = $data['image_url'];
            if (isset($data['is_available'])) $product->is_available = (bool)$data['is_available'];

            if ($product->save()) {
                $this->successResponse($product->toArray(), 'Product updated successfully');
            } else {
                $this->errorResponse('Failed to update product', 500);
            }
        } catch (\Exception $e) {
            $this->errorResponse($e->getMessage(), 500);
        }
    }

    public function delete(string $id): void
    {
        try {
            $product = Product::find($id);
            
            if (!$product) {
                $this->errorResponse('Product not found', 404);
                return;
            }

            if ($product->delete()) {
                $this->successResponse(null, 'Product deleted successfully');
            } else {
                $this->errorResponse('Failed to delete product', 500);
            }
        } catch (\Exception $e) {
            $this->errorResponse($e->getMessage(), 500);
        }
    }
}




