# Deployment Guide - Hostinger

## Prerequisites
- Hostinger shared hosting account
- Access to cPanel
- phpMyAdmin access
- FTP/File Manager access

## Step 1: Database Setup

1. Login to Hostinger cPanel
2. Go to **MySQL Databases**
3. Create a new database:
   - Database name: `u123456_pharmacy` (replace u123456 with your prefix)
   - Create database user
   - Assign user to database with ALL PRIVILEGES

4. Go to **phpMyAdmin**
5. Select your database
6. Click **Import** tab
7. Upload `database/schema.sql`
8. Click **Go** to execute

## Step 2: Configure Backend

1. Open `api/config/db.php`
2. Update database credentials:
```php
$host = "localhost";
$db_name = "u123456_pharmacy";  // Your database name
$username = "u123456_admin";     // Your database username
$password = "your_password";      // Your database password
```

## Step 3: Upload Backend Files

Using File Manager or FTP:

1. Navigate to `public_html/`
2. Create folder: `api/`
3. Upload entire `api/` folder contents to `public_html/api/`

Structure should be:
```
public_html/
├── api/
│   ├── config/
│   │   └── db.php
│   ├── inventory/
│   │   ├── get_all.php
│   │   ├── get_single.php
│   │   ├── create.php
│   │   ├── update.php
│   │   ├── delete.php
│   │   └── bulk_create.php
│   ├── sales/
│   │   ├── create_sale.php
│   │   ├── get_sales.php
│   │   └── today_sales.php
│   ├── reports/
│   │   ├── dashboard_stats.php
│   │   ├── low_stock.php
│   │   ├── expired.php
│   │   ├── expiring_soon.php
│   │   └── sales_report.php
│   └── .htaccess
```

## Step 4: Build Frontend

On your local machine:

1. Create `.env` file:
```
VITE_API_URL=https://yourdomain.com/api
```

2. Build the project:
```bash
npm run build
```

## Step 5: Upload Frontend

1. Navigate to `public_html/`
2. Upload all files from `dist/` folder to `public_html/`

Final structure:
```
public_html/
├── api/
├── assets/
├── index.html
└── .htaccess (if any)
```

## Step 6: Test API Endpoints

Test these URLs in browser:

1. `https://yourdomain.com/api/inventory/get_all.php`
2. `https://yourdomain.com/api/reports/dashboard_stats.php`

Should return JSON responses.

## Step 7: Access Application

Visit: `https://yourdomain.com`

## Troubleshooting

### API Returns 500 Error
- Check database credentials in `api/config/db.php`
- Verify database exists and user has permissions
- Check PHP error logs in cPanel

### CORS Errors
- Ensure `.htaccess` is uploaded to `api/` folder
- Check if mod_headers is enabled in hosting

### Blank Page
- Check browser console for errors
- Verify `VITE_API_URL` is correct
- Clear browser cache

### Database Connection Failed
- Verify database name, username, password
- Check if database user has proper permissions
- Ensure database host is "localhost"

## Security Notes

⚠️ **IMPORTANT**: This system has NO authentication!

Protect your installation:

1. **Directory Password Protection** (Recommended):
   - In cPanel, go to "Directory Privacy"
   - Protect `public_html/` directory
   - Create username/password

2. **IP Whitelist**:
   - Add to `.htaccess`:
```apache
Order Deny,Allow
Deny from all
Allow from YOUR.IP.ADDRESS
```

3. **Move to Subdomain**:
   - Create subdomain: `pharmacy.yourdomain.com`
   - Use directory password protection

## Maintenance

### Backup Database
- Use phpMyAdmin Export feature
- Schedule regular backups

### Update Medicine Data
- Use JSON Import feature in the app
- Or import via phpMyAdmin

### Monitor Storage
- Check disk space usage in cPanel
- Clean old sales data if needed

## Support

For issues:
1. Check PHP error logs in cPanel
2. Check browser console
3. Verify all file permissions are correct (644 for files, 755 for folders)
