# 🔷 Render.com Deployment Guide

## Complete PharmFlow Deployment to Render

### Why Render:
- ✅ Free tier with PostgreSQL
- ✅ Automatic HTTPS
- ✅ GitHub auto-deploy
- ✅ Simple configuration
- ✅ Good for production

---

## Step 1: Prepare Repository

### 1.1 Create GitHub Repository

```bash
cd PharmFlow
git init
git add .
git commit -m "PharmFlow backend integration"
git remote add origin https://github.com/YOUR_USERNAME/pharmflow.git
git push -u origin main
```

### 1.2 Add Render Configuration

Create `backend/render.yaml`:

```yaml
services:
  # Backend API Service
  - type: web
    name: pharmflow-backend
    env: node
    region: oregon
    plan: free
    buildCommand: npm install
    startCommand: node server.js
    healthCheckPath: /health
    envVars:
      - key: NODE_ENV
        value: production
      - key: PORT
        value: 3000
      - key: JWT_SECRET
        generateValue: true
        sync: false
      - key: BCRYPT_ROUNDS
        value: 12
      - key: LOG_LEVEL
        value: info
      - key: DATABASE_URL
        fromDatabase:
          name: pharmflow-db
          property: connectionString
    
databases:
  # PostgreSQL Database
  - name: pharmflow-db
    plan: free
    databaseName: pharmflow
    user: pharmflow_user
```

---

## Step 2: Deploy to Render

### 2.1 Create Account

