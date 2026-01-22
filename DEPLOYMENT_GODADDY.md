# 🌐 GoDaddy Deployment Guide for PharmFlow

## Important: GoDaddy Hosting Limitations

### ⚠️ Critical Information Before You Start

**PharmFlow requires:**
- ✅ Node.js 18+ runtime
- ✅ PostgreSQL 14+ database
- ✅ SSH access for deployment
- ✅ Ability to run background processes
- ✅ Control over server configuration

**GoDaddy hosting types:**

| Hosting Type | Node.js | PostgreSQL | Suitable for PharmFlow |
|-------------|---------|------------|------------------------|
| **Shared Hosting** | ❌ No | ❌ No | ❌ **NOT COMPATIBLE** |
| **cPanel Hosting** | ⚠️ Limited | ❌ No | ❌ **NOT RECOMMENDED** |
| **VPS Hosting** | ✅ Yes | ✅ Yes | ✅ **COMPATIBLE** |
| **Dedicated Server** | ✅ Yes | ✅ Yes | ✅ **COMPATIBLE** |

---

## 🎯 Recommended Approach

### **Option 1: GoDaddy VPS (If you have VPS hosting)** ✅

If you have GoDaddy VPS or Dedicated Server, follow the guide below.

### **Option 2: Deploy Backend to Cloud + GoDaddy for Frontend** ⭐ RECOMMENDED

**Better approach:**
- Deploy backend to Railway/Render/Heroku (free or $5-7/month)
- Use GoDaddy ONLY for frontend static files
- Connect frontend to cloud backend API

**Why this is better:**
- ✅ Easier setup
- ✅ Better performance
- ✅ Automatic HTTPS
- ✅ Easier maintenance
- ✅ Professional infrastructure
- ✅ Often cheaper than GoDaddy VPS

---

## 📋 Determine Your GoDaddy Hosting Type

### Check your GoDaddy plan:

