<?php

namespace App\Controllers;

use App\Models\Category;

class CategoryController extends ApiController
{
    public function index(): void
    {
        try {
            $categories = Category::all();
            $data = array_map(fn($c) => $c->toArray(), $categories);
            $this->successResponse($data);
        } catch (\Exception $e) {
            $this->errorResponse($e->getMessage(), 500);
        }
    }

    public function show(string $id): void
    {
        try {
            $category = Category::find($id);
            
            if (!$category) {
                $this->errorResponse('Category not found', 404);
                return;
            }
            
            $this->successResponse($category->toArray());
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

            $category = new Category();
            $category->name = $data['name'] ?? '';
            $category->description = $data['description'] ?? null;

            if (empty($category->name)) {
                $this->errorResponse('Category name is required');
                return;
            }

            if ($category->save()) {
                $this->successResponse($category->toArray(), 'Category created successfully', 201);
            } else {
                $this->errorResponse('Failed to create category', 500);
            }
        } catch (\Exception $e) {
            $this->errorResponse($e->getMessage(), 500);
        }
    }

    public function update(string $id): void
    {
        try {
            $category = Category::find($id);
            
            if (!$category) {
                $this->errorResponse('Category not found', 404);
                return;
            }

            $data = $this->getJsonInput();
            
            if (!$data) {
                $this->errorResponse('Invalid JSON input');
                return;
            }

            if (isset($data['name'])) $category->name = $data['name'];
            if (isset($data['description'])) $category->description = $data['description'];

            if ($category->save()) {
                $this->successResponse($category->toArray(), 'Category updated successfully');
            } else {
                $this->errorResponse('Failed to update category', 500);
            }
        } catch (\Exception $e) {
            $this->errorResponse($e->getMessage(), 500);
        }
    }

    public function delete(string $id): void
    {
        try {
            $category = Category::find($id);
            
            if (!$category) {
                $this->errorResponse('Category not found', 404);
                return;
            }

            if ($category->delete()) {
                $this->successResponse(null, 'Category deleted successfully');
            } else {
                $this->errorResponse('Failed to delete category', 500);
            }
        } catch (\Exception $e) {
            $this->errorResponse($e->getMessage(), 500);
        }
    }
}




