# ☁️ Heroku Deployment Guide

## Complete PharmFlow Deployment to Heroku

### Why Heroku:
- ✅ Most popular PaaS
- ✅ Easy PostgreSQL add-on
- ✅ Simple Git-based deployment
- ✅ Excellent documentation
- ✅ Great for production

---

## Step 1: Prerequisites

### 1.1 Install Heroku CLI

**macOS:**
```bash
brew tap heroku/brew && brew install heroku
```

**Ubuntu/Debian:**
```bash
curl https://cli-assets.heroku.com/install.sh | sh
```

**Windows:**
Download from [heroku.com/downloads](https://devcenter.heroku.com/articles/heroku-cli#download-and-install)

### 1.2 Login to Heroku

```bash
heroku login
# Press any key to open browser and login
```

---

## Step 2: Prepare Your Project

### 2.1 Create Heroku-Specific Files

Create `backend/Procfile`:
```
web: node server.js
release: npm run migrate
```

Create `backend/package.json` scripts (add if not present):
```json
{
  "scripts": {
    "start": "node server.js",
    "migrate": "node db/migrations/run-migrations.js",
    "seed": "node db/seeds/seed.js"
  }
}
```

### 2.2 Update Database Configuration

Update `backend/config/database.js` to support Heroku DATABASE_URL:

```javascript
const { Pool } = require('pg');
require('dotenv').config();

// Heroku provides DATABASE_URL in format:
// postgres://user:password@host:port/database

let pool;

if (process.env.DATABASE_URL) {
  // Heroku PostgreSQL
  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
      rejectUnauthorized: false
    }
  });
} else {
  // Local development
  pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'pharmflow',
    user: process.env.DB_USER || 'pharmflow_user',
    password: process.env.DB_PASSWORD,
  });
}

module.exports = { pool };
```

---

## Step 3: Create Heroku App

### 3.1 Initialize Git Repository

```bash
cd PharmFlow
git init
git add .
git commit -m "Initial commit - PharmFlow backend"
```

### 3.2 Create Heroku App

```bash
# Create app (Heroku will generate a name)
heroku create

# Or create with custom name
heroku create pharmflow-api

# This creates a remote named 'heroku'
```

### 3.3 Add PostgreSQL Database

```bash
# Add free PostgreSQL database
heroku addons:create heroku-postgresql:mini

# Or hobby-dev (free tier, limited)
# heroku addons:create heroku-postgresql:hobby-dev

# Heroku automatically sets DATABASE_URL environment variable
```

---

## Step 4: Configure Environment Variables

```bash
# Set environment variables
heroku config:set NODE_ENV=production
heroku config:set JWT_SECRET=$(openssl rand -hex 32)
heroku config:set BCRYPT_ROUNDS=12
heroku config:set LOG_LEVEL=info

# CORS - update after frontend deployment
heroku config:set ALLOWED_ORIGINS=https://pharmflow.netlify.app

# Port is automatically set by Heroku
```

---

## Step 5: Deploy Backend

### 5.1 Deploy to Heroku

```bash
# Deploy from backend directory
cd backend
git subtree push --prefix backend heroku main

# Or if you're already in backend:
git push heroku main
```

### 5.2 Run Database Migrations

Migrations run automatically via `Procfile` release command, but you can also run manually:

```bash
# Run migrations
heroku run npm run migrate

# Load demo data
heroku run npm run seed
```

### 5.3 Check Deployment

```bash
# Open app in browser
heroku open

# View logs
heroku logs --tail

# Check health
curl https://your-app.herokuapp.com/health
```

---

## Step 6: Deploy Frontend

### Option A: Netlify (Recommended)

1. Go to [netlify.com](https://www.netlify.com)
2. Drag and drop `frontend` folder
3. Update `frontend/js/api.js`:

```javascript
const API_BASE_URL = 'https://your-app.herokuapp.com/api';
```

4. Redeploy frontend

### Option B: Heroku Static Site

```bash
# Create separate app for frontend
heroku create pharmflow-frontend

# Add static buildpack
heroku buildpacks:add heroku-community/static -a pharmflow-frontend

# Create static.json in frontend directory
echo '{"root": ".", "routes": {"/**": "index.html"}}' > frontend/static.json

# Deploy
git subtree push --prefix frontend heroku main
```

---

## Step 7: Update CORS

```bash
# Update CORS to include your frontend URL
heroku config:set ALLOWED_ORIGINS=https://pharmflow-frontend.herokuapp.com,https://pharmflow.netlify.app

# Restart app
heroku restart
```

---

## Step 8: Add Custom Domain (Optional)

### For Backend API:

```bash
# Add domain
heroku domains:add api.yourdomain.com

# Heroku will provide DNS target
# Add CNAME record in your DNS:
# api.yourdomain.com → your-target.herokudns.com
```

### For Frontend:

```bash
# Add domain to frontend app
heroku domains:add app.yourdomain.com -a pharmflow-frontend

# Add CNAME in DNS
```

---

## Heroku Project Structure

```
Heroku Dashboard
├── Backend App
│   ├── Name: pharmflow-api
│   ├── URL: pharmflow-api.herokuapp.com
│   ├── Dynos: web (1)
│   ├── Add-ons: Heroku Postgres
│   └── Config Vars: (environment variables)
│
└── Frontend App (optional)
    ├── Name: pharmflow-frontend
    ├── URL: pharmflow-frontend.herokuapp.com
    ├── Buildpack: static
    └── Serve: index.html
```

---

## Monitoring & Scaling

### View Application Info:

```bash
# View app info
heroku info

# View dynos
heroku ps

# View database info
heroku pg:info

# View config
heroku config
```

### Scale Dynos:

```bash
# Scale up (add more dynos)
heroku ps:scale web=2

# Scale down
heroku ps:scale web=1
```

### View Logs:

```bash
# Tail logs
heroku logs --tail

# View specific number of lines
heroku logs -n 500

# Filter by dyno
heroku logs --dyno web.1
```

---

## Database Management

### Access Database:

```bash
# Open database shell
heroku pg:psql

# Inside psql:
\dt              # List tables
\d users         # Describe users table
SELECT * FROM users LIMIT 5;
\q               # Quit
```

### Backup Database:

```bash
# Create backup
heroku pg:backups:capture

# Download backup
heroku pg:backups:download

# Restore from backup
heroku pg:backups:restore b001
```

### Database Statistics:

```bash
# View database stats
heroku pg:diagnose

# View connection info
heroku pg:credentials:url
```

---

## Cost Estimate

### Heroku Pricing (as of 2024):

**Eco Plan** ($5/month):
- 1000 dyno hours/month shared across apps
- Sleeps after 30 min inactivity
- Good for development

**Basic Plan** ($7/dyno/month):
- Never sleeps
- Better for production

**PostgreSQL:**
- **Mini:** $5/month (10GB, 20 connections)
- **Basic:** $9/month (10GB, 20 connections, backups)
- **Standard:** $50/month (64GB, 120 connections)

**Typical Setup:**
- Backend (Basic): $7/month
- Database (Mini): $5/month
- **Total:** ~$12/month

---

## Important Heroku Commands

```bash
# View all apps
heroku apps

# Switch between apps
heroku git:remote -a pharmflow-api

# View environment variables
heroku config

# Set environment variable
heroku config:set KEY=value

# Unset environment variable
heroku config:unset KEY

# Restart app
heroku restart

# Run command on dyno
heroku run bash

# View app logs
heroku logs --tail

# Open app in browser
heroku open

# View dyno status
heroku ps

# Scale dynos
heroku ps:scale web=2

# Access database
heroku pg:psql

# View addons
heroku addons

# View releases
heroku releases

# Rollback to previous release
heroku rollback
```

---

## Automated Deployment with GitHub

### Enable GitHub Integration:

1. Go to Heroku Dashboard
2. Open your app
3. Go to **Deploy** tab
4. Connect to GitHub
5. Select repository
6. Enable **Automatic Deploys** from `main` branch

Now every push to `main` automatically deploys!

---

## Troubleshooting

### App Crashed:

```bash
# Check logs
heroku logs --tail

# Check dyno status
heroku ps

# Restart app
heroku restart

# Check recent releases
heroku releases
```

### Database Connection Error:

```bash
# Verify DATABASE_URL is set
heroku config:get DATABASE_URL

# Test connection
heroku pg:psql -c "SELECT 1;"

# Check database status
heroku pg:info
```

### Migration Failed:

```bash
# Run migrations manually
heroku run npm run migrate

# Check database tables
heroku pg:psql -c "\dt"

# View migration errors
heroku logs --tail | grep migration
```

### Out of Memory:

```bash
# Check memory usage
heroku ps

# Upgrade to larger dyno
heroku dyno:type standard-1x
```

---

## Security Best Practices

- [ ] Use environment variables for secrets
- [ ] Enable SSL (automatic on Heroku)
- [ ] Set NODE_ENV=production
- [ ] Use strong JWT_SECRET
- [ ] Configure CORS properly
- [ ] Enable database backups
- [ ] Use managed SSL for custom domains
- [ ] Monitor application logs
- [ ] Set up error tracking (Sentry)

---

## Post-Deployment Checklist

- [ ] Backend deployed successfully
- [ ] PostgreSQL database connected
- [ ] Migrations completed
- [ ] Demo data seeded
- [ ] Environment variables configured
- [ ] Frontend deployed and connected
- [ ] CORS configured correctly
- [ ] Health endpoint returns OK
- [ ] Can login with demo credentials
- [ ] All API endpoints working
- [ ] SSL/HTTPS enabled
- [ ] Custom domain configured (optional)
- [ ] Database backups enabled
- [ ] Monitoring configured

---

## Useful Add-ons

```bash
# Papertrail - Log management
heroku addons:create papertrail:choirboy

# Sentry - Error tracking
heroku addons:create sentry:f1

# New Relic - APM
heroku addons:create newrelic:wayne

# SendGrid - Email
heroku addons:create sendgrid:starter
```

---

## Support Resources

- **Heroku DevCenter:** https://devcenter.heroku.com
- **Heroku Status:** https://status.heroku.com
- **Support Tickets:** https://help.heroku.com
- **Community:** https://help.heroku.com/community

---

## Summary

✅ Backend deployed on Heroku
✅ PostgreSQL database (Heroku Postgres)
✅ Automatic migrations on deploy
✅ Demo data seeded
✅ Frontend deployed separately
✅ HTTPS enabled automatically
✅ Monitoring and logs available

**URLs:**
- Backend: `https://pharmflow-api.herokuapp.com`
- Health: `https://pharmflow-api.herokuapp.com/health`
- Frontend: `https://pharmflow.netlify.app` (or Heroku)

**Demo Login:**
- Email: `pharmacist@demo.com`
- Password: `demo123`

**Your PharmFlow platform is live on Heroku!** 🚀
