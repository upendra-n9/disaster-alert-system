# GitHub Push Guide (Complete Project)

You want to push the **MAIN FOLDER** (`project-disaster`) which contains both the backend and frontend.

## ⚠️ Critical Step: Remove Old Git History
Since you pushed the backend before, it has a hidden `.git` folder. We MUST remove this, or the main folder won't track your files correctly (it will think it's a "submodule").

### Step 1: Open PowerShell in Root
1. Open a terminal.
2. Go to the main folder:
   ```powershell
   cd "C:\Users\akash\Downloads\New folder (2)\project-disaster"
   ```

### Step 2: Remove Nested Git Folders
Run this command to delete the old git history from the subfolders so we can start fresh:

```powershell
# Remove backend git if exists
if (Test-Path "disaster-alert-system\.git") { Remove-Item -Path "disaster-alert-system\.git" -Recurse -Force; echo "Deleted Backend .git" }

# Remove frontend git if exists
if (Test-Path "disaster-alert-next\.git") { Remove-Item -Path "disaster-alert-next\.git" -Recurse -Force; echo "Deleted Frontend .git" }
```

---

## 🚀 Step 3: Initialize New Repo
Now we make the **Main Folder** the repository.

1. **Initialize Git**:
   ```powershell
   git init
   ```

2. **Create Root .gitignore** (Prevents uploading heavy garbage files):
   Create a file named `.gitignore` in this root folder and paste this:
   ```text
   # Ignore all node_modules in any folder
   **/node_modules
   
   # Ignore all python venvs
   **/venv
   **/__pycache__
   
   # Ignore Secrets
   **/.env
   
   # Ignore OS files
   .DS_Store
   Thumbs.db
   ```

3. **Stage and Commit**:
   ```powershell
   git add .
   git commit -m "Initial commit of full Disaster Alert System"
   ```

4. **Push to New Repo**:
   (*Replace URL with your new repo URL*)
   ```powershell
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/NEW_REPO_NAME.git
   git push -u origin main
   ```
