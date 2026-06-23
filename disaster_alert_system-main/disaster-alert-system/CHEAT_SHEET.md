# Run Commands (Manual / Fresh Clone)

Use these commands if you don't have the batch scripts or are setting up for the first time.

## 1. Backend (Python API)
Open your first terminal.

**Step 1: Go to folder**
```powershell
cd disaster-alert-system
```

**Step 2: Install Libraries (First time only)**
```powershell
pip install -r requirements.txt
```

**Step 3: Run Server**
```powershell
python -m uvicorn main:app --reload --port 8000
```

---

## 2. Frontend (Next.js App)
Open a **new** terminal (keep the first one running).

**Step 1: Go to folder**
Assuming you are in the root folder:
```powershell
cd disaster-alert-next
```

**Step 2: Install Libraries (First time only)**
```powershell
npm install
```

**Step 3: Run App**
```powershell
npm run dev -- -p 3005
```

---
**Access the App:** Open http://localhost:3005
