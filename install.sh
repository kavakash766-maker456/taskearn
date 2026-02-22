#!/bin/bash

# TaskEarn Pro - Installation Script
# This script automates the setup process

set -e

echo "========================================"
echo "TaskEarn Pro - Setup Script"
echo "========================================"
echo ""

# Check for Docker
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

echo "✅ Docker found"

# Check for Docker Compose
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

echo "✅ Docker Compose found"
echo ""

# Create environment files
echo "📝 Creating environment files..."

if [ ! -f "backend/.env" ]; then
    cp backend/.env.example backend/.env
    echo "✅ Created backend/.env"
else
    echo "⏭️  backend/.env already exists"
fi

if [ ! -f "frontend/.env.local" ]; then
    cp frontend/.env.example frontend/.env.local
    echo "✅ Created frontend/.env.local"
else
    echo "⏭️  frontend/.env.local already exists"
fi

echo ""
echo "🐳 Building and starting Docker services..."
docker-compose up -d

echo ""
echo "⏳ Waiting for services to be ready..."
sleep 10

echo "🗄️  Setting up database..."
docker-compose exec -T backend npm run prisma:push

echo "🌱 Seeding database with sample data..."
docker-compose exec -T backend npm run seed

echo ""
echo "========================================"
echo "✅ Setup Complete!"
echo "========================================"
echo ""
echo "📍 Frontend: http://localhost:3000"
echo "📍 Backend:  http://localhost:5000"
echo ""
echo "📝 Default Admin Credentials:"
echo "   Email:    admin@taskearn.pro"
echo "   Password: admin123456"
echo ""
echo "⚠️  IMPORTANT: Change these in production!"
echo ""
echo "Run the following to view logs:"
echo "  docker-compose logs -f"
echo ""
echo "To stop services:"
echo "  docker-compose down"
echo ""
