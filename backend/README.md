# PharmFlow - Clinical Assessment Platform with Backend

Complete multi-user clinical decision support platform with PostgreSQL database backend.

## 🎉 Project Complete!

PharmFlow now features a complete backend server with PostgreSQL database enabling:
- ✅ Multi-user authentication and access control
- ✅ Shared patient database across devices and users
- ✅ Real-time data synchronization
- ✅ Secure JWT authentication
- ✅ RESTful API for all operations
- ✅ Role-based permissions (pharmacist, admin, student)
- ✅ Audit logging for compliance
- ✅ Docker deployment support

---

## 📁 Project Structure

```
PharmFlow/
├── backend/                      # Node.js + Express backend
│   ├── server.js                # Main server file
│   ├── package.json             # Dependencies
│   ├── .env.example             # Environment variables template
│   ├── Dockerfile               # Docker build file
│   ├── docker-compose.yml       # Docker compose configuration
│   ├── config/
│   │   ├── database.js          # PostgreSQL connection
│   │   └── auth.js              # JWT configuration
│   ├── middleware/
│   │   ├── auth.js              # Authentication middleware
│   │   ├── validation.js        # Input validation
│   │   ├── errorHandler.js      # Error handling
│   │   └── rateLimiter.js       # Rate limiting
│   ├── routes/
│   │   ├── auth.js              # Authentication routes
│   │   ├── patients.js          # Patient routes
│   │   ├── assessments.js       # Assessment routes
│   │   └── dashboard.js         # Dashboard routes
│   ├── controllers/
│   │   ├── authController.js    # Auth logic
│   │   ├── patientController.js # Patient CRUD
│   │   ├── assessmentController.js
│   │   └── dashboardController.js
│   ├── db/
│   │   ├── migrations/
│   │   │   ├── 001_initial_schema.sql
│   │   │   └── run-migrations.js
│   │   └── seeds/
│   │       └── seed.js          # Sample data
│   └── utils/
│       ├── logger.js            # Winston logger
│       └── helpers.js           # Utility functions
│
└── frontend/                    # Static web frontend
    ├── index.html              # Main dashboard
    ├── login.html              # Login page
    ├── register.html           # Registration page
    ├── css/
    │   └── style.css           # Styles
    └── js/
        ├── api.js              # API client
        ├── auth.js             # Authentication module
        ├── patient-database.js # Patient management (API-integrated)
        ├── patient-ui.js       # Patient UI components
        ├── clinical-pathways.js # Assessment logic
        └── app.js              # Main application
```

---

## 🚀 Quick Start

### Option 1: Docker (Recommended - Fastest)

```bash
# 1. Navigate to backend directory
cd backend

# 2. Copy environment file
cp .env.example .env

# 3. Edit .env and set secure passwords
nano .env

# 4. Start all services
docker-compose up -d

# 5. Run database migrations
docker-compose exec backend npm run migrate

# 6. Seed sample data (optional)
docker-compose exec backend npm run seed

# 7. Access the application
# Frontend: http://localhost:8080
# Backend API: http://localhost:3000
# pgAdmin: http://localhost:5050
```

### Option 2: Manual Installation

#### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- npm 9+

#### Backend Setup

```bash
# 1. Install PostgreSQL (if not already installed)
# macOS: brew install postgresql@14
# Ubuntu: sudo apt install postgresql-14
# Windows: Download from postgresql.org

# 2. Create database
createdb pharmflow
createuser pharmflow_user -P
# Enter password when prompted

# 3. Navigate to backend
cd backend

# 4. Install dependencies
npm install

# 5. Configure environment
cp .env.example .env
nano .env  # Edit with your database credentials

# 6. Run migrations
npm run migrate

# 7. Seed demo data (optional)
npm run seed

# 8. Start backend server
npm start
# Or for development: npm run dev
```

#### Frontend Setup

```bash
# Serve frontend using any static server
# Option 1: Python
cd frontend
python3 -m http.server 8080

# Option 2: Node.js http-server
npm install -g http-server
cd frontend
http-server -p 8080

# Option 3: Use backend to serve frontend
# Set SERVE_FRONTEND=true in backend/.env
```

