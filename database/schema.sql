CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role VARCHAR(20) DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  brand VARCHAR(80) NOT NULL,
  description TEXT,
  price NUMERIC(10,2) NOT NULL,
  size_range VARCHAR(50),
  stock INT DEFAULT 0,
  image_url TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS cart_items (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id) ON DELETE CASCADE,
  product_id INT REFERENCES products(id) ON DELETE CASCADE,
  quantity INT NOT NULL DEFAULT 1 CHECK(quantity > 0),
  UNIQUE(user_id, product_id)
);

CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id) ON DELETE CASCADE,
  total_amount NUMERIC(10,2) NOT NULL,
  status VARCHAR(30) DEFAULT 'created',
  address TEXT NOT NULL,
  phone VARCHAR(30) NOT NULL,
  payment_method VARCHAR(30) DEFAULT 'card',
  payment_status VARCHAR(30) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS order_items (
  id SERIAL PRIMARY KEY,
  order_id INT REFERENCES orders(id) ON DELETE CASCADE,
  product_id INT REFERENCES products(id),
  quantity INT NOT NULL,
  price NUMERIC(10,2) NOT NULL
);

INSERT INTO products(name, brand, description, price, size_range, stock, image_url) VALUES
('Nike Air Max Pulse', 'Nike', 'Лёгкие кроссовки для повседневной носки.', 12990, '39-45', 20, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff'),
('Adidas Ultraboost 22', 'Adidas', 'Беговые кроссовки с мягкой амортизацией.', 14990, '38-46', 15, 'https://images.unsplash.com/photo-1608231387042-66d1773070a5'),
('Puma RS-X Reinvention', 'Puma', 'Яркая модель в ретро-стиле.', 10990, '39-44', 12, 'https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb'),
('New Balance 574 Core', 'New Balance', 'Классическая универсальная модель.', 9990, '37-45', 18, 'https://images.unsplash.com/photo-1539185441755-769473a23570')
ON CONFLICT DO NOTHING;
