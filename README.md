# TaskEarn Pro - Full-Stack Micro Job Marketplace

A production-ready SaaS marketplace platform similar to Fiverr, SproutGigs, and Microworkers. Complete with user authentication, wallet system, job posting/submission, admin panel, and real-time features.

## 🚀 Features

### Core Features
- **User Authentication**
  - Email/Password registration and login
  - JWT-based authentication with refresh tokens
  - Role-based access control (6 roles)
  - Two-factor authentication support
  - Email verification
  - Password reset functionality

- **Job Management**
  - Create, edit, and delete micro jobs
  - Flexible job categories and skill tags
  - Automatic and manual approval system
  - Job submission and tracking
  - Deadline management

- **Worker Features**
  - Browse and filter jobs
  - Submit job proofs (text, images, links)
  - Track earnings and submissions
  - View payment history
  - Referral system integration

- **Employer Features**
  - Post jobs and manage submissions
  - Review and approve/reject worker submissions
  - Multi-worker job management
  - Escrow-based payment system
  - Rating and reviews system

- **Wallet & Payment System**
  - Secure wallet with balance tracking
  - Deposit funds via Stripe (test mode)
  - Withdrawal requests with approval workflow
  - Transaction history
  - Configurable platform commission
  - Referral earnings

- **Admin Panel**
  - User management (suspend, ban, role changes)
  - Job approval and moderation
  - Withdrawal review and approval
  - Platform settings configuration
  - Analytics and reporting
  - Audit logs

- **Security Features**
  - JWT authentication
  - Bcrypt password hashing
  - Rate limiting
  - CORS protection
  - Input validation (Zod)
  - SQL injection protection (via Prisma ORM)
  - Security headers (Helmet)

## 🛠 Tech Stack

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Animation**: Framer Motion
- **State Management**: Zustand
- **API Client**: Axios
- **Form Validation**: React Hook Form + Zod

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: PostgreSQL (Prisma ORM)
- **Cache**: Redis
- **Authentication**: JWT + Refresh Tokens
- **Input Validation**: Zod
- **Security**: Helmet, Rate Limiting

### Infrastructure
- **Containerization**: Docker & Docker Compose
- **Database**: PostgreSQL 15
- **Cache**: Redis 7
- **Environment Variables**: .env files

## 📋 Prerequisites

- Node.js 18+ and npm
- Docker and Docker Compose
- PostgreSQL 15 (if running locally)
- Redis 7 (if running locally)
- Git

## 🚀 Quick Start with Docker Compose

### 1. Clone or Navigate to Project
```bash
cd "task earn"
```

### 2. Create Environment Files
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

### 3. Update Environment Variables
Edit `backend/.env` with your actual values:
```bash
JWT_SECRET=your-super-secret-key-min-32-chars
JWT_REFRESH_SECRET=your-refresh-secret-min-32-chars
STRIPE_SECRET_KEY=sk_test_xxx
GOOGLE_CLIENT_ID=xxx
GOOGLE_CLIENT_SECRET=xxx
```

### 4. Start Services
```bash
docker-compose up -d
```

### 5. Setup Database
```bash
docker-compose exec backend npm run prisma:push
docker-compose exec backend npm run seed
```

### 6. Access Applications
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **Database**: localhost:5432
- **Redis**: localhost:6379

## 📚 Local Development Setup

### Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create database
npx prisma db push

# Seed database
npm run seed

# Start development server
npm run dev
```

Backend runs at `http://localhost:5000`

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend runs at `http://localhost:3000`

## 📁 Project Structure

```
task earn/
├── backend/
│   ├── src/
│   │   ├── config/       # Database, Redis, env config
│   │   ├── controllers/  # Request handlers
│   │   ├── middleware/   # Auth, error, rate limit
│   │   ├── routes/       # API routes
│   │   ├── services/     # Business logic
│   │   ├── utils/        # Helpers, validators, errors
│   │   └── index.ts      # App entry point
│   ├── prisma/           # Database schema
│   ├── package.json
│   ├── tsconfig.json
│   └── Dockerfile
│
├── frontend/
│   ├── src/
│   │   ├── app/          # Next.js pages (App Router)
│   │   ├── components/   # React components
│   │   ├── hooks/        # Custom hooks
│   │   ├── lib/          # Utilities, API client, store
│   │   └── types/        # TypeScript types
│   ├── package.json
│   ├── tsconfig.json
│   └── Dockerfile
│
├── docker-compose.yml
└── README.md
```

## 🔐 User Roles

