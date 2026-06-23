# Disaster Alert System

A real-time disaster alert system with a FastAPI backend and Next.js frontend.

## 🚀 Quick Start (Windows)

### Backend
1. Navigate to `disaster-alert-system`.
2. Double-click **`setup.bat`** to install dependencies (Python 3.8+ required).
3. Double-click **`run.bat`** to start the server.
   - The backend runs on `http://localhost:8000`.

### Frontend
1. Navigate to `disaster-alert-next`.
2. Open a terminal and run:
   ```bash
   npm install
   npm run dev -- -p 3005
   ```
3. Open `http://localhost:3005` in your browser.

---

## 🛠 Manual Setup

### Backend (Python/FastAPI)
1. **Prerequisites**: Python 3.8+, pip.
2. **Setup**:
   ```bash
   cd disaster-alert-system
   python -m venv venv
   # Windows:
   .\venv\Scripts\activate
   # Mac/Linux:
   source venv/bin/activate
   
   pip install -r requirements.txt
   ```
3. **Configuration**: 
   - Copy `.env.example` to `.env`.
   - Update `.env` with your API keys (Gmail, Fast2SMS, etc.).
4. **Run**:
   ```bash
   python -m uvicorn main:app --reload --port 8000
   ```

### Frontend (Next.js)
1. **Prerequisites**: Node.js 18+.
2. **Setup**:
   ```bash
   cd disaster-alert-next
   npm install
   ```
3. **Run**:
   ```bash
   npm run dev -- -p 3005
   ```

## ⚠️ Precautions Before Deployment

- **Secrets**: Never commit `.env` files. A `.gitignore` has been included to prevent this.
- **Database**: By default, the system uses SQLite (`disaster.db`). For production, configure `DATABASE_URL` in `.env` to point to PostgreSQL (e.g., Supabase).
- **Email/SMS**: Ensure `GMAIL_APP_PASSWORD` and `FAST2SMS_API_KEY` are valid in `.env`.
