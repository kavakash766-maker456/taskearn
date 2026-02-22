# Deployment Guide for TaskEarn Pro

Complete step-by-step deployment instructions for VPS, Vercel, Railway, and Render.

## 📋 Table of Contents
1. [VPS Deployment](#vps-deployment)
2. [Vercel Deployment](#vercel-deployment)
3. [Railway Deployment](#railway-deployment)
4. [Render Deployment](#render-deployment)
5. [Production Checklist](#production-checklist)

## 🖥 VPS Deployment

### Prerequisites
- Ubuntu 22.04 LTS VPS (DigitalOcean, Linode, Hetzner, etc.)
- Domain name with DNS access
- SSH access to VPS

### Step 1: VPS Initial Setup

```bash
# SSH into VPS
ssh root@your_vps_ip

# Update system
sudo apt update && sudo apt upgrade -y

# Install dependencies
sudo apt install -y curl git wget nano

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Add current user to docker group
sudo usermod -aG docker $USER
newgrp docker

# Verify installation
docker --version
docker-compose --version
```

### Step 2: Create Application User

```bash
# Create dedicated user for the application
sudo useradd -m -s /bin/bash taskearn
sudo usermod -aG docker taskearn
sudo -u taskearn mkdir -p /home/taskearn/app

# Switch to app user
su - taskearn
```

### Step 3: Clone and Setup Repository

```bash
cd /home/taskearn/app
git clone your-repository-url .

# Or if using SSH key:
git clone git@github.com:yourusername/taskearn.git .
```

### Step 4: Configure Environment Variables

```bash
# Backend environment
cat > backend/.env << 'EOF'
# Database
DATABASE_URL="postgresql://taskearn_user:SecurePassword123!@postgres:5432/taskearn_prod"
REDIS_URL="redis://redis:6379"

# JWT
JWT_SECRET="$(openssl rand -base64 32)"
JWT_REFRESH_SECRET="$(openssl rand -base64 32)"
JWT_EXPIRE="7d"
JWT_REFRESH_EXPIRE="30d"

# Server
NODE_ENV="production"
PORT=5000
API_URL="https://api.yourdomain.com"
FRONTEND_URL="https://yourdomain.com"

# Email
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"
SMTP_FROM="noreply@taskearn.pro"

# Stripe
STRIPE_SECRET_KEY="sk_live_your_secret_key"
STRIPE_PUBLISHABLE_KEY="pk_live_your_public_key"
STRIPE_WEBHOOK_SECRET="whsec_your_webhook_secret"

# Google OAuth
GOOGLE_CLIENT_ID="your-client-id.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="your-client-secret"
GOOGLE_CALLBACK_URL="https://api.yourdomain.com/api/auth/google/callback"

# Platform Settings
PLATFORM_COMMISSION=10
WITHDRAWAL_FEE=2.5
MIN_WITHDRAWAL=10
MAX_WITHDRAWAL=10000

# Security
CORS_ORIGIN="https://yourdomain.com,https://www.yourdomain.com"
LOG_LEVEL="info"
EOF

# Frontend environment
cat > frontend/.env.production << 'EOF'
NEXT_PUBLIC_API_URL=https://api.yourdomain.com/api
NEXT_PUBLIC_APP_NAME=TaskEarn Pro
NEXT_PUBLIC_APP_URL=https://yourdomain.com
EOF
```

### Step 5: Update docker-compose.yml

```bash
# Edit docker-compose.yml for production
nano docker-compose.yml

# Key changes:
# 1. Remove volumes for code (use only data volumes)
# 2. Remove ports mapping (use reverse proxy)
# 3. Update environment variables
# 4. Change POSTGRES_PASSWORD to secure value
```

### Step 6: Create Production docker-compose.yml

```bash
cat > docker-compose.prod.yml << 'EOF'
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    container_name: taskearn_postgres
    environment:
      POSTGRES_USER: taskearn_user
      POSTGRES_PASSWORD: ${DB_PASSWORD}
      POSTGRES_DB: taskearn_prod
    volumes:
      - postgres_data:/var/lib/postgresql/data
    restart: always
    networks:
      - taskearn_network

  redis:
    image: redis:7-alpine
    container_name: taskearn_redis
    ports:
      - "127.0.0.1:6379:6379"
    volumes:
      - redis_data:/data
    restart: always
    networks:
      - taskearn_network

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: taskearn_backend
    environment:
      NODE_ENV: production
      DATABASE_URL: postgresql://taskearn_user:${DB_PASSWORD}@postgres:5432/taskearn_prod
      REDIS_URL: redis://redis:6379
      JWT_SECRET: ${JWT_SECRET}
      JWT_REFRESH_SECRET: ${JWT_REFRESH_SECRET}
      API_URL: https://api.yourdomain.com
      FRONTEND_URL: https://yourdomain.com
      STRIPE_SECRET_KEY: ${STRIPE_SECRET_KEY}
      GOOGLE_CLIENT_ID: ${GOOGLE_CLIENT_ID}
      GOOGLE_CLIENT_SECRET: ${GOOGLE_CLIENT_SECRET}
    ports:
      - "127.0.0.1:5000:5000"
    depends_on:
      - postgres
      - redis
    restart: always
    networks:
      - taskearn_network

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    container_name: taskearn_frontend
    environment:
      NEXT_PUBLIC_API_URL: https://api.yourdomain.com/api
      NEXT_PUBLIC_APP_NAME: TaskEarn Pro
      NEXT_PUBLIC_APP_URL: https://yourdomain.com
    ports:
      - "127.0.0.1:3000:3000"
    depends_on:
      - backend
    restart: always
    networks:
      - taskearn_network

volumes:
  postgres_data:
  redis_data:

networks:
  taskearn_network:
    driver: bridge
EOF
```

### Step 7: Start Services

```bash
# Build and start all services
docker-compose -f docker-compose.prod.yml up -d

# Wait for services to start
sleep 10

# Run database migrations
docker-compose -f docker-compose.prod.yml exec backend npm run prisma:push

# Seed database
docker-compose -f docker-compose.prod.yml exec backend npm run seed

# Check logs
docker-compose -f docker-compose.prod.yml logs -f
```

### Step 8: Setup Nginx Reverse Proxy

```bash
# Install Nginx
sudo apt install -y nginx

# Create Nginx config
sudo tee /etc/nginx/sites-available/taskearn << 'EOF'
upstream backend {
    server 127.0.0.1:5000;
}

upstream frontend {
    server 127.0.0.1:3000;
}

# Redirect HTTP to HTTPS
server {
    listen 80;
    listen [::]:80;
    server_name yourdomain.com www.yourdomain.com api.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

# HTTPS Configuration
server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    
    server_name yourdomain.com www.yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;

    # Security headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;

    # Frontend
    location / {
        proxy_pass http://frontend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

# API Server
server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    
    server_name api.yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    # Security headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Frame-Options "DENY" always;
    add_header X-Content-Type-Options "nosniff" always;

    # Backend API
    location / {
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 60s;
        proxy_connect_timeout 60s;
    }
}
EOF

# Enable site
sudo ln -s /etc/nginx/sites-available/taskearn /etc/nginx/sites-enabled/

# Remove default site
sudo rm /etc/nginx/sites-enabled/default

# Test configuration
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx
```

### Step 9: Setup SSL Certificate

```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Obtain certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com -d api.yourdomain.com

# Auto-renewal
sudo systemctl enable certbot.timer
sudo systemctl start certbot.timer

# Test renewal
sudo certbot renew --dry-run
```

### Step 10: Setup Monitoring and Logs

```bash
# Create log directory
mkdir -p /home/taskearn/app/logs

# Setup log rotation
sudo tee /etc/logrotate.d/taskearn << 'EOF'
/home/taskearn/app/logs/*.log {
    daily
    rotate 7
    compress
    delaycompress
    notifempty
    create 0640 taskearn taskearn
    sharedscripts
    postrotate
        docker-compose -f /home/taskearn/app/docker-compose.prod.yml restart backend frontend
    endscript
}
EOF

# Check logs
docker-compose -f docker-compose.prod.yml logs -f --tail=100 backend
docker-compose -f docker-compose.prod.yml logs -f --tail=100 frontend
```

### Step 11: Database Backup Script

```bash
# Create backup directory
mkdir -p /home/taskearn/backups

# Create backup script
tee /home/taskearn/backup.sh << 'EOF'
#!/bin/bash
BACKUP_DIR="/home/taskearn/backups"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="$BACKUP_DIR/taskearn_backup_$TIMESTAMP.sql.gz"

cd /home/taskearn/app

# Backup database
docker-compose -f docker-compose.prod.yml exec -T postgres pg_dump -U taskearn_user taskearn_prod | gzip > $BACKUP_FILE

# Keep only last 30 days of backups
find $BACKUP_DIR -name "taskearn_backup_*.sql.gz" -mtime +30 -delete

# Upload to S3 (optional)
# aws s3 cp $BACKUP_FILE s3://your-backup-bucket/

echo "Backup completed: $BACKUP_FILE"
EOF

chmod +x /home/taskearn/backup.sh

# Add to crontab (daily at 2 AM)
(crontab -l 2>/dev/null; echo "0 2 * * * /home/taskearn/backup.sh") | crontab -
```

## ☁️ Vercel Deployment (Frontend)

### Step 1: Prepare Repository

```bash
# Remove backend folder from frontend
# Vercel deploys frontend only
# Keep structure:
# taskearn/
# ├── frontend/  (deploy this)
# └── backend/   (deploy separately)
```

### Step 2: Push to GitHub

```bash
git add .
git commit -m "Deploy to Vercel"
git push origin main
```

### Step 3: Deploy to Vercel

1. Go to https://vercel.com/new
2. Import your GitHub repository (frontend folder)
3. Configure Project:
   - Framework: Next.js
   - Root Directory: `frontend`
4. Add Environment Variables:
   ```
   NEXT_PUBLIC_API_URL = https://api.yourdomain.com/api
   NEXT_PUBLIC_APP_NAME = TaskEarn Pro
   NEXT_PUBLIC_APP_URL = https://yourdomain.com
   ```
5. Click "Deploy"

## 🚂 Railway Deployment (Backend)

### Step 1: Create Railway Project

1. Go to https://railway.app
2. Click "New Project"
3. Select "GitHub Repo"
4. Connect your repository

### Step 2: Add PostgreSQL

1. Click "Add Service"
2. Select "PostgreSQL"
3. Configure:
   - Auto-link to project

### Step 3: Add Redis

1. Click "Add Service"
2. Select "Redis"
3. Auto-linked

### Step 4: Configure Backend Service

1. Select backend service
2. Set Build Command: `npm run build`
3. Set Start Command: `npm start`
4. Set Root Directory: `backend`

### Step 5: Add Environment Variables

In Railway dashboard:
```
NODE_ENV = production
PORT = $PORT
JWT_SECRET = (generate random)
JWT_REFRESH_SECRET = (generate random)
API_URL = https://your-railway-domain.railway.app
FRONTEND_URL = https://yourdomain.com
STRIPE_SECRET_KEY = sk_live_xxx
GOOGLE_CLIENT_ID = xxx
GOOGLE_CLIENT_SECRET = xxx
```

Railway automatically sets:
- `DATABASE_URL` (from PostgreSQL)
- `REDIS_URL` (from Redis)

### Step 6: Deploy

Click "Deploy" in Railway dashboard

## 🎯 Render Deployment (Backend)

### Step 1: Create Render Account

Go to https://render.com and sign up

### Step 2: Create PostgreSQL Database

1. New → PostgreSQL
2. Name: taskearn-db
3. Create

### Step 3: Create Web Service

1. New → Web Service
2. Connect GitHub repo
3. Settings:
   - Name: taskearn-api
   - Root Directory: `backend`
   - Runtime: Node
   - Build Command: `npm install && npm run build`
   - Start Command: `npm start`

Use the generated `DATABASE_URL`

### Step 4: Create Redis Cache

1. New → Redis
2. Name: taskearn-redis
3. Create

Get connection string for `REDIS_URL`

### Step 5: Add Environment Variables

In service settings:
```
NODE_ENV=production
JWT_SECRET=<random>
JWT_REFRESH_SECRET=<random>
API_URL=https://yourdomain.com
FRONTEND_URL=https://yourdomain.com
DATABASE_URL=<from PostgreSQL>
REDIS_URL=<from Redis>
```

### Step 6: Deploy

Render auto-deploys on git push

## ✅ Production Checklist

- [ ] **Database**
  - [ ] Change default PostgreSQL password
  - [ ] Enable automated backups
  - [ ] Test backup/restore
  - [ ] Setup connection pooling (pgBouncer)

- [ ] **Security**
  - [ ] Change all default secrets
  - [ ] Enable HTTPS/SSL
  - [ ] Setup firewall rules
  - [ ] Enable 2FA
  - [ ] Regular security updates
  - [ ] Setup monitoring/alerts

- [ ] **Performance**
  - [ ] Enable database indexing
  - [ ] Setup Redis caching
  - [ ] Enable CDN for static files
  - [ ] Optimize images
  - [ ] Monitor response times

- [ ] **Monitoring**
  - [ ] Setup CloudWatch/Datadog/New Relic
  - [ ] Create uptime monitors
  - [ ] Setup error tracking (Sentry)
  - [ ] Log aggregation

- [ ] **Maintenance**
  - [ ] Document deployment process
  - [ ] Create runbooks
  - [ ] Setup CI/CD pipeline
  - [ ] Regular dependency updates

## 🆘 Troubleshooting

### PostgreSQL Connection Error
```bash
# Check if container is running
docker-compose -f docker-compose.prod.yml ps

# View logs
docker-compose -f docker-compose.prod.yml logs postgres

# Rebuild
docker-compose -f docker-compose.prod.yml down -v
docker-compose -f docker-compose.prod.yml up -d
```

### Nginx Not Routing Correctly
```bash
# Test configuration
sudo nginx -t

# View error log
sudo tail -f /var/log/nginx/error.log

# Restart
sudo systemctl restart nginx
```

### SSL Certificate Issues
```bash
# Check certificate
sudo certbot certificates

# Renew manually
sudo certbot renew --force-renewal

# View Nginx SSL config
sudo openssl s_client -connect yourdomain.com:443
```

---

**Need help? Check the main README.md or create an issue on GitHub**