---

## 🔐 Demo Credentials

After running the seed script, use these credentials to login:

| Role | Email | Password |
|------|-------|----------|
| Pharmacist | `pharmacist@demo.com` | `demo123` |
| Admin | `admin@demo.com` | `demo123` |
| Student | `student@demo.com` | `demo123` |

---

## 🌐 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login and get JWT token
- `GET /api/auth/me` - Get current user info
- `PUT /api/auth/profile` - Update profile
- `POST /api/auth/change-password` - Change password
- `POST /api/auth/logout` - Logout

### Patients
- `GET /api/patients` - List patients (with pagination & search)
- `GET /api/patients/:id` - Get patient with assessments
- `POST /api/patients` - Create patient
- `PUT /api/patients/:id` - Update patient
- `DELETE /api/patients/:id` - Delete patient
- `GET /api/patients/search?q=query` - Search patients

### Assessments
- `GET /api/assessments` - List assessments
- `GET /api/assessments/:id` - Get assessment
- `POST /api/assessments` - Create assessment
- `PUT /api/assessments/:id` - Update assessment
- `DELETE /api/assessments/:id` - Delete assessment
- `GET /api/assessments/followups` - Get follow-ups required

### Dashboard
- `GET /api/dashboard/stats` - Dashboard statistics
- `GET /api/dashboard/recent-patients` - Recent patients
- `GET /api/dashboard/followups-required` - Patients needing follow-up

---

## 🔧 Configuration

### Environment Variables

Copy `backend/.env.example` to `backend/.env` and configure:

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

# Security (IMPORTANT: Change these!)
JWT_SECRET=your_super_secret_jwt_key_change_this_to_random_string
JWT_EXPIRES_IN=24h
BCRYPT_ROUNDS=12

# CORS (Add your frontend URL)
ALLOWED_ORIGINS=http://localhost:8080,https://yourdomain.com
```

---

## 🗄️ Database Schema

### Users Table
- Authentication and user management
- Supports roles: pharmacist, admin, student
- Password hashing with bcrypt

### Patients Table
- Patient demographics
- Medical history (allergies, conditions, medications)
- Created by tracking
- Full-text search support

### Assessments Table
- Clinical assessment data
- JSONB responses for flexibility
- Red flags and recommendations arrays
- Follow-up tracking

### Audit Logs Table
- Complete audit trail
- Action logging for compliance
- IP address and user agent tracking

---

## 📊 Features

### Backend Features
✅ **Authentication & Authorization**
- JWT-based authentication
- Role-based access control
- Secure password hashing (bcrypt)
- Session management

✅ **Patient Management**
- Full CRUD operations
- Search and filtering
- Pagination support
- Audit trail

✅ **Assessment Management**
- Dynamic assessment storage
- JSONB for flexible responses
- Red flag tracking
- Follow-up management

✅ **Security**
- Helmet.js for HTTP headers
- CORS protection
- Rate limiting
- Input validation
- SQL injection prevention

✅ **Monitoring & Logging**
- Winston logger
- Audit trail
- Health check endpoint
- Error tracking

### Frontend Features
✅ **Authentication UI**
- Login/Registration pages
- JWT token management
- Auto-redirect on auth failure

✅ **Patient Database**
- Create, view, edit, delete patients
- Real-time search
- Assessment history
- Follow-up tracking

✅ **Clinical Assessments**
- 5 clinical pathways
- Dynamic question flow
- Automatic red flag detection
- Professional documentation

✅ **Dashboard**
- Statistics overview
- Recent patients
- Follow-ups required
- Quick actions

---

## 🐳 Docker Deployment

### Production Deployment

```bash
# 1. Configure environment
cp backend/.env.example backend/.env
# Edit .env with production values

# 2. Start services
cd backend
docker-compose up -d

# 3. Run migrations
docker-compose exec backend npm run migrate

# 4. Check logs
docker-compose logs -f

