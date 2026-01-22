# 🌐 Hostinger Deployment Guide for PharmFlow

## Hostinger Hosting Capabilities Analysis

### ⚠️ Critical Information About Hostinger

**PharmFlow requires:**
- ✅ Node.js 18+ runtime
- ✅ PostgreSQL 14+ database
- ✅ SSH access
- ✅ Background process management
- ✅ Custom server configuration

**Hostinger hosting types:**

| Hosting Type | Node.js | PostgreSQL | Suitable for PharmFlow |
|-------------|---------|------------|------------------------|
| **Shared Hosting** | ❌ No | ❌ No | ❌ **NOT COMPATIBLE** |
| **Premium/Business** | ❌ No | ❌ No | ❌ **NOT COMPATIBLE** |
| **VPS Hosting** | ✅ Yes | ✅ Yes | ✅ **COMPATIBLE** ⭐ |
| **Cloud Hosting** | ✅ Yes | ✅ Yes | ✅ **COMPATIBLE** ⭐ |

### 🎯 Summary

**Hostinger Shared/Premium/Business hosting:**
- ❌ Does NOT support Node.js applications
- ❌ Does NOT support PostgreSQL
- ❌ Only supports PHP, MySQL, HTML/CSS/JS
- ✅ CAN host the frontend static files only

**Hostinger VPS/Cloud hosting:**
- ✅ Full support for Node.js
- ✅ Can install PostgreSQL
- ✅ Complete control
- ✅ Can run full PharmFlow stack

---

## 📋 Check Your Hostinger Plan

### How to identify your plan:

