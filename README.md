# 🏠 HomeGuardian — Household Expense Manager

A full-stack household expense tracking application that helps families manage recurring bills and never miss payment deadlines.

---

## ✨ Features

- 🔐 **JWT Authentication** — Secure register/login with bcrypt password hashing
- 📊 **Dashboard** — Overview cards, urgent bill alerts, status summaries
- 💳 **Expense Management** — Add, edit, delete, and mark bills as paid
- 🔔 **Reminder System** — Highlights overdue and upcoming bills (within 3 days)
- 📈 **Analytics** — Monthly trend charts and category spending breakdowns
- 📱 **Responsive** — Mobile-friendly sidebar navigation

---

## 🛠 Tech Stack

| Layer      | Technology                     |
|------------|-------------------------------|
| Frontend   | React.js, Tailwind CSS, Axios |
| Backend    | Node.js, Express.js           |
| Database   | MongoDB (Mongoose ODM)        |
| Auth       | JSON Web Tokens (JWT), bcrypt |
| Charts     | Chart.js + react-chartjs-2    |

---

## 📁 Project Structure

```
homeguardian/
├── backend/
│   ├── config/
│   │   └── db.js               # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js   # Register, Login, GetMe
│   │   ├── expenseController.js # CRUD + Mark Paid
│   │   └── analyticsController.js # Charts data
│   ├── middleware/
│   │   └── auth.js             # JWT protect middleware
│   ├── models/
│   │   ├── User.js             # User schema + password hashing
│   │   └── Expense.js          # Expense schema
│   ├── routes/
│   │   ├── auth.js             # /api/auth/*
│   │   ├── expenses.js         # /api/expenses/*
│   │   └── analytics.js        # /api/analytics/*
│   ├── .env.example            # Environment variable template
│   ├── package.json
│   └── server.js               # Express app entry point
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   └── Layout.js       # Sidebar + navigation wrapper
    │   ├── context/
    │   │   └── AuthContext.js  # Global auth state (React Context)
    │   ├── pages/
    │   │   ├── LoginPage.js
    │   │   ├── RegisterPage.js
    │   │   ├── DashboardPage.js
    │   │   ├── ExpensesPage.js
    │   │   ├── AddExpensePage.js
    │   │   └── AnalyticsPage.js
    │   ├── services/
    │   │   └── api.js          # Axios instance + interceptors
    │   ├── App.js              # Router setup
    │   ├── index.js            # React root
    │   └── index.css           # Global styles + Tailwind imports
    ├── package.json
    └── tailwind.config.js
```

---

## 🚀 Installation & Setup

### Prerequisites

Make sure you have the following installed:
- **Node.js** v16+ — https://nodejs.org
- **npm** v8+ (comes with Node)
- **MongoDB** — Either local or a free cloud cluster (MongoDB Atlas)

---

### Step 1 — Clone or Extract the Project

```bash
# If using git:
git clone https://github.com/yourname/homeguardian.git
cd homeguardian

# Or just navigate to the extracted folder:
cd homeguardian
```

---

### Step 2 — MongoDB Setup

**Option A: Local MongoDB**
1. Install MongoDB Community Server: https://www.mongodb.com/try/download/community
2. Start MongoDB service:
   ```bash
   # macOS
   brew services start mongodb-community

   # Ubuntu/Linux
   sudo systemctl start mongod

   # Windows
   net start MongoDB
   ```
3. Your connection string will be: `mongodb://localhost:27017/homeguardian`

**Option B: MongoDB Atlas (Free Cloud)**
1. Go to https://cloud.mongodb.com and create a free account
2. Create a new **Free Cluster** (M0 tier)
3. Create a database user with a username/password
4. Get your connection string — it looks like:
   ```
   mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/homeguardian
   ```

---

### Step 3 — Backend Setup

```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Create the .env file from the template
cp .env.example .env
```

Now edit the `.env` file:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/homeguardian
JWT_SECRET=change_this_to_a_long_random_secret_string_in_production
JWT_EXPIRE=7d
NODE_ENV=development
```

> ⚠️ **Important:** Change `JWT_SECRET` to a long, random string before deploying to production.

```bash
# Start the backend server
npm run dev     # Development (with auto-reload via nodemon)
# or
npm start       # Production
```

You should see:
```
✅ MongoDB connected: localhost
✅ HomeGuardian server running on http://localhost:5000
```

---

### Step 4 — Frontend Setup

Open a **new terminal**:

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start the React development server
npm start
```

The app will open at **http://localhost:3000**

> The `"proxy": "http://localhost:5000"` in `frontend/package.json` automatically forwards API requests to the backend.

