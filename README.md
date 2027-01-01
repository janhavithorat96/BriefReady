# BriefReady

BriefReady turns a messy client message (email or DM) into a clear, editable project brief.

## Project Structure

- `backend/` — Python FastAPI server (calls the LLM API using your key in `backend/.env`)
- `frontend/` — React + Vite + Tailwind CSS workspace

## Setup

### 1. Backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
copy .env.example .env
```

Open `backend/.env` and set `LLM_API_KEY` (and optionally `LLM_BASE_URL` and `LLM_MODEL`).

Run the backend server:

```powershell
.\.venv\Scripts\python.exe -m uvicorn main:app --reload --port 8000
```

Run backend tests:

```powershell
.\.venv\Scripts\python.exe -m pytest -v
```

### 2. Frontend

In a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.
