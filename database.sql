-- Skaner - Magazinlar tarmogi uchun baza
CREATE DATABASE IF NOT EXISTS skaner_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE skaner_db;

-- Adminlar jadvali
CREATE TABLE IF NOT EXISTS admins (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Magazin egalari jadvali
CREATE TABLE IF NOT EXISTS store_owners (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  pin_hash VARCHAR(255) NULL,
  store_name VARCHAR(200) NOT NULL,
  phone VARCHAR(50) NULL,
  status ENUM('active', 'expired', 'suspended') DEFAULT 'active',
  license_key VARCHAR(50) NULL,
  license_expires_at DATETIME NULL,
  license_activated_at DATETIME NULL,
  license_duration_days INT NULL,
  is_first_login BOOLEAN DEFAULT TRUE,
  notified_expiry BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Litsenziya kalitlari jadvali
CREATE TABLE IF NOT EXISTS license_keys (
  id INT PRIMARY KEY AUTO_INCREMENT,
  key_code VARCHAR(50) UNIQUE NOT NULL,
  store_owner_id INT NULL,
  duration_days INT NOT NULL,
  generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  activated_at DATETIME NULL,
  expires_at DATETIME NULL,
  status ENUM('unused', 'active', 'expired', 'revoked') DEFAULT 'unused',
  FOREIGN KEY (store_owner_id) REFERENCES store_owners(id) ON DELETE SET NULL
);

-- Maxsulotlar jadvali
CREATE TABLE IF NOT EXISTS products (
  id INT PRIMARY KEY AUTO_INCREMENT,
  store_owner_id INT NOT NULL,
  name VARCHAR(300) NOT NULL,
  barcode VARCHAR(100) NULL,
  price DECIMAL(12, 2) NOT NULL DEFAULT 0,
  cost_price DECIMAL(12, 2) NOT NULL DEFAULT 0,
  quantity DECIMAL(12, 3) NOT NULL DEFAULT 0,
  unit_type ENUM('piece', 'kg', 'litre', 'pack') DEFAULT 'piece',
  category VARCHAR(100) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (store_owner_id) REFERENCES store_owners(id) ON DELETE CASCADE,
  INDEX idx_barcode (barcode),
  INDEX idx_store_owner_id (store_owner_id),
  INDEX idx_name (name(50))
);

-- Sotuvlar jadvali
CREATE TABLE IF NOT EXISTS sales (
  id INT PRIMARY KEY AUTO_INCREMENT,
  store_owner_id INT NOT NULL,
  total_amount DECIMAL(12, 2) NOT NULL DEFAULT 0,
  total_cost DECIMAL(12, 2) NOT NULL DEFAULT 0,
  discount DECIMAL(12, 2) DEFAULT 0,
  payment_method ENUM('cash', 'card', 'mixed') DEFAULT 'cash',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (store_owner_id) REFERENCES store_owners(id) ON DELETE CASCADE,
  INDEX idx_store_owner_created (store_owner_id, created_at)
);

-- Sotuv elementlari jadvali
CREATE TABLE IF NOT EXISTS sale_items (
  id INT PRIMARY KEY AUTO_INCREMENT,
  sale_id INT NOT NULL,
  product_id INT NULL,
  product_name VARCHAR(300) NOT NULL,
  barcode VARCHAR(100) NULL,
  quantity DECIMAL(12, 3) NOT NULL,
  unit_price DECIMAL(12, 2) NOT NULL,
  cost_price DECIMAL(12, 2) DEFAULT 0,
  unit_type VARCHAR(20) DEFAULT 'piece',
  subtotal DECIMAL(12, 2) NOT NULL,
  FOREIGN KEY (sale_id) REFERENCES sales(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
);
