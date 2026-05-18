# Pharmacy Management System - Setup Guide

## Step 1: Install Dependencies

Run this command to install all required packages:

```bash
npm install tailwindcss postcss autoprefixer @radix-ui/react-dialog @radix-ui/react-dropdown-menu @radix-ui/react-select @radix-ui/react-toast @radix-ui/react-tabs @radix-ui/react-alert-dialog axios react-router-dom lucide-react recharts @tanstack/react-table class-variance-authority clsx tailwind-merge
```

## Step 2: Initialize Tailwind CSS

```bash
npx tailwindcss init -p
```

## Step 3: Database Setup

Use these SQL commands in your Hostinger phpMyAdmin:

```sql
CREATE DATABASE pharmacy_db;
USE pharmacy_db;

CREATE TABLE medicines (
  id INT AUTO_INCREMENT PRIMARY KEY,
  medicine_name VARCHAR(255) NOT NULL,
  generic_name VARCHAR(255),
  category VARCHAR(100),
  batch_number VARCHAR(100),
  expiry_date DATE,
  quantity INT DEFAULT 0,
  buy_price DECIMAL(10,2),
  sell_price DECIMAL(10,2),
  supplier VARCHAR(255),
  barcode VARCHAR(255),
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE sales (
  id INT AUTO_INCREMENT PRIMARY KEY,
  medicine_id INT,
  medicine_name VARCHAR(255),
  quantity_sold INT,
  unit_price DECIMAL(10,2),
  total_price DECIMAL(10,2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (medicine_id) REFERENCES medicines(id)
);
```

## Step 4: Configure API

Update `api/config/db.php` with your Hostinger database credentials.

## Step 5: Development

```bash
npm run dev
```

## Step 6: Build for Production

```bash
npm run build
```

Upload the `dist/` folder contents to your Hostinger `public_html/` directory.
