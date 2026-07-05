# AI-Terminal-Chatbot
<img width="940" height="208" alt="image" src="https://github.com/user-attachments/assets/74790e49-549d-4730-bf9a-23549deb1d2e" />

A privacy-first, multi-user chat app built with **FastAPI + React + Groq**. It streams LLM responses in real time, persists conversation history, and is architected for easy extension into RAG and vector-store workflows.

---

## What Makes It Good?

| Feature | Why It Matters |
|---------|----------------|
| **Super-fast inference** | Powered by [Groq](https://groq.com) — sub-second token generation across a wide range of Llama and open models. |
| **Multi-user, multi-session** | Switch between users and conversations for different use cases; UUID-based sessions keep everything isolated. |
| **Real-time streaming** | Server-Sent Events (SSE) deliver assistant responses word-by-word, no polling needed. |
| **Persistent history** | Every message is saved locally in SQLite via SQLAlchemy — durable, portable, and easy to back up. |
| **Privacy by design** | Only API calls leave the machine. No chat data is fed back to Groq or any third party for training. |
| **RAG / Vector-ready** | Clean service layer and schema make it straightforward to plug in embeddings and a vector DB later. |
| **Docker + cloud ready** | One-command Docker deployment and Terraform scaffolding for GCP. |

---

## Quick Start

**Prerequisites:** Python 3.11+, Node.js 18+, a [Groq API key](https://console.groq.com).

```powershell
# 1. One-time setup
cd Chatbot
.\setup.ps1          # creates venv, installs deps, sets up .env

# 2. Start backend
.\run-backend.ps1

# 3. Start frontend (new terminal)
.\run-frontend.ps1
```

Open [http://localhost:5173](http://localhost:5173).
<img width="940" height="443" alt="image" src="https://github.com/user-attachments/assets/1a47c27a-f37e-456a-8911-f615fc1f6c36" />

### Manual alternative

```powershell
# Backend
cd backend
..\venv\Scripts\Activate.ps1
uvicorn app.main:app --reload --port 8000

# Frontend
cd frontend
npm run dev
```

---

## 🔧 Configuration

Edit `.env` in the project root:

```env
GROQ_API_KEY=gsk_your_actual_key
GROQ_MODEL=llama-3.3-70b-versatile   # swap for any Groq-supported model
DATABASE_URL=sqlite:///./chatbot.db
```

---

## 🐳 Docker

```powershell
docker compose up --build
```

- UI: http://localhost:5173
- API: http://localhost:8000
- API docs: http://localhost:8000/docs

---

## 📡 API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/health` | Health check |
| `GET` | `/chat/users` | List users |
| `GET` | `/chat/users/{id}/conversations` | List user conversations |
| `GET` | `/chat/{session_id}/history` | Load messages |
| `POST` | `/chat/{session_id}/stream` | Send message, stream SSE response |
| `DELETE` | `/chat/{session_id}` | Clear conversation |
<img width="940" height="391" alt="image" src="https://github.com/user-attachments/assets/682fd3c8-16c3-468b-945c-1740e9214503" />

---

## Project Structure

```
Chatbot/
├── backend/              # FastAPI + SQLAlchemy + Groq
│   ├── app/
│   │   ├── main.py
│   │   ├── database.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   ├── core/config.py
│   │   ├── routers/chat.py
│   │   └── services/groq_service.py
│   └── requirements.txt
├── frontend/             # React + Vite
│   ├── src/
│   │   ├── App.jsx
│   │   ├── components/
│   │   └── services/api.js
│   └── package.json
├── docker-compose.yml
├── terraform/            # GCP secret manager scaffold
└── .env
```

---

## Privacy & Data

- **Closed system**: Chats are stored locally in your own SQLite database.
- **No data leakage**: Messages are sent only to Groq for inference; they are not used to train or improve models.
- **Self-hostable**: Run it entirely on your machine, a VPS, or your own cloud project.

---

## Extending the App

The modular structure makes it easy to add:

- **Vector DB / RAG**: plug in embeddings and a vector store for semantic search over chat history or documents.
- **Auth layer**: add JWT or OAuth to protect user sessions.
- **Additional models**: switch models via `GROQ_MODEL` or add a model-selection UI.
- **Export / import**: backup conversations to JSON or markdown.

---

## 📎 Useful Links

- Frontend: http://localhost:5173
- Swagger docs: http://localhost:8000/docs
- Health check: http://localhost:8000/health
└── .env.example
```
