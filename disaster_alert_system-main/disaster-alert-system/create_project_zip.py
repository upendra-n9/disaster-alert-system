import os
import zipfile

def zip_project():
    # Current directory is disaster-alert-system
    current_dir = os.getcwd()
    # Parent directory is project-disaster
    base_dir = os.path.abspath(os.path.join(current_dir, '..'))
    
    output_zip = os.path.join(current_dir, 'project-disaster-bundle.zip')
    
    print(f"Base Directory: {base_dir}")
    print(f"Output Zip: {output_zip}")
    
    folders_to_include = ['disaster-alert-system', 'disaster-alert-next']
    excludes = {
        'node_modules', 'venv', '.venv', '__pycache__', '.git', '.vscode', 
        'dist', 'build', '.next', 'project-disaster-bundle.zip', 'server.log'
    }
    
    with zipfile.ZipFile(output_zip, 'w', zipfile.ZIP_LZMA) as zipf:
        for folder_name in folders_to_include:
            folder_path = os.path.join(base_dir, folder_name)
            if not os.path.exists(folder_path):
                print(f"Warning: {folder_name} not found in {base_dir}")
                continue
            
            print(f"Zipping {folder_name}...")
            # Walk the folder
            for root, dirs, files in os.walk(folder_path):
                # Filter directories - must create a new list for in-place slice assignment to work correctly
                ignored_dirs = [d for d in dirs if d in excludes]
                dirs[:] = [d for d in dirs if d not in excludes]
                
                if ignored_dirs:
                    pass # print(f"  Skipping dirs: {ignored_dirs}")

                for file in files:
                    if file in excludes:
                        continue
                    if file.endswith('.log'): # skip logs
                        continue
                        
                    file_path = os.path.join(root, file)
                    arcname = os.path.relpath(file_path, base_dir)
                    
                    try:
                        zipf.write(file_path, arcname)
                    except Exception as e:
                        print(f"Error zipping {file}: {e}")

    print(f"Successfully created {output_zip}")

if __name__ == "__main__":
    zip_project()