1. **SUPER_ADMIN**: Full system access
2. **ADMIN**: User and job management
3. **MODERATOR**: Content moderation
4. **SUPPORT**: Support ticket handling
5. **EMPLOYER**: Post jobs and review submissions
6. **WORKER**: Complete jobs and earn

## 📖 API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `POST /api/auth/refresh-token` - Refresh access token
- `POST /api/auth/verify-email` - Verify email
- `POST /api/auth/request-password-reset` - Request password reset
- `POST /api/auth/reset-password` - Reset password

### Job Endpoints
- `POST /api/jobs` - Create job
- `GET /api/jobs` - List jobs with filters
- `GET /api/jobs/{id}` - Get job details
- `POST /api/jobs/{jobId}/submit` - Submit job proof
- `POST /api/jobs/{jobId}/submissions/{workerId}/approve` - Approve submission
- `POST /api/jobs/{jobId}/submissions/{workerId}/reject` - Reject submission
- `POST /api/jobs/{jobId}/complete` - Complete job

### Wallet Endpoints
- `GET /api/wallet/balance` - Get wallet balance
- `POST /api/wallet/deposit` - Deposit funds
- `POST /api/wallet/withdraw` - Request withdrawal
- `GET /api/wallet/transactions` - Get transaction history

### User Endpoints
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update profile
- `GET /api/users/referral` - Get referral code
- `POST /api/users/referral/apply` - Apply referral code
- `GET /api/users/activity-log` - Get activity log

### Admin Endpoints
- `GET /api/admin/dashboard` - Dashboard stats
- `GET /api/admin/users` - List all users
- `GET /api/admin/jobs/pending` - List pending jobs
- `POST /api/admin/jobs/{jobId}/approve` - Approve job
- `POST /api/admin/jobs/{jobId}/reject` - Reject job
- `GET /api/admin/withdrawals/pending` - Pending withdrawals
- `POST /api/admin/withdrawals/{withdrawalId}/approve` - Approve withdrawal
- `PUT /api/admin/settings` - Update platform settings
- `GET /api/admin/analytics` - Get analytics data

## 🗄 Database Schema Highlights

### Key Tables
- **users**: User accounts with roles and stats
- **jobs**: Job postings with escrow details
- **jobSubmissions**: Worker submissions with status tracking
- **transactions**: All financial transactions
- **withdrawalRequests**: Withdrawal workflow
- **activityLogs**: User activity tracking
- **auditLogs**: Admin action tracking
- **reviews**: Worker and employer ratings

## 🔧 Configuration

### Environment Variables

#### Backend (.env)
```
DATABASE_URL          # PostgreSQL connection string
REDIS_URL            # Redis connection string
JWT_SECRET           # JWT signing secret
JWT_REFRESH_SECRET   # Refresh token secret
NODE_ENV             # development/production
PORT                 # Server port (default: 5000)
API_URL              # Backend URL
FRONTEND_URL         # Frontend URL
STRIPE_SECRET_KEY    # Stripe secret key
GOOGLE_CLIENT_ID     # Google OAuth client ID
PLATFORM_COMMISSION  # Commission percentage (default: 10)
WITHDRAWAL_FEE       # Withdrawal fee percentage
CORS_ORIGIN          # Allowed origins (comma separated)
```

#### Frontend (.env.local)
```
NEXT_PUBLIC_API_URL   # Backend API URL
NEXT_PUBLIC_APP_NAME  # Application name
NEXT_PUBLIC_APP_URL   # Frontend URL
```

## 🚀 Deployment Guide

### Deploy on Vercel (Frontend)

1. **Push to GitHub**
```bash
git init
git add .
git commit -m "Initial commit"
git push origin main
```

2. **Connect Vercel**
   - Go to https://vercel.com/new
   - Import your repository
   - Set environment variables in Vercel dashboard
   - Deploy

### Deploy on Railway or Render (Backend)

#### Railway

1. **Create Railway Project**
   - Go to https://railway.app
   - Click "New Project"
   - Select "Database" → "PostgreSQL"
   - Add "Service" → "GitHub Repo"

2. **Configure Environment**
   - Set all environment variables in Railway
   - Railway provides DATABASE_URL automatically

3. **Deploy**
   ```bash
   npm install -g @railway/cli
   railway login
   railway link
   railway up
   ```

#### Render

1. **Create New Service**
   - Go to https://render.com
   - New → Web Service
   - Connect GitHub repository
   - Environment: Node
   - Build: `npm install && npm run build`
   - Start: `npm start`

2. **Add PostgreSQL Database**
   - New → PostgreSQL
   - Connect to web service

3. **Set Environment Variables**
   - DATABASE_URL provided by Render
   - Add other variables

