# 🚀 PharmFlow Backend - Quick Start Guide

Get your PharmFlow backend running in under 5 minutes!

---

## ⚡ Super Quick Start (Docker)

**Prerequisites:** Docker and Docker Compose installed

```bash
# 1. Navigate to backend directory
cd backend

# 2. Copy and configure environment file
cp .env.example .env

# 3. Edit .env - IMPORTANT: Change JWT_SECRET and passwords!
nano .env
# Or use your preferred editor

# 4. Start all services (PostgreSQL + Backend)
docker-compose up -d

# 5. Run database migrations
docker-compose exec backend npm run migrate

# 6. Load demo data (optional but recommended)
docker-compose exec backend npm run seed

# 7. Check if everything is running
curl http://localhost:3000/health
```

**✅ Done!** Your backend is now running:
- API Server: `http://localhost:3000/api`
- Health Check: `http://localhost:3000/health`
- Database: `localhost:5432`

---

## 🔑 Demo Login

After seeding, use these credentials:

```
Email: pharmacist@demo.com
Password: demo123
```

Test the login:
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"pharmacist@demo.com","password":"demo123"}'
```

---

## 🌐 Frontend Setup

### Option 1: Python HTTP Server
```bash
cd frontend
python3 -m http.server 8080
```

### Option 2: Node.js http-server
```bash
npm install -g http-server
cd frontend
http-server -p 8080
```

### Option 3: Backend Serves Frontend
```bash
# In backend/.env, add:
SERVE_FRONTEND=true

# Restart backend
docker-compose restart backend
```

**Access:** http://localhost:8080 (or :3000 if using option 3)

---

## 📋 Essential Commands

### Docker Management
```bash
# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Restart services
docker-compose restart

# Rebuild after code changes
docker-compose up -d --build

# Remove volumes (CAUTION: deletes data)
docker-compose down -v
```

### Database Management
```bash
# Run migrations
docker-compose exec backend npm run migrate

# Seed demo data
docker-compose exec backend npm run seed

# Access PostgreSQL
docker-compose exec postgres psql -U pharmflow_user -d pharmflow

# Backup database
docker-compose exec postgres pg_dump -U pharmflow_user pharmflow > backup.sql
```

### Backend Management
```bash
# View backend logs
docker-compose logs -f backend

# Restart backend only
docker-compose restart backend

# Access backend container
docker-compose exec backend sh

# Install new npm package
docker-compose exec backend npm install package-name
```

---

## 🧪 Testing the API

### Health Check
```bash
curl http://localhost:3000/health
```

### Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"pharmacist@demo.com","password":"demo123"}'
```

### Get Patients (requires token)
```bash
# Save token from login response, then:
curl http://localhost:3000/api/patients \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### API Root
```bash
curl http://localhost:3000/api
```

---

## 🔧 Manual Installation (No Docker)

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- npm 9+

### Steps
```bash
# 1. Install PostgreSQL
# macOS: brew install postgresql@14
# Ubuntu: sudo apt install postgresql-14
# Windows: Download from postgresql.org

# 2. Create database and user
createdb pharmflow
createuser pharmflow_user -P
# Enter password when prompted

# 3. Install backend dependencies
cd backend
npm install

# 4. Configure environment
cp .env.example .env
nano .env
# Edit DB_* variables with your credentials

# 5. Run migrations
npm run migrate

# 6. Seed demo data
npm run seed

# 7. Start server
npm start
# Or for development: npm run dev
```

---

## 🛠️ Configuration

### Required Environment Variables

Edit `backend/.env`:

```env
# ⚠️ MUST CHANGE THESE FOR PRODUCTION!
JWT_SECRET=your_long_random_secret_here_at_least_32_characters
DB_PASSWORD=your_secure_database_password

# Database
DB_HOST=localhost          # Use 'postgres' for Docker
DB_PORT=5432
DB_NAME=pharmflow
DB_USER=pharmflow_user

# Server
PORT=3000
NODE_ENV=development       # Use 'production' for prod

# CORS (add your frontend URL)
ALLOWED_ORIGINS=http://localhost:8080
```

---

## 📊 Verify Installation

### 1. Check Services
```bash
# Docker
docker-compose ps

# Should show:
# pharmflow-db      running
# pharmflow-backend running
```

### 2. Check Health
```bash
curl http://localhost:3000/health

# Should return:
# {"status":"OK","database":"Connected"}
```

### 3. Check Database
```bash
docker-compose exec postgres psql -U pharmflow_user -d pharmflow -c "\dt"

# Should show 4 tables:
# users, patients, assessments, audit_logs
```

### 4. Check Demo Data
```bash
docker-compose exec postgres psql -U pharmflow_user -d pharmflow \
  -c "SELECT email FROM users;"

# Should show:
# pharmacist@demo.com
# admin@demo.com
# student@demo.com
```

---

## 🚨 Troubleshooting

### "Port already in use"
```bash
# Find what's using the port
lsof -i :3000
# Or
netstat -an | grep 3000

# Change PORT in .env or stop the other service
```

### "Database connection failed"
```bash
# Check if PostgreSQL is running
docker-compose ps postgres

# Check database logs
docker-compose logs postgres

# Verify credentials in .env
cat backend/.env | grep DB_
```

### "Migrations failed"
```bash
# Check if database exists
docker-compose exec postgres psql -U pharmflow_user -l

# If not, create it
docker-compose exec postgres createdb -U pharmflow_user pharmflow

# Run migrations again
docker-compose exec backend npm run migrate
```

### "Cannot connect to backend from frontend"
```bash
# Check CORS settings in backend/.env
# ALLOWED_ORIGINS should include your frontend URL

# Check API_BASE_URL in frontend/js/api.js
# Should match your backend URL
```

---

## 📝 Common Tasks

### Add New User (via API)
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "newuser@example.com",
    "password": "SecurePass123",
    "firstName": "John",
    "lastName": "Doe",
    "role": "pharmacist",
    "pharmacyName": "City Pharmacy"
  }'
```

### Reset Database
```bash
# WARNING: This deletes all data!
docker-compose down -v
docker-compose up -d
docker-compose exec backend npm run migrate
docker-compose exec backend npm run seed
```

### View All Patients
```bash
# Login first to get token
TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"pharmacist@demo.com","password":"demo123"}' \
  | jq -r '.token')

# Get patients
curl http://localhost:3000/api/patients \
  -H "Authorization: Bearer $TOKEN"
```

### Change User Password
```bash
curl -X POST http://localhost:3000/api/auth/change-password \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "currentPassword": "demo123",
    "newPassword": "NewSecurePassword123"
  }'
```

---

## 🎓 Next Steps

1. ✅ **Login to frontend** at http://localhost:8080/login.html
2. ✅ **Explore demo data** - 5 patients, 2 assessments
3. ✅ **Create a patient** using the UI
4. ✅ **Conduct an assessment** using clinical pathways
5. ✅ **Check dashboard** for statistics
6. ✅ **Review API documentation** in README.md
7. ✅ **Customize for your needs** - add more users, configure settings

---

## 📞 Need Help?

1. **Check logs:** `docker-compose logs -f`
2. **Health check:** `curl http://localhost:3000/health`
3. **Review README.md** for detailed documentation
4. **Check troubleshooting section** above
5. **Verify environment variables** in `.env`

---

## 🎉 Success!

Your PharmFlow backend is now running with:
- ✅ Multi-user authentication
- ✅ PostgreSQL database
- ✅ RESTful API (23 endpoints)
- ✅ Audit logging
- ✅ Demo data
- ✅ Docker deployment

**Ready to use!** 🚀