1. Login to [GoDaddy.com](https://www.godaddy.com)
2. Go to **My Products**
3. Find your hosting plan
4. Look for:
   - "Shared Hosting" ❌ Won't work
   - "cPanel Hosting" ⚠️ Limited
   - "VPS" or "Virtual Private Server" ✅ Will work
   - "Dedicated Server" ✅ Will work

---

## 🚀 Deployment Scenarios

# Scenario A: You Have GoDaddy VPS/Dedicated Server

Follow the full VPS deployment guide below.

# Scenario B: You Have Shared/cPanel Hosting (Most Common)

**Solution: Hybrid Deployment**

Deploy backend elsewhere + use GoDaddy for frontend.

---

## 📘 SCENARIO A: GoDaddy VPS Deployment

### Prerequisites

- GoDaddy VPS or Dedicated Server
- SSH access credentials
- Root or sudo access
- Ubuntu 20.04/22.04 or CentOS

### Step 1: Connect to Your VPS

```bash
# Connect via SSH
ssh root@your-vps-ip-address
# Or
ssh username@your-vps-ip-address

# Update system
sudo apt update && sudo apt upgrade -y
```

### Step 2: Install Node.js 18+

```bash
# Install Node.js 18.x
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Verify installation
node --version  # Should show v18.x.x
npm --version
```

### Step 3: Install PostgreSQL

```bash
# Install PostgreSQL 14
sudo apt install -y postgresql postgresql-contrib

# Start PostgreSQL
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Verify installation
sudo -u postgres psql --version
```

### Step 4: Create Database and User

```bash
# Switch to postgres user
sudo -u postgres psql

# Inside PostgreSQL shell:
CREATE DATABASE pharmflow;
CREATE USER pharmflow_user WITH PASSWORD 'your_secure_password_here';
GRANT ALL PRIVILEGES ON DATABASE pharmflow TO pharmflow_user;
\q
```

### Step 5: Upload PharmFlow Files

```bash
# Create application directory
sudo mkdir -p /var/www/pharmflow
sudo chown -R $USER:$USER /var/www/pharmflow

# Upload files using SCP from your local machine
# On your LOCAL machine, run:
scp -r PharmFlow/backend/* username@your-vps-ip:/var/www/pharmflow/

# Or use FileZilla/WinSCP to upload files
```

### Step 6: Install Dependencies

```bash
# Navigate to application directory
cd /var/www/pharmflow

# Install dependencies
npm install --production

# Copy environment file
cp .env.example .env

# Edit environment file
nano .env
```

### Step 7: Configure Environment

Edit `/var/www/pharmflow/.env`:

```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=pharmflow
DB_USER=pharmflow_user
DB_PASSWORD=your_secure_password_here

# Server
PORT=3000
NODE_ENV=production

# Security - CHANGE THESE!
JWT_SECRET=your_super_long_random_secret_at_least_32_characters
BCRYPT_ROUNDS=12

# CORS - Your domain
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com

# Logging
LOG_LEVEL=info
```

Save and exit (Ctrl+X, Y, Enter)

### Step 8: Run Database Migrations

```bash
cd /var/www/pharmflow

# Run migrations
npm run migrate

# Seed demo data
npm run seed
```

### Step 9: Install PM2 (Process Manager)

```bash
# Install PM2 globally
sudo npm install -g pm2

# Start application with PM2
pm2 start server.js --name pharmflow-api

# Save PM2 configuration
pm2 save

# Setup PM2 to start on system reboot
pm2 startup
# Follow the command it provides
```

### Step 10: Configure Nginx (Reverse Proxy)

```bash
# Install Nginx
sudo apt install -y nginx

# Create Nginx configuration
sudo nano /etc/nginx/sites-available/pharmflow
```

Add this configuration:

```nginx
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable the site:

```bash
# Create symlink
sudo ln -s /etc/nginx/sites-available/pharmflow /etc/nginx/sites-enabled/

# Test configuration
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx
```

### Step 11: Setup SSL with Let's Encrypt

```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Get SSL certificate
sudo certbot --nginx -d api.yourdomain.com

# Auto-renewal (already set up by certbot)
```

### Step 12: Configure Firewall

```bash
# Allow HTTP, HTTPS, and SSH
sudo ufw allow 22
sudo ufw allow 80
sudo ufw allow 443
sudo ufw enable
```

### Step 13: Deploy Frontend

```bash
# Create frontend directory
sudo mkdir -p /var/www/pharmflow-frontend
sudo chown -R $USER:$USER /var/www/pharmflow-frontend

# Upload frontend files
# From your LOCAL machine:
scp -r PharmFlow/frontend/* username@your-vps-ip:/var/www/pharmflow-frontend/

# Update API URL in frontend
nano /var/www/pharmflow-frontend/js/api.js
```

Update API_BASE_URL:
```javascript
const API_BASE_URL = 'https://api.yourdomain.com/api';
```

Create Nginx config for frontend:

```bash
sudo nano /etc/nginx/sites-available/pharmflow-frontend
```

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    root /var/www/pharmflow-frontend;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

Enable and restart:

```bash
sudo ln -s /etc/nginx/sites-available/pharmflow-frontend /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx

# Get SSL for frontend
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

---

## 📘 SCENARIO B: GoDaddy Shared Hosting (Hybrid)

### This is the MOST COMMON GoDaddy hosting type

**Problem:** Shared hosting doesn't support Node.js or PostgreSQL

**Solution:** Hybrid deployment

### Step 1: Deploy Backend to Cloud

Choose one of these (all have free tiers):

**Option A: Railway (Recommended)**
```bash
# Follow DEPLOYMENT_RAILWAY.md
# Cost: $5/month
# Time: 5 minutes
```

**Option B: Render**
```bash
# Follow DEPLOYMENT_RENDER.md
# Cost: Free (with sleep)
# Time: 10 minutes
```

**Option C: Heroku**
```bash
# Follow DEPLOYMENT_HEROKU.md
# Cost: $12/month
# Time: 15 minutes
```

After deployment, you'll get a backend URL like:
- `https://pharmflow-api.railway.app`
- `https://pharmflow-api.onrender.com`
- `https://pharmflow-api.herokuapp.com`

### Step 2: Prepare Frontend for GoDaddy

Update `frontend/js/api.js`:

```javascript
// Change this line
const API_BASE_URL = 'https://your-backend.railway.app/api';
// Replace with your actual backend URL
```

### Step 3: Upload Frontend to GoDaddy

#### Using GoDaddy File Manager:

1. Login to GoDaddy
2. Go to **My Products** → **Web Hosting**
3. Click **Manage** next to your domain
4. Click **File Manager**
5. Navigate to `public_html` folder
6. Upload all files from `frontend` folder:
   - `index.html`
   - `login.html`
   - `demo.html`
   - `js/` folder
   - `css/` folder (if you have one)

#### Using FTP:

1. Get FTP credentials from GoDaddy cPanel
2. Use FileZilla or WinSCP
3. Connect to your FTP server
4. Upload `frontend` files to `public_html`

### Step 4: Update CORS on Backend

Update your backend's `ALLOWED_ORIGINS` environment variable:

**Railway:**
```bash
railway variables set ALLOWED_ORIGINS=https://yourdomain.com
```

**Render:**
Add in Render dashboard → Environment → `ALLOWED_ORIGINS`

**Heroku:**
```bash
heroku config:set ALLOWED_ORIGINS=https://yourdomain.com
```

### Step 5: Test Your Deployment

1. Visit: `https://yourdomain.com`
2. You should see the PharmFlow landing page
3. Click login
4. Use demo credentials:
   - Email: `pharmacist@demo.com`
   - Password: `demo123`

---

## 🔍 GoDaddy Domain Configuration

### If Backend is on Cloud (Hybrid Setup):

**No DNS changes needed!** Your frontend just calls the external API.

### If Backend is on GoDaddy VPS:

1. Login to GoDaddy
2. Go to **My Products** → **Domains**
3. Click **DNS** next to your domain
4. Add these records:

**For Backend API:**
```
Type: A
Name: api
Value: <Your VPS IP Address>
TTL: 600 seconds
```

**For Frontend:**
```
Type: A
Name: @
Value: <Your VPS IP Address>
TTL: 600 seconds

Type: CNAME
Name: www
Value: @
TTL: 600 seconds
```

---

## 💰 Cost Comparison

### GoDaddy VPS Options:

| Plan | Price | RAM | CPU | Disk | Suitable |
|------|-------|-----|-----|------|----------|
| **Self-Managed VPS** | $5-15/mo | 1-2GB | 1 core | 40GB | ⚠️ Requires tech skills |
| **Managed VPS** | $20-60/mo | 2-8GB | 2-4 cores | 120GB+ | ✅ Better support |

### Hybrid Approach (RECOMMENDED):

| Component | Provider | Cost |
|-----------|----------|------|
| Backend | Railway | $5/month |
| Database | Railway | Included |
| Frontend | GoDaddy | $0 (using existing hosting) |
| **Total** | - | **$5/month** |

**Advantage:** Easier, cheaper, better performance!

---

## 🛠️ Maintenance Commands

### GoDaddy VPS Management:

```bash
# View PM2 processes
pm2 list

# View logs
pm2 logs pharmflow-api

# Restart application
pm2 restart pharmflow-api

# Update application
cd /var/www/pharmflow
git pull origin main
npm install
npm run migrate
pm2 restart pharmflow-api

# View Nginx logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log

# Restart Nginx
sudo systemctl restart nginx

# Check PostgreSQL
sudo systemctl status postgresql

# Database backup
pg_dump -U pharmflow_user pharmflow > backup.sql

# Database restore
psql -U pharmflow_user pharmflow < backup.sql
```

---

## 🚨 Troubleshooting

### Cannot connect to backend:

```bash
# Check if Node.js is running
pm2 status

# Check if Nginx is running
sudo systemctl status nginx

# Check firewall
sudo ufw status

# Check Nginx configuration
sudo nginx -t
```

### Database connection error:

```bash
# Check PostgreSQL status
sudo systemctl status postgresql

# Test database connection
sudo -u postgres psql -d pharmflow

# Check database credentials in .env
cat /var/www/pharmflow/.env | grep DB_
```

### 502 Bad Gateway:

```bash
# Restart PM2
pm2 restart pharmflow-api

# Check PM2 logs
pm2 logs

# Restart Nginx
sudo systemctl restart nginx
```

---

## 🎯 My Recommendation for GoDaddy Users

### **IF YOU HAVE:**

**✅ GoDaddy VPS/Dedicated Server:**
- Follow Scenario A (full VPS deployment)
- Use the guide above
- Total control over everything

**✅ GoDaddy Shared Hosting (Most Common):**
- **HIGHLY RECOMMEND: Hybrid Approach (Scenario B)**
- Deploy backend to Railway ($5/month)
- Use GoDaddy ONLY for frontend files
- Easier, faster, more reliable

**Why Hybrid is Better:**
1. ✅ **Easier setup** - No server configuration
2. ✅ **Cheaper** - $5/month vs $20+ for managed VPS
3. ✅ **Better performance** - Cloud is optimized
4. ✅ **Auto-scaling** - Handles traffic spikes
5. ✅ **Automatic backups** - Built-in
6. ✅ **Free SSL** - Automatic HTTPS
7. ✅ **Better uptime** - Professional infrastructure

---

## 📞 Support Resources

- **GoDaddy Support:** https://www.godaddy.com/help
- **GoDaddy VPS Guide:** https://www.godaddy.com/help/vps
- **Railway (for hybrid):** https://railway.app/help
- **PharmFlow Docs:** See README.md

---

## ✅ Quick Decision Guide

```
Do you have GoDaddy VPS or Dedicated Server?
├─ YES → Follow Scenario A (Full VPS Deployment)
└─ NO → Follow Scenario B (Hybrid - RECOMMENDED)
    ├─ Deploy backend to Railway ($5/month)
    └─ Upload frontend to GoDaddy (use existing hosting)
```

---

## 🎉 Summary

**For Most GoDaddy Users (Shared Hosting):**

1. **Deploy backend:** Railway/Render/Heroku (5 minutes, $0-5/month)
2. **Upload frontend:** GoDaddy File Manager (5 minutes, $0)
3. **Update API URL:** frontend/js/api.js (2 minutes)
4. **Test:** Visit yourdomain.com and login (1 minute)

**Total Time:** 15 minutes
**Total Cost:** $0-5/month
**Difficulty:** Easy ⭐⭐

**Your PharmFlow platform will be live on your GoDaddy domain!** 🚀
