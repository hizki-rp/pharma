# Barcode Scanner Feature

## Overview
The pharmacy management system now includes a mobile-friendly barcode and QR code scanner that works directly from the phone browser camera without requiring external hardware.

## Features

### ✅ Implemented Features
- **Camera Access**: Uses phone's rear camera with auto-focus
- **Barcode Formats**: Supports EAN-13, UPC, QR Code, CODE_128, CODE_39
- **Auto-Detection**: Automatically detects and scans barcodes
- **Flashlight Toggle**: Turn on/off camera flash for low-light scanning
- **Vibration Feedback**: Vibrates on successful scan
- **Mobile Optimized**: Full-screen scanner with scan area overlay
- **Animated Scan Line**: Visual feedback during scanning

### 📍 Scanner Locations

#### 1. Inventory Page
- **Button**: "Scan Barcode" button next to "Add Medicine"
- **Workflow**:
  - If barcode exists → Opens medicine edit page
  - If barcode not found → Opens add medicine form with barcode pre-filled

#### 2. Sales Page
- **Button**: "Scan" button in header
- **Workflow**:
  - Scans medicine barcode
  - Automatically adds to cart
  - If already in cart → Increases quantity
  - Shows alert if out of stock

## Technical Implementation

### Frontend
- **Library**: `@zxing/browser` (ZXing TypeScript library)
- **Component**: `src/components/BarcodeScanner.tsx`
- **Features**:
  - Prefers back/rear camera on mobile
  - High resolution video (1920x1080)
  - Torch/flash support detection
  - Automatic cleanup on unmount

### Backend
- **API Endpoint**: `api/inventory/find_by_barcode.php`
- **Method**: GET
- **Parameters**: `barcode` (string)
- **Response**:
  ```json
  {
    "success": true,
    "medicine": {
      "id": 1,
      "medicine_name": "Paracetamol 500mg",
      "barcode": "123456789",
      "quantity": 150,
      "sell_price": 15.00,
      ...
    }
  }
  ```

## Usage Instructions

### For Inventory Management
1. Go to Inventory page
2. Click "Scan Barcode" button
3. Point camera at medicine barcode
4. Scanner automatically detects and searches
5. If found: Opens medicine details for editing
6. If not found: Opens add form with barcode filled

### For Sales (POS)
1. Go to Sales page
2. Click "Scan" button
3. Scan medicine barcode
4. Medicine automatically added to cart
5. Scan multiple items for batch checkout
6. Complete sale as normal

## Browser Requirements

### ✅ Required
- **HTTPS**: Camera access only works on HTTPS (Hostinger provides this)
- **Camera Permission**: User must allow camera access
- **Modern Browser**: Chrome, Safari, Firefox, Edge (latest versions)

### 📱 Mobile Support
- iOS Safari 11+
- Android Chrome 53+
- Android Firefox 68+

## Deployment Checklist

### Files to Upload
1. **Frontend** (dist folder):
   - `index.html`
   - `assets/index-Bsxps7TB.js` (includes scanner library)
   - `assets/index-BIZdxV4F.css`

2. **Backend** (api folder):
   - `api/inventory/find_by_barcode.php`

3. **Updated Pages**:
   - Inventory page (with scanner button)
   - Sales page (with scanner button)
   - AddMedicine page (accepts pre-filled barcode)

### Testing Steps
1. Upload all files to Hostinger
2. Open site on mobile phone (HTTPS required)
3. Go to Inventory or Sales page
4. Click "Scan Barcode" or "Scan" button
5. Allow camera permission when prompted
6. Test scanning a barcode
7. Verify medicine is found or add form opens

## Troubleshooting

### Camera Not Working
- **Check HTTPS**: Camera only works on HTTPS
- **Check Permissions**: Allow camera access in browser settings
- **Check Browser**: Use latest Chrome/Safari/Firefox

### Barcode Not Detected
- **Lighting**: Use flashlight toggle for better lighting
- **Distance**: Hold phone 6-12 inches from barcode
- **Angle**: Keep barcode flat and parallel to camera
- **Focus**: Wait for camera to auto-focus

### Medicine Not Found
- **Check Database**: Verify barcode exists in medicines table
- **Check Format**: Ensure barcode column has correct value
- **Add Medicine**: Scanner will open add form to create new entry

## Future Enhancements

### Planned Features
- [ ] Barcode generation for new medicines
- [ ] Batch scanning for inventory count
- [ ] OCR for medicine name recognition
- [ ] Prescription image upload
- [ ] Print barcode labels
- [ ] Scan history log
- [ ] Multi-barcode support (same medicine, different suppliers)

## Security Notes
- Camera access is requested only when scanner is opened
- No images are stored or transmitted
- Only barcode string is sent to server
- Camera is released when scanner closes
- Works entirely in browser (no external services)

## Performance
- **Scan Speed**: ~1-2 seconds per barcode
- **Battery Impact**: Moderate (camera usage)
- **Data Usage**: Minimal (only API calls)
- **Bundle Size**: +476KB (ZXing library)

## Support
For issues or questions about the barcode scanner:
1. Check browser console for errors
2. Verify HTTPS is enabled
3. Test camera access in browser settings
4. Check API endpoint is accessible
5. Verify database has barcode column populated
