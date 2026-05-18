# 💊 Pharmacy Management System

A complete pharmacy management system built with React, TypeScript, Tailwind CSS, and PHP. Designed for small pharmacies and clinic pharmacies to manage inventory, track sales, monitor expiry dates, and generate reports.

## ✨ Features

### 📊 Dashboard
- Real-time statistics (total medicines, stock, sales)
- Low stock alerts
- Expiry warnings
- Recent sales overview
- Revenue charts

### 📦 Inventory Management
- Add, edit, delete medicines
- Search and filter functionality
- Stock status tracking
- Batch number management
- Barcode support

### 💰 Sales Module
- Quick medicine search
- Real-time stock checking
- Automatic inventory reduction
- Sales history tracking

### ⚠️ Alerts & Monitoring
- Low stock alerts (≤10 items)
- Expired medicines tracking
- Expiring soon warnings (30/60 days)
- Color-coded status indicators

### 📈 Reports & Analytics
- Daily/weekly/monthly sales reports
- Revenue trends
- Top-selling medicines
- Inventory summaries

### 📥 JSON Import
- Bulk medicine import
- JSON file upload
- Manual JSON input
- Preview before import

## 🚀 Quick Start

### Step 1: Install Dependencies

Run this command to install all required packages:

```bash
npm install tailwindcss postcss autoprefixer axios react-router-dom lucide-react recharts @tanstack/react-table class-variance-authority clsx tailwind-merge
```

### Step 2: Initialize Tailwind CSS

```bash
npx tailwindcss init -p
```

### Step 3: Start Development Server

```bash
npm run dev
```

Visit `http://localhost:5173`

## 📁 Project Structure

```
pharma2/
├── src/
│   ├── components/       # Reusable UI components
│   ├── pages/           # Page components
│   ├── services/        # API services
│   ├── types/           # TypeScript types
│   └── utils/           # Utility functions
├── api/                 # PHP Backend
│   ├── config/          # Database config
│   ├── inventory/       # Medicine CRUD
│   ├── sales/           # Sales operations
│   └── reports/         # Analytics & reports
└── database/
    └── schema.sql       # Database schema
```

## 🗄️ Database Setup

1. Create a MySQL database named `pharmacy_db`
2. Import the schema:

```sql
-- Run the SQL commands from database/schema.sql
```

3. Update database credentials in `api/config/db.php`

## 🔌 API Configuration

Update `api/config/db.php` with your database credentials:

```php
$host = "localhost";
$db_name = "pharmacy_db";
$username = "root";
$password = "";
```

## 🚢 Deployment to Hostinger

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed deployment instructions.

### Quick Deploy:
1. Build: `npm run build`
2. Upload `dist/` to `public_html/`
3. Upload `api/` to `public_html/api/`
4. Import database schema
5. Configure database credentials

## 🔒 Security Notes

⚠️ **This system has NO authentication by default!**

**Recommended security measures:**
1. Use Hostinger's Directory Password Protection
2. Implement IP whitelisting
3. Use HTTPS only
4. Run on internal network only
5. Regular database backups

## 📝 Usage

### Adding Medicine
1. Go to Inventory → Add Medicine
2. Fill in medicine details
3. Click "Add Medicine"

### Making a Sale
1. Go to Sales
2. Search for medicine
3. Select medicine and enter quantity
4. Click "Complete Sale"

### Importing from JSON
1. Go to JSON Import
2. Upload JSON file or paste JSON
3. Preview medicines
4. Click "Import"

Example JSON:
```json
[
  {
    "medicine_name": "Paracetamol",
    "generic_name": "Acetaminophen",
    "category": "Pain Relief",
    "batch_number": "PCM2026A",
    "expiry_date": "2027-05-01",
    "quantity": 150,
    "buy_price": 10,
    "sell_price": 15,
    "supplier": "ABC Pharma",
    "barcode": "123456789",
    "description": "Pain relief medicine"
  }
]
```

## 🛠️ Tech Stack

**Frontend:** React 19, TypeScript, Vite, Tailwind CSS, Radix UI, Recharts, Axios, React Router

**Backend:** PHP 8+, MySQL, PDO, REST API

**Hosting:** Hostinger Shared Hosting

## 🆘 Support

For issues:
1. Check [SETUP.md](SETUP.md) for installation help
2. Check [DEPLOYMENT.md](DEPLOYMENT.md) for deployment help
3. Review browser console and PHP error logs

## 📄 License

MIT License - free to use for personal or commercial projects.

---

Built with ❤️ for pharmacy management
