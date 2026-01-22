# 🚂 Railway.app Deployment Guide

## Complete PharmFlow Deployment to Railway

### Prerequisites
- GitHub account
- Railway account (sign up at railway.app with GitHub)

---

## Step 1: Prepare Your Repository

### 1.1 Create GitHub Repository

```bash
# Initialize git in your project
cd PharmFlow
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit - PharmFlow backend integration"

# Create repo on GitHub and push
git remote add origin https://github.com/YOUR_USERNAME/pharmflow.git
git branch -M main
git push -u origin main
```

### 1.2 Add Railway-Specific Files

Create `backend/railway.json`:
```json
{
  "$schema": "https://railway.app/railway.schema.json",
  "build": {
    "builder": "DOCKERFILE",
    "dockerfilePath": "Dockerfile"
  },
  "deploy": {
    "startCommand": "node server.js",
    "healthcheckPath": "/health",
    "healthcheckTimeout": 100,
    "restartPolicyType": "ON_FAILURE",
    "restartPolicyMaxRetries": 10
  }
}
```

Create `backend/Procfile`:
```
web: node server.js
```

---

## Step 2: Deploy to Railway

### 2.1 Create New Project

1. Go to [railway.app](https://railway.app)
2. Click **"New Project"**
3. Select **"Deploy from GitHub repo"**
4. Choose your `pharmflow` repository
5. Select the `backend` directory

### 2.2 Add PostgreSQL Database

1. In your Railway project, click **"+ New"**
2. Select **"Database"**
3. Choose **"PostgreSQL"**
4. Railway will automatically create and connect the database

### 2.3 Configure Environment Variables

In Railway project settings, add these variables:

```env
# Database (Railway provides these automatically)
DATABASE_URL=${PGURL}  # Railway auto-fills this

# OR manually set:
DB_HOST=${PGHOST}
DB_PORT=${PGPORT}
DB_NAME=${PGDATABASE}
DB_USER=${PGUSER}
DB_PASSWORD=${PGPASSWORD}

# Server
PORT=3000
NODE_ENV=production

# Security - CHANGE THESE!
JWT_SECRET=your_long_random_secret_min_32_characters_change_this
BCRYPT_ROUNDS=12

# CORS - Add your frontend URL after deployment
ALLOWED_ORIGINS=https://your-frontend-url.netlify.app,https://your-railway-frontend.railway.app

# Logging
LOG_LEVEL=info
```

### 2.4 Run Migrations

After deployment, open Railway terminal:

```bash
# Access Railway shell
railway shell

# Run migrations
npm run migrate

# Load demo data
npm run seed

# Exit
exit
```

Or use Railway CLI locally:

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Link to project
railway link

# Run migrations
railway run npm run migrate
railway run npm run seed
```

---

## Step 3: Deploy Frontend

### Option A: Deploy Frontend to Netlify (Recommended)

1. Go to [netlify.com](https://www.netlify.com)
2. Drag and drop your `frontend` folder
3. Get your URL: `https://pharmflow-xxx.netlify.app`
4. Update `frontend/js/api.js` with your Railway backend URL:

```javascript
const API_BASE_URL = 'https://your-backend.railway.app/api';
```

5. Redeploy frontend with updated URL

### Option B: Deploy Frontend to Railway

1. In Railway, click **"+ New"**
2. Select **"Empty Service"**
3. Choose your GitHub repo
4. Select `frontend` directory
5. Add build settings:
   - **Build Command:** `echo "Static files"`
   - **Start Command:** `npx serve -s . -p $PORT`

---

## Step 4: Update CORS Settings

In Railway backend environment variables, update:

```env
ALLOWED_ORIGINS=https://your-frontend.netlify.app,https://your-frontend.railway.app
```

Redeploy backend after updating.

---

## Step 5: Verify Deployment

### Test Backend Health:
```bash
curl https://your-backend.railway.app/health
```

Should return:
```json
{
  "status": "OK",
  "database": "Connected"
}
```

### Test Login:
```bash
curl -X POST https://your-backend.railway.app/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"pharmacist@demo.com","password":"demo123"}'
```

### Test Frontend:
Visit `https://your-frontend.netlify.app` and login!

---

## Railway Project Structure

```
Railway Project
├── Backend Service
│   ├── Source: GitHub/pharmflow/backend
│   ├── Builder: Dockerfile
│   ├── Port: 3000
│   └── Environment Variables (configured)
│
├── PostgreSQL Database
│   ├── Auto-created by Railway
│   └── Auto-connected to Backend
│
└── Frontend Service (optional)
    ├── Source: GitHub/pharmflow/frontend
    └── Static file server
```

---

## Cost Estimate

**Railway Pricing:**
- **Free Tier:** $5 free credit/month
- **Hobby Plan:** $5/month (recommended)
  - Includes PostgreSQL
  - Custom domains
  - 512MB RAM
  - Enough for 100-1000 users

**Expected Usage:**
- Backend: ~$3-5/month
- Database: Included
- Total: **$5/month** on Hobby plan

---

## Useful Railway Commands

```bash
# View logs
railway logs

# Open database shell
railway connect postgres

# Run migrations remotely
railway run npm run migrate

# Set environment variable
railway variables set JWT_SECRET=your_secret_here

# Get service URL
railway status
```

---

## Troubleshooting

### Backend not starting:
```bash
# Check logs
railway logs

# Verify environment variables
railway variables
```

### Database connection failed:
```bash
# Check database status
railway status

# Reconnect database
# In Railway dashboard: Settings -> Reconnect Database
```

### Migrations failed:
```bash
# Access database directly
railway connect postgres

# Check tables
\dt

# Run migration manually
railway run npm run migrate
```

---

## Post-Deployment Checklist

- [ ] Backend health check returns OK
- [ ] Database migrations completed
- [ ] Demo data seeded
- [ ] Frontend deployed
- [ ] CORS configured correctly
- [ ] Can login with demo credentials
- [ ] Environment variables secured
- [ ] Custom domain configured (optional)

---

## Security Checklist

- [ ] Changed JWT_SECRET from default
- [ ] Database password is strong
- [ ] ALLOWED_ORIGINS configured correctly
- [ ] HTTPS enabled (Railway does this automatically)
- [ ] NODE_ENV=production
- [ ] Rate limiting enabled

---

## Next Steps

1. **Test all features** with demo credentials
2. **Create your first real user** via registration
3. **Set up custom domain** (optional, $0 with Railway)
4. **Configure email notifications** (future feature)
5. **Set up monitoring** (Railway provides basic metrics)

---

## Support

- **Railway Docs:** https://docs.railway.app
- **Railway Discord:** https://discord.gg/railway
- **Project Documentation:** See README.md

---

## Summary

✅ Backend deployed to Railway
✅ PostgreSQL database created
✅ Migrations completed
✅ Frontend deployed to Netlify/Railway
✅ HTTPS enabled
✅ Demo data loaded

**Your PharmFlow platform is now live!** 🚀

Access at: `https://your-frontend-url.netlify.app`
