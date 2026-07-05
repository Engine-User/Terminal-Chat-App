# Chatbot - Fast and Accurate

## ✅ Project Status: READY TO RUN

All dependencies are installed and configured. The project is ready to execute.

---

## 🚀 Quick Start (Recommended)

### Option 1: Using PowerShell Scripts (Easiest)
cd [Project_Folder]

```powershell
# 1. Start Backend
.\run-backend.ps1

# 2. Start Frontend (in a new terminal)
.\run-frontend.ps1
```

### Option 2: Manual Steps

```powershell
# Terminal 1 - Backend
cd backend
..\venv\Scripts\Activate.ps1
uvicorn app.main:app --reload --port 8000 (Remediate errors, if any)

# Terminal 2 - Frontend
cd frontend
npm run dev

Then open http://localhost:5173 in your browser.

```
---

## 📋 Complete Setup Steps (If Starting Fresh)

### Prerequisites Check
```powershell
python --version      # Should be 3.11+
node --version        # Should be 18+
npm --version
```

### Step 1: One-Time Setup
```powershell
# Run from project root
.\setup.ps1
```

This will:
- Create Python virtual environment (`venv`)
- Install backend dependencies (FastAPI, SQLAlchemy, Groq, etc.)
- Install frontend dependencies (React, Vite, etc.)
- Create `.env` file from `.env.example`

### Step 2: Configure Environment Variables

Edit `.env` file (already created):
```env
GROQ_API_KEY=your_actual_groq_api_key
GROQ_MODEL=llama-3.3-70b-versatile (Change, if required)
DATABASE_URL=sqlite:///./chatbot.db
```

✅ **Current Status**: `.env` file exists with valid Groq API key configured.

### Step 3: Run the Application

**Backend:**
```powershell
.\run-backend.ps1
```
Or manually:
```powershell
cd backend
..\venv\Scripts\Activate.ps1
uvicorn app.main:app --reload --port 8000
```

**Frontend (new terminal):**
```powershell
.\run-frontend.ps1
```
Or manually:
```powershell
cd frontend
npm run dev
```

### Step 4: Access the Application

- **Frontend UI**: http://localhost:5173
- **Swagger API Docs**: http://localhost:8000/docs
- **Health Check**: http://localhost:8000/health
- **OpenAPI JSON**: http://localhost:8000/openapi.json

---

## 🧪 Testing & Debugging Commands

### API Testing (curl)
```powershell
# Health check
curl.exe -s http://127.0.0.1:8000/health

# List users
curl.exe -s http://127.0.0.1:8000/chat/users

# Get conversations for user
curl.exe -s http://127.0.0.1:8000/chat/users/1/conversations
```

### Database Inspection (SQLite)
```powershell
sqlite3 .\chatbot.db
.mode column
.header on
.tables
SELECT * FROM users;
SELECT * FROM conversations;
SELECT * FROM messages;
```

### Port Management
```powershell
# Check what's using port 8000
netstat -ano | findstr :8000

# Kill process if needed
Stop-Process -Id <PID> -Force

# Alternative: Run on different port
uvicorn app.main:app --reload --port 8001
```

---

## 🐳 Docker Deployment

### Local Docker
```powershell
# Build and run
docker-compose up --build

# Stop
docker-compose down
```

Suitable for GCP/AWS (Cloud), or Self-hosted deployments (VPS) for best results!

---

## 📦 Project Structure

```
Chatbot/
├── backend/              # FastAPI + SQLAlchemy + Groq
│   ├── app/
│   │   ├── main.py      # Entry point
│   │   ├── database.py  # DB connection
│   │   ├── models.py    # SQLAlchemy models
│   │   ├── schemas.py   # Pydantic schemas
│   │   ├── core/
│   │   │   └── config.py # Settings
│   │   ├── routers/
│   │   │   └── chat.py  # Chat endpoints
│   │   └── services/
│   │       └── groq_service.py  # Groq API
│   └── requirements.txt
├── frontend/             # React + Vite
│   ├── src/
│   │   ├── App.jsx
│   │   ├── components/
│   │   └── services/
│   └── package.json
├── terraform/            # GCP infrastructure
├── .env                  # Environment variables ✅
├── venv/                 # Python virtual environment ✅
└── docker-compose.yml
```

---

## 🔧 Troubleshooting

### Backend won't start
```powershell
# Check Python environment
cd backend
..\venv\Scripts\python.exe -c "import fastapi; print('OK')"

# Reinstall dependencies
..\venv\Scripts\python.exe -m pip install -r requirements.txt --force-reinstall
```

### Frontend won't start
```powershell
# Clear cache and reinstall
cd frontend
Remove-Item -Recurse -Force node_modules
npm install
```

### Port already in use
```powershell
# Find and kill process
netstat -ano | findstr :8000
Stop-Process -Id <PID> -Force
```

### Groq API errors
- Verify API key in `.env` file
- Check key is valid at https://console.groq.com
- Ensure model name is correct (default: `llama-3.3-70b-versatile`)

---

## 📝 Notes

- **Database**: SQLite (`chatbot.db`) - auto-created on first run
- **Default Users**: 5 users auto-seeded (User 1-5)
- **Session IDs**: UUID-based for conversations
- **Streaming**: Server-Sent Events (SSE) for real-time responses
------------------------------------------------------------------------------------------------------