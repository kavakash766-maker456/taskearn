# TaskEarn Pro - Quick Start Guide

## 5-Minute Setup with Docker Compose

### Prerequisites
- Docker & Docker Compose installed
- Git
- 5GB free disk space

### 1. Clone Repository
```bash
cd /path/to/project
```

### 2. Copy Environment Files
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

### 3. Start All Services
```bash
docker-compose up -d
```

### 4. Initialize Database
```bash
# Wait 10 seconds for PostgreSQL to start
sleep 10

# Run migrations
docker-compose exec backend npm run prisma:push

# Seed with sample data
docker-compose exec backend npm run seed
```

### 5. Access Applications
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/health
- **Admin Account**: 
  - Email: admin@taskearn.pro
  - Password: admin123456

## Local Development (Without Docker)

### Backend Setup
```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Update .env with local database credentials
nano .env

# Setup database
npx prisma db push
npm run seed

# Start development server
npm run dev
```

Backend runs on http://localhost:5000

### Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Create .env.local
cp .env.example .env.local

# Start development server
npm run dev
```

Frontend runs on http://localhost:3000

## Production Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for complete deployment guide including:
- VPS deployment with Docker
- Vercel (Frontend)
- Railway (Backend)
- Render (Backend)

## Common Commands

### Docker Commands
```bash
# View logs
docker-compose logs -f

# Specific service logs
docker-compose logs -f backend
docker-compose logs -f frontend

# Stop services
docker-compose down

# Restart services
docker-compose restart

# View status
docker-compose ps

# Execute command in container
docker-compose exec backend npm run prisma:studio
```

### Database Commands
```bash
# Open Prisma Studio (GUI)
npm run prisma:studio

# Run migrations
npm run prisma:migrate

# Push schema changes
npm run prisma:push

# Reset database
npx prisma migrate reset
```

## Troubleshooting

### Port Already in Use
```bash
# Kill process on port 5000 (backend)
sudo lsof -ti:5000 | xargs kill -9

# Kill process on port 3000 (frontend)
sudo lsof -ti:3000 | xargs kill -9
```

### Database Connection Error
```bash
# Rebuild containers
docker-compose down -v
docker-compose up -d
docker-compose exec backend npm run prisma:push
```

### Missing Dependencies
```bash
# Clear and reinstall
docker-compose down
rm -rf backend/node_modules frontend/node_modules
docker-compose up -d --build
```

## Next Steps

1. Update environment variables with your credentials
2. Setup payment gateway (Stripe)
3. Configure email service (Gmail/SendGrid)
4. Setup OAuth (Google)
5. Customize branding and UI
6. Review and update Terms & Privacy policies
7. Deploy to production

See the main README.md for full documentation.
