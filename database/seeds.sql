-- Sample data for testing

-- Insert Categories
INSERT INTO categories (id, name, description) VALUES
    ('11111111-1111-1111-1111-111111111111', 'Coffee', 'Various types of coffee drinks'),
    ('22222222-2222-2222-2222-222222222222', 'Tea', 'Tea beverages'),
    ('33333333-3333-3333-3333-333333333333', 'Pastries', 'Sweet and savory pastries'),
    ('44444444-4444-4444-4444-444444444444', 'Smoothies', 'Fresh fruit smoothies')
ON CONFLICT (name) DO NOTHING;

-- Insert Products
INSERT INTO products (id, category_id, name, description, price, stock_quantity) VALUES
    ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111', 'Espresso', 'Strong Italian coffee', 25000, 100),
    ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '11111111-1111-1111-1111-111111111111', 'Cappuccino', 'Espresso with steamed milk foam', 35000, 100),
    ('cccccccc-cccc-cccc-cccc-cccccccccccc', '11111111-1111-1111-1111-111111111111', 'Latte', 'Espresso with steamed milk', 40000, 100),
    ('dddddddd-dddd-dddd-dddd-dddddddddddd', '22222222-2222-2222-2222-222222222222', 'Green Tea', 'Fresh green tea', 20000, 50),
    ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee', '33333333-3333-3333-3333-333333333333', 'Croissant', 'French butter croissant', 30000, 30),
    ('ffffffff-ffff-ffff-ffff-ffffffffffff', '44444444-4444-4444-4444-444444444444', 'Mango Smoothie', 'Fresh mango smoothie', 45000, 20)
ON CONFLICT DO NOTHING;

-- Insert Employees
INSERT INTO employees (id, name, email, phone, role, salary, hire_date) VALUES
    ('11111111-1111-1111-1111-111111111111', 'Nguyễn Văn A', 'nva@cafe.com', '0901234567', 'manager', 10000000, '2024-01-01'),
    ('22222222-2222-2222-2222-222222222222', 'Trần Thị B', 'ttb@cafe.com', '0902345678', 'staff', 7000000, '2024-02-01'),
    ('33333333-3333-3333-3333-333333333333', 'Lê Văn C', 'lvc@cafe.com', '0903456789', 'staff', 7000000, '2024-03-01')
ON CONFLICT (email) DO NOTHING;

-- Insert Customers
INSERT INTO customers (id, name, email, phone, loyalty_points) VALUES
    ('11111111-1111-1111-1111-111111111111', 'Phạm Văn D', 'pvd@email.com', '0904567890', 100),
    ('22222222-2222-2222-2222-222222222222', 'Hoàng Thị E', 'hte@email.com', '0905678901', 50),
    ('33333333-3333-3333-3333-333333333333', 'Guest Customer', NULL, NULL, 0)
ON CONFLICT (email) DO NOTHING;




