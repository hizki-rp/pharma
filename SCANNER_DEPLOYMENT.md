# Barcode Scanner Deployment Checklist

## ⚠️ IMPORTANT: Complete File Replacement Required

The scanner feature requires uploading **NEW** files. Old files must be deleted first.

## Step-by-Step Deployment

### 1. Delete Old Files on Hostinger

Navigate to `public_html/` and **DELETE**:
- ❌ `index.html` (old version)
- ❌ `assets/` folder (entire folder with old JS/CSS)

**KEEP** these files (don't delete):
- ✅ `.htaccess`
- ✅ `favicon.svg`
- ✅ `icons.svg`
- ✅ `api/` folder (but we'll add one new file)

### 2. Upload New Frontend Files

From your local `dist/` folder, upload to `public_html/`:

```
dist/index.html                    → public_html/index.html
dist/assets/index-Bsxps7TB.js      → public_html/assets/index-Bsxps7TB.js
dist/assets/index-BIZdxV4F.css     → public_html/assets/index-BIZdxV4F.css
```

**File Sizes to Verify**:
- `index-Bsxps7TB.js` = ~1.13 MB (1,189,593 bytes)
- `index-BIZdxV4F.css` = ~20 KB
- `index.html` = ~0.77 KB

### 3. Upload New Backend API

Upload this new file:
```
api/inventory/find_by_barcode.php  → public_html/api/inventory/find_by_barcode.php
```

### 4. Verify Upload

After uploading, check these URLs in your browser:

1. **Main Site**: `https://mintcream-goose-362621.hostingersite.com/`
   - Should load the app
   - Check browser console for errors

2. **JavaScript Bundle**: `https://mintcream-goose-362621.hostingersite.com/assets/index-Bsxps7TB.js`
   - Should download a 1.13MB file
   - If it's smaller, the upload failed

3. **API Endpoint**: `https://mintcream-goose-362621.hostingersite.com/api/inventory/find_by_barcode.php?barcode=123456789`
   - Should return JSON (even if medicine not found)

### 5. Test Scanner

1. Open site on mobile phone (HTTPS required for camera)
2. Go to **Inventory** page
3. Look for **"Scan Barcode"** button next to "Add Medicine"
4. Click the button
5. Allow camera permission when prompted
6. Scanner should open in full screen

**If button is missing**:
- Clear browser cache (Ctrl+Shift+Delete)
- Try incognito/private mode
- Check browser console for errors
- Verify correct files were uploaded

### 6. Common Issues

#### Issue: "Scan Barcode" button not showing
**Solution**: 
- Old JavaScript file is still cached
- Delete `assets/` folder on server completely
- Re-upload new `assets/` folder
- Hard refresh browser (Ctrl+F5)

#### Issue: Camera not working
**Solution**:
- Ensure site is HTTPS (Hostinger provides this)
- Allow camera permission in browser
- Try on different browser (Chrome recommended)

#### Issue: API returns 404
**Solution**:
- Verify `find_by_barcode.php` was uploaded
- Check file path: `public_html/api/inventory/find_by_barcode.php`
- Check file permissions (should be 644)

#### Issue: Scanner opens but doesn't detect
**Solution**:
- Ensure good lighting
- Hold barcode 6-12 inches from camera
- Try the flashlight toggle button
- Test with different barcodes

### 7. File Structure on Hostinger

After upload, your `public_html/` should look like:

```
public_html/
├── index.html                    (NEW - 0.77 KB)
├── .htaccess                     (KEEP - existing)
├── favicon.svg                   (KEEP - existing)
├── icons.svg                     (KEEP - existing)
├── assets/
│   ├── index-Bsxps7TB.js        (NEW - 1.13 MB) ← Scanner included here
│   └── index-BIZdxV4F.css       (NEW - 20 KB)
└── api/
    ├── config/
    │   └── db.php
    ├── inventory/
    │   ├── get_all.php
    │   ├── get_single.php
    │   ├── find_by_barcode.php  (NEW) ← Add this
    │   ├── create.php
    │   ├── update.php
    │   ├── delete.php
    │   └── bulk_create.php
    ├── sales/
    │   ├── create_sale.php
    │   ├── get_sales.php
    │   └── today_sales.php
    └── reports/
        ├── dashboard_stats.php
        ├── low_stock.php
        ├── expired.php
        ├── expiring_soon.php
        └── sales_report.php
```

### 8. Verification Commands

After deployment, open browser console (F12) and run:

```javascript
// Check if scanner component is loaded
console.log('Scanner loaded:', typeof BrowserMultiFormatReader !== 'undefined');

// Check current bundle
console.log('Scripts:', Array.from(document.scripts).map(s => s.src));
```

Should show: `index-Bsxps7TB.js` in the scripts list.

### 9. Mobile Testing

Test on actual mobile device:
1. Open site on phone
2. Go to Inventory page
3. Click "Scan Barcode"
4. Grant camera permission
5. Point at any barcode (product, book, etc.)
6. Should detect and search

### 10. Rollback Plan

If scanner doesn't work and you need to rollback:
1. Keep a backup of old `dist/` folder
2. Re-upload old files
3. Report the issue with browser console errors

## Quick Upload via FTP

If using FileZilla or similar:

1. Connect to Hostinger FTP
2. Navigate to `public_html/`
3. Delete `index.html` and `assets/` folder
4. Upload new `index.html`
5. Upload new `assets/` folder
6. Upload `api/inventory/find_by_barcode.php`
7. Refresh browser with Ctrl+F5

## Success Indicators

✅ Site loads without errors
✅ "Scan Barcode" button visible on Inventory page
✅ "Scan" button visible on Sales page
✅ Clicking button opens full-screen camera
✅ Scanner detects barcodes
✅ API searches medicine by barcode

## Need Help?

Check browser console (F12) for errors and share:
1. Error messages
2. Network tab (failed requests)
3. File sizes on server
4. Browser and device info
