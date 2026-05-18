# 🚀 Deployment Checklist - Hostinger

## ✅ Pre-Deployment Checklist

### 1. Build Frontend
```bash
npm run build
```
This creates a `dist/` folder with optimized production files.

### 2. Prepare Backend Files
Ensure these files are ready:
- `api/` folder with all PHP files
- `database/schema.sql` for database setup

---

## 📦 Step-by-Step Deployment

### Step 1: Database Setup

1. **Login to Hostinger cPanel**
2. **Go to MySQL Databases**
3. **Create Database:**
   - Click "Create New Database"
   - Name: `u123456_pharmacy` (use your prefix)
   - Click "Create"

4. **Create Database User:**
   - Username: `u123456_admin` (use your prefix)
   - Password: Create a strong password
   - Click "Create User"

5. **Assign User to Database:**
   - Select the user
   - Select the database
   - Grant ALL PRIVILEGES
   - Click "Add"

6. **Import Schema:**
   - Go to phpMyAdmin
   - Select your database
   - Click "Import" tab
   - Choose `database/schema.sql`
   - Click "Go"

### Step 2: Configure Backend

1. **Update Database Credentials**
   
   Edit `api/config/db.php`:
   ```php
   $host = "localhost";
   $db_name = "u123456_pharmacy";  // Your database name
   $username = "u123456_admin";     // Your database username
   $password = "YOUR_PASSWORD";      // Your database password
   ```

### Step 3: Upload Files

#### Upload Backend (API)
1. Go to File Manager in cPanel
2. Navigate to `public_html/`
3. Create folder: `api`
4. Upload all contents from your local `api/` folder

**Final structure:**
```
public_html/
├── api/
│   ├── config/
│   │   └── db.php
│   ├── inventory/
│   ├── sales/
│   ├── reports/
│   └── .htaccess
```

#### Upload Frontend
1. Navigate to `public_html/`
2. Upload ALL files from `dist/` folder
3. Files should be directly in `public_html/`, not in a subfolder

**Final structure:**
```
public_html/
├── api/
├── assets/
├── index.html
└── (other dist files)
```

### Step 4: Test API Endpoints

Visit these URLs in your browser (replace `yourdomain.com`):

1. **Test Dashboard Stats:**
   ```
   https://yourdomain.com/api/reports/dashboard_stats.php
   ```
   Should return JSON with stats

2. **Test Get All Medicines:**
   ```
   https://yourdomain.com/api/inventory/get_all.php
   ```
   Should return JSON array (empty or with sample data)

### Step 5: Access Application

Visit: `https://yourdomain.com`

You should see the PharmaCare dashboard!

---

## 🔧 Troubleshooting

### Issue: API Returns 500 Error
**Solution:**
- Check database credentials in `api/config/db.php`
- Verify database exists and user has permissions
- Check PHP error logs in cPanel

### Issue: CORS Errors
**Solution:**
- Ensure `.htaccess` is uploaded to `api/` folder
- Check if mod_headers is enabled in hosting

### Issue: Blank Page
**Solution:**
- Check browser console for errors
- Verify all files from `dist/` are uploaded
- Clear browser cache

### Issue: Database Connection Failed
**Solution:**
- Verify database name, username, password
- Check if database user has proper permissions
- Ensure database host is "localhost"

### Issue: 404 on Routes
**Solution:**
- Create `.htaccess` in `public_html/`:
```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>
```

---

## 🔒 Security Setup (IMPORTANT!)

⚠️ **This system has NO authentication!**

### Option 1: Directory Password Protection (Recommended)
1. In cPanel, go to "Directory Privacy"
2. Select `public_html/` directory
3. Enable password protection
4. Create username and password
5. Save

### Option 2: IP Whitelist
Add to `.htaccess` in `public_html/`:
```apache
Order Deny,Allow
Deny from all
Allow from YOUR.IP.ADDRESS
```

### Option 3: Use Subdomain
1. Create subdomain: `pharmacy.yourdomain.com`
2. Deploy there instead
3. Apply directory password protection

---

## 📝 Post-Deployment

### Test All Features:
- ✅ Dashboard loads with stats
- ✅ Add new medicine
- ✅ Edit medicine
- ✅ Delete medicine
- ✅ Make a sale
- ✅ View low stock alerts
- ✅ View expiry monitor
- ✅ View reports
- ✅ Import JSON medicines

### Regular Maintenance:
- Backup database weekly (phpMyAdmin Export)
- Monitor disk space usage
- Check error logs periodically
- Update medicine data regularly

---

## 🎉 Deployment Complete!

Your Pharmacy Management System is now live!

**Access:** https://yourdomain.com

**Need Help?**
- Check browser console for frontend errors
- Check PHP error logs in cPanel for backend errors
- Review this checklist again

---

**Built with ❤️ for pharmacy management**