---

## 🌐 API Endpoints

### Authentication

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | Login user | No |
| GET | `/api/auth/me` | Get current user | Yes |

### Expenses

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/expenses` | Get all expenses | Yes |
| GET | `/api/expenses?status=overdue` | Filter by status | Yes |
| GET | `/api/expenses?category=rent` | Filter by category | Yes |
| POST | `/api/expenses` | Create expense | Yes |
| PUT | `/api/expenses/:id` | Update expense | Yes |
| DELETE | `/api/expenses/:id` | Delete expense | Yes |
| PATCH | `/api/expenses/:id/paid` | Mark as paid | Yes |

### Analytics

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/analytics/monthly` | Monthly spending data | Yes |
| GET | `/api/analytics/categories` | Category breakdown | Yes |
| GET | `/api/analytics/dashboard` | Dashboard summary stats | Yes |

---

## 📝 Example API Requests

### Register a new user
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name": "John Smith", "email": "john@example.com", "password": "password123"}'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "john@example.com", "password": "password123"}'
```

### Create an expense (requires token)
```bash
curl -X POST http://localhost:5000/api/expenses \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "title": "Monthly Electricity",
    "category": "electricity",
    "amount": 120.50,
    "dueDate": "2026-03-25",
    "recurring": "monthly",
    "notes": "ConEd bill"
  }'
```

### Mark expense as paid
```bash
curl -X PATCH http://localhost:5000/api/expenses/EXPENSE_ID/paid \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## 🗄 Database Schema

### User
```json
{
  "name": "String (required, max 50 chars)",
  "email": "String (required, unique, lowercase)",
  "password": "String (hashed with bcrypt, not returned in queries)",
  "createdAt": "Date (auto)"
}
```

### Expense
```json
{
  "userId": "ObjectId (ref: User)",
  "title": "String (required, max 100 chars)",
  "category": "Enum: electricity | gas | water | internet | school_fee | rent | others",
  "amount": "Number (required, min 0)",
  "dueDate": "Date (required)",
  "recurring": "Enum: none | weekly | monthly | yearly (default: monthly)",
  "status": "Enum: pending | paid | overdue (default: pending)",
  "notes": "String (optional, max 500 chars)",
  "paidAt": "Date (set when marked paid)",
  "createdAt": "Date (auto)"
}
```

---

## 🔧 Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | Backend server port | `5000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/homeguardian` |
| `JWT_SECRET` | Secret key for signing JWT tokens | `your-super-secret-key` |
| `JWT_EXPIRE` | Token expiry duration | `7d` |
| `NODE_ENV` | Environment mode | `development` / `production` |

---

## 🐛 Troubleshooting

**"MongoServerError: connection refused"**
→ Make sure MongoDB is running. Try `mongosh` in terminal to test.

**"Cannot GET /api/..."**
→ Make sure the backend server is running on port 5000.

**Frontend not connecting to backend**
→ Check that `"proxy": "http://localhost:5000"` exists in `frontend/package.json`.

**"jwt malformed" errors**
→ Clear localStorage in the browser and log in again.

---

## 📦 Dependencies

### Backend
- `express` — Web framework
- `mongoose` — MongoDB ODM
- `bcryptjs` — Password hashing
- `jsonwebtoken` — JWT generation/verification
- `cors` — Cross-origin resource sharing
- `dotenv` — Environment variables

### Frontend
- `react` + `react-dom` — UI library
- `react-router-dom` — Client-side routing
- `axios` — HTTP client
- `chart.js` + `react-chartjs-2` — Charts
- `react-hot-toast` — Toast notifications
- `date-fns` — Date formatting utilities
- `tailwindcss` — Utility-first CSS

---

## 🎨 Expense Categories

| Category | Icon | Key |
|----------|------|-----|
| Electricity | ⚡ | `electricity` |
| Gas | 🔥 | `gas` |
| Water | 💧 | `water` |
| Internet | 🌐 | `internet` |
| School Fee | 🎓 | `school_fee` |
| Rent | 🏠 | `rent` |
| Others | 📦 | `others` |

---

## 🚀 Production Deployment Notes

1. Set `NODE_ENV=production` in `.env`
2. Use a strong, random `JWT_SECRET` (32+ characters)
3. Use MongoDB Atlas instead of local MongoDB
4. Build the frontend: `cd frontend && npm run build`
5. Serve the `build/` folder using Express or a CDN (Vercel, Netlify)
6. Deploy backend to Railway, Render, or Heroku

---

Made with ❤️ for families who want to stay on top of their household finances.
