@echo off
echo ========================================
echo Pharmacy Management System - Installer
echo ========================================
echo.
echo Installing dependencies...
echo.

call npm install tailwindcss postcss autoprefixer axios react-router-dom lucide-react recharts @tanstack/react-table class-variance-authority clsx tailwind-merge

echo.
echo ========================================
echo Installation complete!
echo ========================================
echo.
echo Next steps:
echo 1. Setup your database using database/schema.sql
echo 2. Configure api/config/db.php with your credentials
echo 3. Run: npm run dev
echo.
pause