# 5. Stop services
docker-compose down
```

### Services Included
- **PostgreSQL** - Database (port 5432)
- **Backend API** - Express server (port 3000)
- **pgAdmin** - Database management (port 5050, dev profile)

---

## 🔒 Security Best Practices

### Required for Production

1. **Change all default secrets** in `.env`:
   - `JWT_SECRET` - Use long random string (32+ chars)
   - `DB_PASSWORD` - Strong database password
   - `SESSION_SECRET` - Random session secret

2. **Enable HTTPS**:
   - Use reverse proxy (nginx, Apache)
   - SSL certificate (Let's Encrypt)
   - Update `ALLOWED_ORIGINS`

3. **Database Security**:
   - Use strong passwords
   - Limit database access
   - Enable SSL connections
   - Regular backups

4. **Rate Limiting**:
   - Configure in `.env`
   - Adjust based on traffic
   - Monitor for abuse

5. **Logging & Monitoring**:
   - Check logs regularly
   - Set up alerts
   - Monitor disk space
   - Review audit logs

---

## 🧪 Testing

```bash
# Run tests (when implemented)
cd backend
npm test

# Check API health
curl http://localhost:3000/health

# Test authentication
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"pharmacist@demo.com","password":"demo123"}'
```

---

## 📝 Development

### Run in Development Mode

```bash
# Backend (with auto-reload)
cd backend
npm run dev

# Frontend (serve static files)
cd frontend
python3 -m http.server 8080
```

### Database Management

```bash
# Access PostgreSQL
psql -U pharmflow_user -d pharmflow

# Backup database
pg_dump pharmflow > backup.sql

# Restore database
psql pharmflow < backup.sql

# Reset database
npm run migrate
npm run seed
```

---

## 🚨 Troubleshooting

### Backend won't start
```bash
# Check database connection
psql -U pharmflow_user -d pharmflow

# Check if port is in use
lsof -i :3000

# Check logs
tail -f backend/logs/combined.log
```

### Authentication errors
```bash
# Verify JWT_SECRET is set
cat backend/.env | grep JWT_SECRET

# Check user exists
psql -U pharmflow_user -d pharmflow -c "SELECT email FROM users;"
```

### Database connection fails
```bash
# Check PostgreSQL is running
pg_isready

# Check credentials in .env
cat backend/.env | grep DB_

# Test connection
psql -U pharmflow_user -d pharmflow -c "SELECT 1;"
```

---

## 📦 Deployment Options

### Option 1: Heroku
```bash
heroku create pharmflow-api
heroku addons:create heroku-postgresql:hobby-dev
git push heroku main
heroku run npm run migrate
```

### Option 2: DigitalOcean App Platform
- Connect GitHub repository
- Configure environment variables
- Add PostgreSQL database
- Deploy automatically

### Option 3: AWS EC2
- Launch Ubuntu instance
- Install Node.js and PostgreSQL
- Clone repository
- Configure and start services
- Use PM2 for process management

### Option 4: VPS (Manual)
```bash
# Install dependencies
sudo apt update
sudo apt install nodejs npm postgresql nginx

# Clone and setup
git clone <repository>
cd backend
npm install
npm run migrate

# Use PM2 for production
npm install -g pm2
pm2 start server.js --name pharmflow-api
pm2 startup
pm2 save
```

---

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

---

## 📄 License

MIT License - See LICENSE file for details

---

## 🎯 Next Steps

### Recommended Enhancements
- [ ] Email notifications for follow-ups
- [ ] PDF report generation
- [ ] Advanced analytics dashboard
- [ ] Multi-pharmacy support
- [ ] Inventory management integration
- [ ] Prescription integration
- [ ] Mobile app (React Native)
- [ ] Real-time notifications (WebSocket)
- [ ] Advanced search filters
- [ ] Data export/import features

---

## 📞 Support

For issues or questions:
1. Check troubleshooting section
2. Review API documentation
3. Check application logs
4. Create GitHub issue

---

## ⚡ Quick Reference

```bash
# Start backend (Docker)
docker-compose up -d

# Start backend (Manual)
cd backend && npm start

# View logs
tail -f backend/logs/combined.log

# Database migrations
npm run migrate

# Seed demo data
npm run seed

# Health check
curl http://localhost:3000/health
```

---

**PharmFlow v2.0** - Now with full backend support! 🎉
