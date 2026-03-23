# 🏛️ Online Notice Board - Full Stack Project

A complete online notice board system for colleges with role-based access control. **Students** can only view notices, while **staff** can post, edit, and delete notices.

---

## 📋 Features

✅ **Public Notice Viewing**: Display all notices with search and category filtering  
✅ **Role-Based Access Control**: Students (view-only) vs Staff (full CRUD)  
✅ **JWT Authentication**: Secure login/logout with token-based auth  
✅ **SQLite Database**: Local development database (no setup needed)  
✅ **RESTful API**: Express backend with Prisma ORM  
✅ **Responsive Frontend**: Static HTML/CSS/JS served by Express  
✅ **Modal-Based UI**: Add/edit notices in modal without page reload  

---

## 🗂️ Project Structure

```
project/
├── backend/
│   ├── server.js              # Express server & API routes
│   ├── package.json           # Backend dependencies
│   ├── .env                   # Environment config (JWT secret, DB URL)
│   ├── .gitignore
│   └── prisma/
│       ├── schema.prisma      # Database schema (User, Notice models)
│       └── seed.js            # Sample data seeder
│
└── public/
    ├── index.html             # Main notice board page
    ├── admin.html             # Admin-only form (optional)
    ├── script.js              # Frontend logic & API calls
    └── style.css              # Styling
```

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** (v16+) - [Download](https://nodejs.org/)
- **npm** (comes with Node.js)

### Step 1: Install Backend Dependencies

```powershell
cd backend
npm install
```

### Step 2: Set Up Database

```powershell
# Run Prisma migrations to create the database
npx prisma migrate dev --name init

# Seed sample data (staff user, student user, 3 sample notices)
npm run prisma:seed
```

### Step 3: Start the Server

```powershell
npm run dev
```

✅ Server will start on **http://localhost:5000**

---

## 🔑 Demo Credentials

### Staff Login (Full Access)
- **Email**: `staff@college.com`
- **Password**: `staff123`

### Student Login (View Only)
- **Email**: `student@college.com`
- **Password**: `student123`

---

## 📖 How to Use

### For Students
1. Open http://localhost:5000 in your browser
2. Click **"Admin Login"** → Enter student credentials
3. View all notices with search & category filters
4. Notices are read-only (no edit/delete buttons)

### For Staff
1. Open http://localhost:5000
2. Click **"Admin Login"** → Enter staff credentials
3. Click **"+ Add New Notice"** to create a notice
4. All notices show **Edit** and **Delete** buttons
5. Fill title, content, category → Click "Publish"

---

## 🔌 API Endpoints

All endpoints respond with JSON.

### Authentication
```
POST /api/auth/login
Request:  { "email": "staff@college.com", "password": "staff123" }
Response: { "token": "eyJhbGc...", "user": {...} }
```

### Notices (Public - No Auth Required)
```
GET /api/notices
Response: [{ id, title, content, category, author, createdAt, user: {...} }, ...]

GET /api/notices/:id
Response: { id, title, content, category, author, createdAt, user: {...} }
```

### Notices (Staff Only - Requires Token)
```
POST /api/notices
Headers: { "Authorization": "Bearer <token>" }
Request: { "title": "...", "content": "...", "category": "Academic|Events|General" }
Response: { "message": "Notice created", "notice": {...} }

PUT /api/notices/:id
Headers: { "Authorization": "Bearer <token>" }
Request: { "title": "...", "content": "...", "category": "..." }
Response: { "message": "Notice updated", "notice": {...} }

DELETE /api/notices/:id
Headers: { "Authorization": "Bearer <token>" }
Response: { "message": "Notice deleted successfully" }
```

---

## 📝 Sample API Requests (PowerShell)

### Login as Staff
```powershell
$response = Invoke-WebRequest -Uri "http://localhost:5000/api/auth/login" `
  -Method POST `
  -Headers @{"Content-Type"="application/json"} `
  -Body '{"email":"staff@college.com","password":"staff123"}'

$token = ($response.Content | ConvertFrom-Json).token
Write-Host "Token: $token"
```

### Get All Notices
```powershell
Invoke-WebRequest -Uri "http://localhost:5000/api/notices" `
  -Method GET | ConvertFrom-Json | ConvertTo-Json -Depth 5
```

### Create a Notice (Staff Only)
```powershell
$token = "YOUR_JWT_TOKEN_HERE"

$body = @{
    title = "New Academic Notice"
    content = "This is a test notice"
    category = "Academic"
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:5000/api/notices" `
  -Method POST `
  -Headers @{
    "Content-Type" = "application/json"
    "Authorization" = "Bearer $token"
  } `
  -Body $body
```

---

## 🔒 Database Schema

### User Model
```
- id (Int, Primary Key)
- email (String, Unique)
- password (String, Hashed)
- role (String) - "student" or "staff"
- name (String)
- createdAt (DateTime)
- notices (Relation to Notice)
```

### Notice Model
```
- id (Int, Primary Key)
- title (String)
- content (String)
- category (String) - "Academic", "Events", "General"
- author (String)
- userId (Int, Foreign Key)
- user (Relation to User)
- createdAt (DateTime)
- updatedAt (DateTime)
```

---

## 🛠️ Customization

### Change JWT Secret
Edit `backend/.env`:
```
JWT_SECRET="your_new_secret_key_here"
```

### Change Database
To use PostgreSQL instead of SQLite:
1. Install PostgreSQL
2. Update `backend/.env`:
   ```
   DATABASE_URL="postgresql://user:password@localhost:5432/noticeboard"
   ```
3. Update `backend/prisma/schema.prisma`:
   ```
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```
4. Run migrations:
   ```powershell
   npx prisma migrate dev --name init
   ```

### Add More Users
Edit `backend/prisma/seed.js` and run:
```powershell
npm run prisma:seed
```

---

## 📊 Demo Screenshots

### Notice Board (Public View)
- Header with login link
- Search bar & category filter
- Grid of notice cards with title, category, date, author, content
- **No edit/delete buttons** for students

### After Staff Login
- Same notice board + **"+ Add New Notice"** button
- **Edit** and **Delete** buttons on each notice card
- Modal form for creating/editing notices

---

## 🐛 Troubleshooting

### Port 5000 Already in Use
```powershell
# Find and kill the process on port 5000
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Or change PORT in backend/.env to 5001
```

### CORS Error in Browser
The backend already has CORS enabled. If issues persist:
- Make sure `http://localhost:5000` matches exactly
- Check browser console for full error message

### Database Locked Error
```powershell
# Delete the SQLite database and reseed
Remove-Item backend/prisma/dev.db
npx prisma migrate dev --name init
npm run prisma:seed
```

### Authentication Not Working
- Verify token is stored in browser localStorage (F12 → Application → Local Storage)
- Check that `Authorization: Bearer <token>` header is sent in API requests
- Ensure JWT_SECRET in `.env` hasn't changed mid-session

---

## 📚 Tech Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript (ES6+)
- **Backend**: Node.js, Express.js
- **Database**: SQLite (development), Prisma ORM
- **Authentication**: JWT (JSON Web Tokens)
- **Security**: bcryptjs for password hashing

---

## 📄 License

This project is for educational purposes. Feel free to modify and extend as needed.

---

## 💡 Next Steps

- Add email notifications when notices are posted
- Implement pagination for notices
- Add file upload capability (PDF, images)
- Create an admin dashboard with analytics
- Deploy to cloud (Heroku, Railway, Vercel, etc.)

---

**Developed for College Internship Project** 🎓