1. Go to [render.com](https://render.com)
2. Sign up with GitHub
3. Authorize Render to access your repositories

### 2.2 Create New Web Service

1. Click **"New +"** → **"Web Service"**
2. Connect your GitHub repository
3. Select `pharmflow` repository
4. Configure:
   - **Name:** `pharmflow-backend`
   - **Region:** Oregon (or closest to you)
   - **Branch:** `main`
   - **Root Directory:** `backend`
   - **Environment:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
   - **Plan:** Free

### 2.3 Create PostgreSQL Database

1. Click **"New +"** → **"PostgreSQL"**
2. Configure:
   - **Name:** `pharmflow-db`
   - **Database:** `pharmflow`
   - **User:** `pharmflow_user`
   - **Region:** Oregon (same as backend)
   - **Plan:** Free

3. Copy the **Internal Database URL**

### 2.4 Configure Environment Variables

In your backend service, go to **Environment** tab:

```env
# Database
DATABASE_URL=<paste Internal Database URL>

# OR separate values:
DB_HOST=<from database connection string>
DB_PORT=5432
DB_NAME=pharmflow
DB_USER=pharmflow_user
DB_PASSWORD=<from database>

# Server
PORT=3000
NODE_ENV=production

# Security - Click "Generate" for JWT_SECRET
JWT_SECRET=<click Generate button>
BCRYPT_ROUNDS=12

# CORS - Update after frontend deployment
ALLOWED_ORIGINS=https://pharmflow.netlify.app

# Logging
LOG_LEVEL=info
```

Click **"Save Changes"** - this will trigger a redeploy.

---

## Step 3: Run Database Migrations

### Option A: Using Render Shell (Recommended)

1. Go to your backend service
2. Click **"Shell"** tab
3. Run:

```bash
npm run migrate
npm run seed
```

### Option B: Using Local Render CLI

```bash
# Install Render CLI
npm install -g @render/cli

# Login
render login

# Connect to service
render shell pharmflow-backend

# Run migrations
npm run migrate
npm run seed
```

---

## Step 4: Deploy Frontend

### Option A: Static Site on Render

1. Click **"New +"** → **"Static Site"**
2. Select your repository
3. Configure:
   - **Name:** `pharmflow-frontend`
   - **Root Directory:** `frontend`
   - **Build Command:** (leave empty)
   - **Publish Directory:** `.`
   - **Plan:** Free

4. Update `frontend/js/api.js`:

```javascript
const API_BASE_URL = 'https://pharmflow-backend.onrender.com/api';
```

5. Commit and push changes

### Option B: Deploy to Netlify

1. Go to [netlify.com](https://www.netlify.com)
2. Drag `frontend` folder
3. Update `frontend/js/api.js` with Render backend URL
4. Redeploy

---

## Step 5: Update CORS

Update backend environment variable:

```env
ALLOWED_ORIGINS=https://pharmflow-frontend.onrender.com,https://pharmflow.netlify.app
```

Redeploy backend.

---

## Step 6: Configure Custom Domain (Optional)

### For Backend:
1. Go to backend service → **Settings**
2. Click **"Add Custom Domain"**
3. Enter: `api.yourdomain.com`
4. Add CNAME record in your DNS:
   - **Name:** `api`
   - **Value:** `pharmflow-backend.onrender.com`

### For Frontend:
1. Go to frontend service → **Settings**
2. Click **"Add Custom Domain"**
3. Enter: `app.yourdomain.com`
4. Add CNAME record in your DNS

---

## Render Project Structure

```
Render Dashboard
├── Web Services
│   ├── pharmflow-backend
│   │   ├── URL: pharmflow-backend.onrender.com
│   │   ├── Environment: Node
│   │   └── Health Check: /health
│   └── pharmflow-frontend (optional)
│       ├── URL: pharmflow-frontend.onrender.com
│       └── Type: Static Site
│
└── PostgreSQL
    ├── pharmflow-db
    ├── Internal URL: (for backend)
    └── External URL: (for admin access)
```

---

## Monitoring & Logs

### View Logs:
1. Go to service dashboard
2. Click **"Logs"** tab
3. View real-time logs

### Metrics:
1. Click **"Metrics"** tab
2. View:
   - CPU usage
   - Memory usage
   - Request count
   - Response times

---

## Cost Estimate

**Render Free Tier:**
- **Backend:** Free (with limitations)
  - 750 hours/month free
  - Spins down after 15 min inactivity
  - Spins up on request (30s delay)
- **Database:** Free
  - 1GB storage
  - 90 days retention
  - No backups on free tier
- **Frontend Static Site:** Free

**Render Starter Plan:** $7/month
- Always-on backend (no spin down)
- More resources
- Better performance

---

## Important Notes About Free Tier

⚠️ **Free tier limitations:**
1. **Spin down:** Service sleeps after 15 minutes of inactivity
2. **Cold starts:** 30-60 second wake-up time on first request
3. **Database:** Limited to 1GB, no backups
4. **Build minutes:** 500 minutes/month

💡 **For production:** Upgrade to Starter plan ($7/month) for always-on service.

---

## Upgrade to Production

When ready for production:

1. **Upgrade Backend:** Starter plan ($7/month)
2. **Upgrade Database:** Standard ($25/month)
3. **Enable Auto Backups:** Database settings
4. **Add Custom Domain:** Free with paid plans
5. **Enable Health Checks:** Auto-restart on failure

---

## Troubleshooting

### Service Won't Start:
```bash
# Check logs
render logs pharmflow-backend

# Check environment variables
render env pharmflow-backend

# Restart service
render restart pharmflow-backend
```

### Database Connection Failed:
1. Verify DATABASE_URL is correct
2. Check database is running
3. Verify database allows connections from backend

### Migrations Failed:
```bash
# Access shell
render shell pharmflow-backend

# Check database connection
node -e "const db = require('./config/database'); db.query('SELECT 1').then(() => console.log('OK'))"

# Run migration manually
npm run migrate
```

---

## Post-Deployment Checklist

- [ ] Backend deployed and running
- [ ] Database created and connected
- [ ] Migrations completed successfully
- [ ] Demo data seeded
- [ ] Frontend deployed
- [ ] CORS configured
- [ ] Health check passing
- [ ] Can login with demo credentials
- [ ] All API endpoints working

---

## Security Checklist

- [ ] JWT_SECRET generated (not default)
- [ ] DATABASE_URL kept private
- [ ] HTTPS enabled (automatic on Render)
- [ ] ALLOWED_ORIGINS configured
- [ ] NODE_ENV=production
- [ ] Database not publicly accessible

---

## Useful Commands

```bash
# View service info
render services list

# View logs
render logs pharmflow-backend --tail

# Restart service
render restart pharmflow-backend

# Access shell
render shell pharmflow-backend

# Set environment variable
render env set JWT_SECRET=newsecret --service pharmflow-backend
```

---

## Support Resources

- **Render Docs:** https://render.com/docs
- **Render Community:** https://community.render.com
- **Status Page:** https://status.render.com

---

## Summary

✅ Backend deployed on Render
✅ PostgreSQL database created
✅ Migrations & seed data loaded
✅ Frontend deployed (Render or Netlify)
✅ HTTPS enabled automatically
✅ Health checks configured

**URLs:**
- Backend: `https://pharmflow-backend.onrender.com`
- Frontend: `https://pharmflow-frontend.onrender.com` or `https://pharmflow.netlify.app`
- Health: `https://pharmflow-backend.onrender.com/health`

**Demo Login:**
- Email: `pharmacist@demo.com`
- Password: `demo123`

**Your PharmFlow platform is now live!** 🎉