1. Login to [hpanel.hostinger.com](https://hpanel.hostinger.com)
2. Check your dashboard
3. Look for:
   - "**Shared Hosting**" or "**Web Hosting**" → ❌ Won't work
   - "**Premium**" or "**Business**" → ❌ Won't work
   - "**VPS**" → ✅ Will work
   - "**Cloud Hosting**" → ✅ Will work

---

## 🚀 Deployment Options

# Option 1: Hybrid Deployment (RECOMMENDED) ⭐

**Best for:** Hostinger Shared/Premium/Business hosting users (95% of users)

**Setup:**
- Backend: Railway/Render/Heroku ($0-5/month)
- Frontend: Hostinger (use your existing hosting)
- Database: Included with backend provider

**Advantages:**
- ✅ Works with ANY Hostinger plan
- ✅ Easiest setup (15 minutes)
- ✅ Cheapest option ($5/month or free)
- ✅ Better performance
- ✅ Automatic HTTPS & backups
- ✅ No server management needed

# Option 2: Full VPS Deployment

**Best for:** Hostinger VPS/Cloud hosting users (5% of users)

**Setup:**
- Backend: Hostinger VPS
- Frontend: Hostinger VPS
- Database: PostgreSQL on same VPS

**Advantages:**
- ✅ Everything in one place
- ✅ Full control

**Disadvantages:**
- ⚠️ More expensive ($10-50/month)
- ⚠️ Requires technical skills
- ⚠️ Manual server setup
- ⚠️ You manage everything

---

## 🎯 RECOMMENDED: Hybrid Deployment Guide

### This works for ALL Hostinger plans!

---

## Step 1: Deploy Backend to Cloud (5-10 minutes)

### Choose one platform:

#### **Option A: Railway** ⭐ RECOMMENDED
```
Cost: $5/month
No sleep mode
Setup: 5 minutes
Guide: DEPLOYMENT_RAILWAY.md
```

#### **Option B: Render**
```
Cost: Free (with sleep) or $7/month
Setup: 10 minutes
Guide: DEPLOYMENT_RENDER.md
```

#### **Option C: Heroku**
```
Cost: $12/month
Most mature platform
Setup: 15 minutes
Guide: DEPLOYMENT_HEROKU.md
```

**Quick Railway Deployment:**

```bash
# 1. Push code to GitHub
git init
git add .
git commit -m "PharmFlow backend"
git push origin main

# 2. Go to railway.app
# - Sign up with GitHub
# - Deploy from GitHub
# - Select your repository
# - Choose 'backend' directory

# 3. Add PostgreSQL
# - Click "+ New"
# - Select "Database"
# - Choose "PostgreSQL"

# 4. Run migrations
# - Open Railway shell
# - Run: npm run migrate && npm run seed

# 5. Copy your backend URL
# Example: https://pharmflow-api.up.railway.app
```

---

## Step 2: Prepare Frontend (2 minutes)

### Update API URL

Edit `frontend/js/api.js` (around line 8):

```javascript
// Change from:
const API_BASE_URL = window.location.hostname === 'localhost' 
  ? 'http://localhost:3000/api' 
  : `${window.location.origin}/api`;

// To:
const API_BASE_URL = 'https://your-backend-url.railway.app/api';
// Replace with YOUR actual Railway/Render/Heroku URL
```

Save the file.

---

## Step 3: Upload Frontend to Hostinger (5 minutes)

### Method A: Using Hostinger File Manager (Easiest)

1. Login to [hpanel.hostinger.com](https://hpanel.hostinger.com)
2. Select your hosting account
3. Click **"File Manager"**
4. Navigate to `public_html` folder
5. **Backup existing files** (optional):
   - Select all files
   - Right-click → Compress → Name it `backup.zip`
   - Download the backup
6. **Delete old files** in `public_html` (or move to subfolder)
7. **Upload PharmFlow frontend files:**
   - Click **"Upload Files"**
   - Select all files from your `frontend` folder:
     - `index.html`
     - `login.html`
     - `demo.html`
     - `js/` folder
     - `css/` folder (if you have one)
   - Wait for upload to complete
8. **Set permissions** (usually automatic)

### Method B: Using FTP (FileZilla)

1. **Get FTP credentials** from Hostinger:
   - Go to hPanel → Hosting → Manage
   - Find "FTP Accounts" section
   - Note: hostname, username, password

2. **Connect with FileZilla:**
   - Host: `ftp.yourdomain.com`
   - Username: Your FTP username
   - Password: Your FTP password
   - Port: 21

3. **Upload files:**
   - Local site: Navigate to your `frontend` folder
   - Remote site: Navigate to `public_html`
   - Select all frontend files
   - Drag to upload

### Method C: Using Git (Advanced)

```bash
# 1. SSH into Hostinger (if available on your plan)
ssh username@yourdomain.com

# 2. Navigate to public_html
cd public_html

# 3. Clone your repository
git clone https://github.com/yourusername/pharmflow.git .

# 4. Keep only frontend files
mv frontend/* .
rm -rf backend
```

---

## Step 4: Update Backend CORS (2 minutes)

Update your backend to allow requests from your Hostinger domain.

### If using Railway:
```bash
railway variables set ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
```

### If using Render:
1. Go to Render dashboard
2. Open your service
3. Go to **Environment** tab
4. Add/update: `ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com`
5. Save changes (triggers redeploy)

### If using Heroku:
```bash
heroku config:set ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
```

---

## Step 5: Configure Domain (if needed)

### If using subdomain for backend:

You might want `api.yourdomain.com` to point to Railway backend.

**Hostinger DNS Configuration:**

1. Go to hPanel → Domains → Manage
2. Click **"DNS / Nameservers"**
3. Add CNAME record:
   ```
   Type: CNAME
   Name: api
   Points to: your-backend.railway.app
   TTL: 3600
   ```

But this is **optional** - your frontend can directly call the Railway URL.

---

## Step 6: Enable HTTPS (Automatic)

### Hostinger automatically provides:
- ✅ Free SSL certificate
- ✅ Automatic HTTPS redirect
- ✅ Usually enabled by default

**Check SSL Status:**
1. Go to hPanel
2. Click **"SSL"**
3. Verify SSL is active for your domain

**Force HTTPS** (add to `.htaccess` in `public_html`):

```apache
# Add this to public_html/.htaccess
RewriteEngine On
RewriteCond %{HTTPS} off
RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
```

---

## Step 7: Test Deployment (1 minute)

1. **Visit your domain:** `https://yourdomain.com`
2. **You should see:** PharmFlow landing page
3. **Click Login**
4. **Use demo credentials:**
   - Email: `pharmacist@demo.com`
   - Password: `demo123`
5. **Success!** ✅ Your PharmFlow is live!

---

## 💰 Cost Breakdown - Hybrid Deployment

| Component | Provider | Cost |
|-----------|----------|------|
| **Backend + Database** | Railway | $5/month |
| **Frontend Hosting** | Hostinger | $0 (existing plan) |
| **Domain** | Hostinger | $0 (already have) |
| **SSL Certificate** | Both | $0 (free/automatic) |
| **TOTAL** | - | **$5/month** |

**Compare to Hostinger VPS:**
- Hostinger VPS: $10-50/month
- Requires setup & maintenance
- Hybrid is cheaper AND easier!

---

## 📁 Hostinger Directory Structure

```
public_html/                    (Your domain root)
├── index.html                  (PharmFlow landing page)
├── login.html                  (Login page)
├── demo.html                   (Demo page)
├── js/
│   ├── api.js                 (API client - UPDATED URL)
│   └── auth.js                (Authentication)
├── css/                        (If you have styles)
│   └── style.css
├── .htaccess                   (SSL redirect, if needed)
└── backup.zip                  (Your old files - optional)
```

---

## 🛠️ Hostinger-Specific Configuration

### Optimize .htaccess for Single Page App

If you add more pages later, add to `public_html/.htaccess`:

```apache
# Enable RewriteEngine
RewriteEngine On

# Force HTTPS
RewriteCond %{HTTPS} off
RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]

# Handle frontend routing (optional for SPA)
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule ^(.*)$ index.html [L]
```

### Set Correct MIME Types

Add to `.htaccess`:

```apache
# Set correct MIME types
AddType application/javascript .js
AddType text/css .css
AddType application/json .json
```

### Enable Gzip Compression

```apache
# Compress files
<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css application/javascript
</IfModule>
```

---

## 🔍 Troubleshooting

### Issue: Cannot access backend API

**Symptom:** Login fails, network errors in browser console

**Solutions:**
1. Check API URL in `frontend/js/api.js` is correct
2. Verify backend is running (visit backend URL/health)
3. Check CORS settings on backend
4. Check browser console for exact error

### Issue: 404 Not Found on Hostinger

**Symptom:** Pages not loading

**Solutions:**
1. Verify files are in `public_html` not a subfolder
2. Check file names (case-sensitive on Linux servers)
3. Verify index.html exists

### Issue: SSL Certificate Error

**Symptom:** "Not Secure" warning

**Solutions:**
1. Go to hPanel → SSL → Enable SSL
2. Wait 10-15 minutes for propagation
3. Clear browser cache
4. Force HTTPS in .htaccess

### Issue: CORS Error

**Symptom:** "CORS policy blocked" in console

**Solutions:**
1. Add your domain to backend ALLOWED_ORIGINS
2. Make sure you include both:
   - `https://yourdomain.com`
   - `https://www.yourdomain.com`
3. Redeploy backend after changing

### Issue: Frontend shows old API URL

**Symptom:** Still trying to connect to localhost

**Solutions:**
1. Clear browser cache (Ctrl+Shift+Delete)
2. Hard refresh (Ctrl+F5)
3. Verify you uploaded the UPDATED api.js file
4. Check api.js file on server via File Manager

---

## 📞 Support Resources

- **Hostinger Support:** https://www.hostinger.com/help
- **Hostinger Tutorials:** https://www.hostinger.com/tutorials
- **Railway (for backend):** https://railway.app/help
- **PharmFlow Docs:** See README.md

---

## ✅ Deployment Checklist

### Pre-Deployment:
- [ ] Confirmed Hostinger hosting type
- [ ] Decided on hybrid vs VPS deployment
- [ ] Backend deployed to Railway/Render/Heroku
- [ ] Backend URL obtained
- [ ] Database migrations completed
- [ ] Demo data seeded

### Frontend Deployment:
- [ ] Updated API_BASE_URL in frontend/js/api.js
- [ ] Backed up existing Hostinger files (if any)
- [ ] Uploaded all frontend files to public_html
- [ ] Files are in correct location (not subfolder)
- [ ] File permissions set correctly

### Configuration:
- [ ] CORS configured on backend
- [ ] SSL enabled on Hostinger
- [ ] .htaccess configured (if needed)
- [ ] DNS configured (if using subdomain)

### Testing:
- [ ] Landing page loads correctly
- [ ] Login page accessible
- [ ] Can login with demo credentials
- [ ] API calls working (check browser console)
- [ ] HTTPS working
- [ ] All links working

---

## 🎯 Quick Decision Guide for Hostinger Users

```
What Hostinger plan do you have?

├─ Shared/Premium/Business Hosting (Most common)
│  └─ Use Hybrid Deployment ⭐
│     ├─ Backend: Railway ($5/month)
│     ├─ Frontend: Hostinger (existing)
│     └─ Time: 15 minutes
│
└─ VPS/Cloud Hosting
   └─ Choose One:
      ├─ Option A: Hybrid (Easier) ⭐
      │  └─ Same as above
      │
      └─ Option B: Full VPS (Advanced)
         └─ See VPS deployment section
```

---

## 🚀 VPS Deployment (Advanced Users Only)

### Only for Hostinger VPS/Cloud Hosting users

If you have Hostinger VPS, follow these steps:

### Step 1: Connect to VPS

```bash
# Get SSH credentials from hPanel
ssh root@your-vps-ip
# Or
ssh username@your-vps-ip
```

### Step 2: Install Required Software

```bash
# Update system
apt update && apt upgrade -y

# Install Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt install -y nodejs

# Install PostgreSQL
apt install -y postgresql postgresql-contrib

# Install Nginx
apt install -y nginx

# Install PM2
npm install -g pm2
```

### Step 3: Setup PostgreSQL

```bash
# Switch to postgres user
sudo -u postgres psql

# Create database and user
CREATE DATABASE pharmflow;
CREATE USER pharmflow_user WITH PASSWORD 'secure_password';
GRANT ALL PRIVILEGES ON DATABASE pharmflow TO pharmflow_user;
\q
```

### Step 4: Deploy Application

```bash
# Create app directory
mkdir -p /var/www/pharmflow
cd /var/www/pharmflow

# Clone or upload your files
# Then:
npm install --production
cp .env.example .env
nano .env  # Configure database connection

# Run migrations
npm run migrate
npm run seed

# Start with PM2
pm2 start server.js --name pharmflow-api
pm2 save
pm2 startup
```

### Step 5: Configure Nginx

```bash
# Create Nginx config
nano /etc/nginx/sites-available/pharmflow
```

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    # Frontend
    root /var/www/pharmflow-frontend;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# Enable site
ln -s /etc/nginx/sites-available/pharmflow /etc/nginx/sites-enabled/
nginx -t
systemctl restart nginx
```

### Step 6: Setup SSL

```bash
# Install Certbot
apt install -y certbot python3-certbot-nginx

# Get certificate
certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

**Full VPS setup is complex!** Most users should use hybrid deployment instead.

---

## 🏆 Final Recommendation for Hostinger Users

### **Use Hybrid Deployment!** ⭐

**Why:**
1. ✅ Works with ANY Hostinger plan (even $2/month shared)
2. ✅ Super easy setup (15 minutes total)
3. ✅ Cheaper than VPS ($5/month vs $10-50)
4. ✅ Better performance (cloud infrastructure)
5. ✅ No server management needed
6. ✅ Automatic backups & scaling
7. ✅ Free SSL on both ends

**Total Cost:** $5/month (Railway) + $0 (Hostinger existing)

**Total Time:** 15 minutes

**Difficulty:** Easy ⭐⭐

---

## 🎉 Summary

**For 95% of Hostinger users (Shared/Premium/Business hosting):**

✅ **Backend:** Deploy to Railway (5 minutes, $5/month)
✅ **Frontend:** Upload to Hostinger File Manager (5 minutes, $0)
✅ **Configure:** Update API URL + CORS (5 minutes)
✅ **Test:** Visit your domain and login (1 minute)

**Your PharmFlow platform will be live on your Hostinger domain in 15 minutes!** 🚀

---

## 📋 Quick Start Checklist

1. [ ] Deploy backend to Railway (DEPLOYMENT_RAILWAY.md)
2. [ ] Copy your Railway backend URL
3. [ ] Update frontend/js/api.js with backend URL
4. [ ] Login to Hostinger File Manager
5. [ ] Upload frontend files to public_html
6. [ ] Update CORS on Railway backend
7. [ ] Visit yourdomain.com
8. [ ] Login with demo credentials
9. [ ] ✅ Done!

**Need help? I'm here to guide you through any step!** 💪