### Deploy with Docker on VPS

#### 1. VPS Setup (Ubuntu 22.04)

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
sudo apt install -y docker.io docker-compose

# Start Docker
sudo systemctl start docker
sudo systemctl enable docker

# Add user to docker group
sudo usermod -aG docker $USER
newgrp docker
```

#### 2. Clone Repository
```bash
git clone <your-repo-url>
cd "task earn"
```

#### 3. Create Production Environment Files
```bash
# Backend
cat > backend/.env << EOF
DATABASE_URL="postgresql://user:password@db:5432/taskearn"
REDIS_URL="redis://redis:6379"
NODE_ENV="production"
PORT=5000
API_URL="https://api.yourdomain.com"
FRONTEND_URL="https://yourdomain.com"
JWT_SECRET="$(openssl rand -base64 32)"
JWT_REFRESH_SECRET="$(openssl rand -base64 32)"
STRIPE_SECRET_KEY="sk_live_xxx"
GOOGLE_CLIENT_ID="xxx"
GOOGLE_CLIENT_SECRET="xxx"
PLATFORM_COMMISSION=10
WITHDRAWAL_FEE=2.5
CORS_ORIGIN="https://yourdomain.com"
EOF
```

#### 4. Update docker-compose.yml for Production
```yaml
# Change these in docker-compose.yml:
- Remove volumes for code (production doesn't need hot reload)
- Set NODE_ENV=production
- Remove command: npm run dev
- Use actual domain names
```

#### 5. Start Services
```bash
docker-compose -f docker-compose.yml up -d
```

#### 6. Run Database Migrations
```bash
docker-compose exec backend npm run prisma:push
docker-compose exec backend npm run seed
```

#### 7. Setup Nginx Reverse Proxy
```bash
sudo apt install -y nginx

# Create nginx config
sudo nano /etc/nginx/sites-available/taskearn

# Add:
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
    }

    location /api {
        proxy_pass http://localhost:5000;
    }
}

# Enable site
sudo ln -s /etc/nginx/sites-available/taskearn /etc/nginx/sites-enabled/

# Test and restart
sudo nginx -t
sudo systemctl restart nginx
```

#### 8. Setup SSL with Let's Encrypt
```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

#### 9. Backup Database
```bash
# Daily backup script
cat > /home/user/backup.sh << 'EOF'
#!/bin/bash
BACKUP_DIR="/home/user/backups"
mkdir -p $BACKUP_DIR
docker-compose exec -T postgres pg_dump -U taskearn_user taskearn_pro | gzip > $BACKUP_DIR/backup-$(date +%Y%m%d).sql.gz
# Keep only last 30 days
find $BACKUP_DIR -type f -mtime +30 -delete
EOF

chmod +x /home/user/backup.sh

# Add to crontab
crontab -e
# Add: 0 2 * * * /home/user/backup.sh
```

#### 10. Monitor Services
```bash
# View logs
docker-compose logs -f

# Check specific service
docker-compose logs -f backend
docker-compose logs -f frontend
```

## 🧪 Testing

### Backend Testing
```bash
cd backend
npm run lint
npm test
```

### Frontend Testing
```bash
cd frontend
npm run lint
npm test
```

## 🔒 Security Checklist

- [ ] Change all default secrets and keys
- [ ] Enable HTTPS/SSL
- [ ] Setup CORS properly
- [ ] Enable rate limiting
- [ ] Setup 2FA
- [ ] Regular database backups
- [ ] Monitor suspicious activities
- [ ] Keep dependencies updated
- [ ] Setup monitoring and logging
- [ ] Implement DDoS protection
- [ ] Regular security audits

## 📝 Default Credentials

After seeding:
- **Email**: admin@taskearn.pro
- **Password**: admin123456
- **Role**: SUPER_ADMIN

⚠️ **CHANGE THESE IN PRODUCTION!**

## 🐛 Troubleshooting

### Database Connection Error
```bash
# Check PostgreSQL is running
docker-compose ps

# Recreate database
docker-compose down -v
docker-compose up -d postgres redis
docker-compose up backend
```

### Redis Connection Error
```bash
# Check Redis is running
docker-compose ps

# Restart Redis
docker-compose restart redis
```

### Port Already in Use
```bash
# Change ports in docker-compose.yml
# Or kill existing process
sudo lsof -ti:3000,5000 | xargs kill -9
```

## 📞 Support

For detailed API documentation, visit `/api/docs` (Swagger)

## 📄 License

MIT License - See LICENSE file

## 🎯 Contributing

See CONTRIBUTING.md

---

**Built with ❤️ for micro job marketplaces**
