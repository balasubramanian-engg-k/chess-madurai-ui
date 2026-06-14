import os
import re
import time

# Define the dist directory where the assets and HTML files are located
DIST_DIR = "dist"

# Get the current timestamp (formatted as YYYYMMDD_HHMMSS)
timestamp = time.strftime("%Y%m%d_%H%M%S")

def rename_files_and_update_references():
    # Dictionary to store old and new filenames
    renamed_files = {}

    # Step 1: Rename .js and .css files in the dist folder
    for root, _, files in os.walk(DIST_DIR):
        for filename in files:
            if filename.endswith(".js") or filename.endswith(".css"):
                old_path = os.path.join(root, filename)
                name, ext = os.path.splitext(filename)

                # Create new filename with timestamp
                new_filename = f"{name}_{timestamp}{ext}"
                new_path = os.path.join(root, new_filename)

                # Rename the file
                os.rename(old_path, new_path)
                print(f"Renamed: {filename} ➝ {new_filename}")

                # Store old and new filename mapping
                renamed_files[filename] = new_filename

    # Step 2: Update references in all HTML files
    for root, _, files in os.walk(DIST_DIR):
        for filename in files:
            if filename.endswith(".html"):
                html_path = os.path.join(root, filename)

                # Read HTML content
                with open(html_path, "r", encoding="utf-8") as f:
                    content = f.read()

                # Replace old JS/CSS references with new filenames
                updated_content = content
                for old_name, new_name in renamed_files.items():
                    updated_content = re.sub(rf'\b{re.escape(old_name)}\b', new_name, updated_content)

                # Save changes if any replacements were made
                if content != updated_content:
                    with open(html_path, "w", encoding="utf-8") as f:
                        f.write(updated_content)
                    print(f"Updated references in: {filename}")

if __name__ == "__main__":
    rename_files_and_update_references()
    print("\n✅ All JS and CSS files renamed and updated in HTML successfully!")
