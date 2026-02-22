@echo off
REM TaskEarn Pro - Installation Script for Windows

echo.
echo ========================================
echo TaskEarn Pro - Setup Script (Windows)
echo ========================================
echo.

REM Check for Docker
docker --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Docker is not installed. Please install Docker Desktop first.
    pause
    exit /b 1
)
echo ✅ Docker found

REM Check for Docker Compose
docker-compose --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Docker Compose is not installed.
    pause
    exit /b 1
)
echo ✅ Docker Compose found
echo.

REM Create environment files
echo 📝 Creating environment files...

if not exist "backend\.env" (
    copy "backend\.env.example" "backend\.env"
    echo ✅ Created backend\.env
) else (
    echo ⏭️  backend\.env already exists
)

if not exist "frontend\.env.local" (
    copy "frontend\.env.example" "frontend\.env.local"
    echo ✅ Created frontend\.env.local
) else (
    echo ⏭️  frontend\.env.local already exists
)

echo.
echo 🐳 Building and starting Docker services...
docker-compose up -d

echo.
echo ⏳ Waiting for services to be ready...
timeout /t 10

echo 🗄️  Setting up database...
docker-compose exec -T backend npm run prisma:push

echo 🌱 Seeding database with sample data...
docker-compose exec -T backend npm run seed

echo.
echo ========================================
echo ✅ Setup Complete!
echo ========================================
echo.
echo 📍 Frontend: http://localhost:3000
echo 📍 Backend:  http://localhost:5000
echo.
echo 📝 Default Admin Credentials:
echo    Email:    admin@taskearn.pro
echo    Password: admin123456
echo.
echo ⚠️  IMPORTANT: Change these in production!
echo.
echo Run the following to view logs:
echo   docker-compose logs -f
echo.
echo To stop services:
echo   docker-compose down
echo.
pause
