# 🚂 Railway Deployment - Step-by-Step Guide

## Complete PharmFlow Deployment to Railway (10 Minutes)

---

## 📋 What You'll Get

After this guide:
- ✅ Backend API running on Railway
- ✅ PostgreSQL database on Railway
- ✅ Automatic HTTPS
- ✅ Auto-deploy on code changes
- ✅ Demo data loaded
- ✅ Live URL to share

**Cost:** $5/month | **Time:** 10 minutes | **Difficulty:** ⭐ Easy

---

## 🎯 Prerequisites (5 minutes)

### 1. GitHub Account
If you don't have one:
- Go to [github.com](https://github.com)
- Click "Sign up"
- Create account (free)

### 2. Push Your Code to GitHub

**Option A: Using Command Line (Recommended)**

```bash
# Navigate to your PharmFlow project
cd PharmFlow

# Initialize git (if not already done)
git init

# Add all files
git add .

# Commit
git commit -m "PharmFlow backend integration - ready for Railway"

# Create repository on GitHub
# Go to github.com → Click "+" → "New repository"
# Name it: pharmflow
# Don't add README or .gitignore
# Click "Create repository"

# Connect and push
git remote add origin https://github.com/YOUR_USERNAME/pharmflow.git
git branch -M main
git push -u origin main
```

**Option B: Using GitHub Desktop (Easier for beginners)**

1. Download [GitHub Desktop](https://desktop.github.com/)
2. Install and login
3. File → Add Local Repository → Select PharmFlow folder
4. Create repository on GitHub: Repository → Publish repository
5. Name it "pharmflow"
6. Click "Publish repository"

**Option C: Upload Directly to GitHub**

1. Go to [github.com](https://github.com)
2. Click "+" → "New repository"
3. Name: `pharmflow`
4. Create repository
5. Click "uploading an existing file"
6. Drag your PharmFlow folder
7. Commit changes

✅ **Your code is now on GitHub!**

---

## 🚀 STEP-BY-STEP: Deploy to Railway

### Step 1: Create Railway Account (2 minutes)

1. Go to [railway.app](https://railway.app)
2. Click **"Start a New Project"** or **"Login"**
3. Choose **"Login with GitHub"**
4. Authorize Railway to access GitHub
5. ✅ You're in!

### Step 2: Create New Project (1 minute)

1. Click **"New Project"**
2. Choose **"Deploy from GitHub repo"**
3. Select **"Configure GitHub App"** (if first time)
4. Grant access to your `pharmflow` repository
5. Click on your **pharmflow** repository
6. Railway will detect it's a Node.js project

### Step 3: Configure Service (2 minutes)

Railway automatically detects your backend. Now configure it:

1. **Click on your service** (should show "pharmflow" or "web")

2. **Set Root Directory:**
   - Click **"Settings"**
   - Scroll to **"Root Directory"**
   - Enter: `backend`
   - This tells Railway to look in the backend folder

3. **Set Build & Start Commands:**
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
   - These should be auto-detected, but verify

4. **Verify Port:**
   - Railway automatically sets `PORT` environment variable
   - Your server.js uses `process.env.PORT` ✅

### Step 4: Add PostgreSQL Database (1 minute)

1. In your project, click **"+ New"**
2. Select **"Database"**
3. Choose **"Add PostgreSQL"**
4. Railway creates database instantly! ✅

**Railway automatically:**
- Creates a PostgreSQL instance
- Generates a DATABASE_URL
- Connects it to your backend service

### Step 5: Configure Environment Variables (2 minutes)

1. Click on your **backend service** (not the database)
2. Go to **"Variables"** tab
3. Click **"+ New Variable"**

Add these variables one by one:

```env
NODE_ENV=production
JWT_SECRET=
BCRYPT_ROUNDS=12
LOG_LEVEL=info
ALLOWED_ORIGINS=
```

**For JWT_SECRET:**
1. Click **"Generate"** button (Railway will create a secure random string)
2. Or use this command locally to generate one:
   ```bash
   openssl rand -hex 32
   ```
3. Paste the result

**For ALLOWED_ORIGINS:**
- Leave empty for now, we'll update after getting the frontend URL
- Or add: `https://pharmflow.netlify.app` if you know your frontend URL

**Note:** Railway automatically sets `DATABASE_URL` from the PostgreSQL service. You don't need to add it manually!

4. Click **"Deploy"** (Railway redeploys automatically)

### Step 6: Run Database Migrations (2 minutes)

Railway is now deploying your backend. Let's wait for it and then run migrations.

**Method A: Using Railway Shell (Easiest)**

1. Wait for deployment to complete (watch the logs, ~30-60 seconds)
2. Click on your **backend service**
3. Click **"Settings"** → **"Deploy"** section
4. Find **"Custom Start Command"** or use the shell:
5. Click the **three dots (⋮)** on your service
6. Select **"Shell"**

In the shell that opens, run:

```bash
npm run migrate
npm run seed
```

Wait for completion. You should see:
- ✅ Migrations completed
- ✅ Demo data created (3 users, 5 patients)

**Method B: Using Railway CLI (Alternative)**

If the shell doesn't work, use CLI:

```bash
# Install Railway CLI locally
npm install -g @railway/cli

# Login
railway login

# Link to your project
railway link

# Run migrations
railway run npm run migrate

# Seed data
railway run npm run seed
```

### Step 7: Get Your Backend URL (1 minute)

1. Click on your **backend service**
2. Go to **"Settings"** tab
3. Scroll to **"Domains"**
4. You'll see a Railway-generated domain like:
   ```
   https://pharmflow-production-xxxx.up.railway.app
   ```
5. **Copy this URL** - you'll need it for the frontend!

**Test your backend:**

Open a new browser tab and visit:
```
https://your-backend-url.up.railway.app/health
```

You should see:
```json
{
  "status": "OK",
  "database": "Connected",
  "timestamp": "2024-01-22T..."
}
```

✅ **Your backend is live!**

---

## 🎨 Deploy Frontend

Now let's get your frontend online!

### Option 1: Netlify (Recommended - Easiest)

**Step 1: Update API URL (1 minute)**

Edit `frontend/js/api.js` (line ~8):

```javascript
// Change from:
const API_BASE_URL = window.location.hostname === 'localhost' 
  ? 'http://localhost:3000/api' 
  : `${window.location.origin}/api`;

// To:
const API_BASE_URL = 'https://your-railway-backend-url.up.railway.app/api';
// Use YOUR actual Railway URL from Step 7
```

**Step 2: Deploy to Netlify (2 minutes)**

1. Go to [netlify.com](https://www.netlify.com)
2. Click **"Sign up"** (use GitHub)
3. After login, go to **"Sites"**
4. Drag and drop your **`frontend`** folder onto the page
5. Netlify uploads and deploys automatically!
6. You'll get a URL like: `https://pharmflow-xxxx.netlify.app`

**Step 3: Update CORS on Railway (1 minute)**

Now that you have your frontend URL, add it to Railway:

1. Go back to Railway dashboard
2. Click on your **backend service**
3. Go to **"Variables"** tab
4. Find `ALLOWED_ORIGINS` or add it
5. Set value to your Netlify URL:
   ```
   https://pharmflow-xxxx.netlify.app
   ```
6. Add multiple domains if needed (comma-separated):
   ```
   https://pharmflow-xxxx.netlify.app,https://yourdomain.com
   ```
7. Railway will automatically redeploy

✅ **Frontend is live!**

### Option 2: Deploy Frontend to Railway Too

If you prefer everything in one place:

1. In Railway project, click **"+ New"**
2. Select **"Empty Service"**
3. Click **"Deploy from GitHub repo"**
4. Select your `pharmflow` repository again
5. Configure this service:
   - **Service Name:** `pharmflow-frontend`
   - **Root Directory:** `frontend`
   - **Build Command:** (leave empty)
   - **Start Command:** `npx serve -s . -p $PORT`

6. Add dependency to package.json in frontend:
   ```json
   {
     "dependencies": {
       "serve": "^14.2.0"
     }
   }
   ```

7. Deploy will start automatically

---

## ✅ Final Configuration

### Update CORS with Both URLs

```env
ALLOWED_ORIGINS=https://pharmflow-frontend.up.railway.app,https://pharmflow-xxxx.netlify.app,https://yourdomain.com
```

### Test Everything!

1. **Visit Frontend URL**
   ```
   https://pharmflow-xxxx.netlify.app
   ```

2. **Click Login**

3. **Use Demo Credentials:**
   ```
   Email: pharmacist@demo.com
   Password: demo123
   ```

4. **Success!** 🎉 You should be able to:
   - ✅ Login successfully
   - ✅ See the dashboard
   - ✅ View demo patients
   - ✅ All features working

---

## 🎯 Your Live URLs

After deployment, you'll have:

```
✅ Backend API:
   https://pharmflow-production-xxxx.up.railway.app

✅ Backend Health Check:
   https://pharmflow-production-xxxx.up.railway.app/health

✅ Frontend (Netlify):
   https://pharmflow-xxxx.netlify.app

✅ Login Page:
   https://pharmflow-xxxx.netlify.app/login.html
```

**Share these URLs with anyone!** 🚀

---

## 🔧 Railway Project Structure

Your Railway project now has:

```
Railway Project: PharmFlow
│
├── 🔷 Backend Service (pharmflow)
│   ├── Source: GitHub/pharmflow/backend
│   ├── Port: 3000 (auto)
│   ├── Domain: pharmflow-production-xxxx.up.railway.app
│   └── Environment:
│       ├── DATABASE_URL (auto-set)
│       ├── NODE_ENV=production
│       ├── JWT_SECRET=<generated>
│       ├── BCRYPT_ROUNDS=12
│       ├── LOG_LEVEL=info
│       └── ALLOWED_ORIGINS=<frontend-url>
│
└── 🗄️ PostgreSQL Database
    ├── Auto-connected to backend
    ├── DATABASE_URL provided
    └── Tables: users, patients, assessments, audit_logs
```

---

## 💰 Railway Costs

### Free Trial
- $5 free credit (one-time)
- Good for ~1 month testing

### Hobby Plan (Recommended)
- **$5/month** flat fee
- Includes:
  - Backend service
  - PostgreSQL database
  - Custom domains
  - HTTPS
  - 8GB RAM shared
  - 500 GB egress

### Pro Plan
- **$20/month**
- More resources
- Priority support

**Your PharmFlow will cost: $5/month** 💵

---

## 🛠️ Useful Railway Commands

### View Logs
```bash
# In Railway dashboard:
Click service → "Deployments" → Click latest → View logs

# Or use CLI:
railway logs
```

### Update Environment Variables
```bash
# In dashboard:
Service → Variables → Edit

# Or CLI:
railway variables set KEY=value
```

### Redeploy
```bash
# Automatic on git push
git push origin main

# Or manual:
# Railway dashboard → Service → Deployments → Redeploy
```

### Access Database
```bash
# Install Railway CLI
npm install -g @railway/cli

# Connect to PostgreSQL
railway connect postgres

# Inside psql:
\dt              # List tables
SELECT * FROM users LIMIT 5;
\q               # Quit
```

### Run Commands on Server
```bash
railway run npm run migrate
railway run npm run seed
railway run node --version
```

---

## 🔍 Troubleshooting

### Backend Not Starting

**Check deployment logs:**
1. Click service → "Deployments"
2. Click latest deployment
3. View logs for errors

**Common issues:**
- ❌ Missing dependencies → Run `npm install`
- ❌ Wrong start command → Should be `node server.js`
- ❌ Wrong root directory → Should be `backend`

**Solution:**
```bash
# Verify in Settings:
Root Directory: backend
Start Command: node server.js
Build Command: npm install
```

### Database Connection Failed

**Symptoms:** 503 errors, database errors in logs

**Check:**
1. PostgreSQL service is running (green in Railway)
2. DATABASE_URL is automatically set
3. Backend can reach database

**Solution:**
```bash
# Railway automatically connects them
# Just verify both services are running
```

### CORS Errors

**Symptoms:** Login fails, "CORS policy" in browser console

**Solution:**
1. Add your frontend URL to ALLOWED_ORIGINS
2. Include protocol (https://)
3. No trailing slash
4. Comma-separate multiple domains

```env
ALLOWED_ORIGINS=https://pharmflow.netlify.app,https://yourdomain.com
```

### Migrations Not Running

**Symptoms:** Tables don't exist, query errors

**Solution:**
```bash
# Run manually in Railway shell:
railway run npm run migrate
railway run npm run seed

# Or use CLI locally:
npm install -g @railway/cli
railway login
railway link
railway run npm run migrate
```

### Frontend Can't Reach Backend

**Check:**
1. Backend URL is correct in `frontend/js/api.js`
2. Backend is deployed and running
3. Health endpoint works: `/health`
4. CORS is configured

**Test backend:**
```bash
curl https://your-backend.railway.app/health
```

---

## 📊 Monitoring Your App

### Railway Dashboard

1. **Metrics Tab:**
   - CPU usage
   - Memory usage
   - Request count
   - Network traffic

2. **Deployments Tab:**
   - Deployment history
   - Build logs
   - Deployment duration

3. **Logs Tab:**
   - Real-time application logs
   - Filter by service
   - Search functionality

### Health Check

Set up automated monitoring:
1. Use UptimeRobot (free)
2. Monitor: `https://your-backend.railway.app/health`
3. Get alerts if down

---

## 🔄 Making Updates

### Update Backend Code

```bash
# 1. Make changes locally
# Edit files in backend/

# 2. Commit and push
git add .
git commit -m "Updated feature X"
git push origin main

# 3. Railway auto-deploys!
# Watch in Railway dashboard → Deployments
```

### Update Frontend

**If using Netlify:**
```bash
# 1. Make changes in frontend/
# 2. Drag updated frontend folder to Netlify
# Or connect Netlify to GitHub for auto-deploy
```

**If using Railway for frontend:**
```bash
# Just push to GitHub, auto-deploys
git push origin main
```

### Run New Migrations

```bash
# 1. Add migration file to backend/db/migrations/
# 2. Push to GitHub
# 3. Run on Railway:
railway run npm run migrate
```

---

## 🎉 Success Checklist

- [x] ✅ Code pushed to GitHub
- [x] ✅ Railway account created
- [x] ✅ Backend service deployed
- [x] ✅ PostgreSQL database created
- [x] ✅ Environment variables configured
- [x] ✅ Migrations completed
- [x] ✅ Demo data seeded
- [x] ✅ Frontend deployed (Netlify)
- [x] ✅ CORS configured
- [x] ✅ Can login with demo credentials
- [x] ✅ All features working

**Your PharmFlow platform is LIVE!** 🚀

---

## 📞 Need Help?

- **Railway Docs:** https://docs.railway.app
- **Railway Discord:** https://discord.gg/railway
- **Railway Support:** help@railway.app
- **This Project:** See README.md files

---

## 🎯 Quick Reference

### Demo Credentials
```
Email: pharmacist@demo.com
Password: demo123
```

### Your URLs
```
Backend: https://[your-app].up.railway.app
Health: https://[your-app].up.railway.app/health
Frontend: https://[your-app].netlify.app
```

### Important Commands
```bash
railway login
railway link
railway logs
railway run npm run migrate
railway variables set KEY=value
```

---

## 🏆 You Did It!

**PharmFlow is now live on Railway!**

✅ Multi-user backend running
✅ PostgreSQL database active
✅ Frontend deployed
✅ Demo data ready
✅ HTTPS enabled
✅ Auto-deploy on updates

**Share your live URL and start using PharmFlow!** 🎉

---

**Total Time:** ~10 minutes
**Total Cost:** $5/month
**Difficulty:** ⭐ Easy

Congratulations! 🎊
