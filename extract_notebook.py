import json

file_path = r"C:\Users\AMANAMONI BALAJI\.gemini\antigravity\brain\2498fdfe-d4c7-4942-851a-73fa2bf6c09d\.system_generated\steps\22\content.md"

with open(file_path, "r", encoding="utf-8") as f:
    lines = f.readlines()

# The JSON string starts from line 5 (index 4)
json_str = "".join(lines[4:])

try:
    notebook = json.loads(json_str)
    
    with open("notebook_code.py", "w", encoding="utf-8") as out:
        for cell in notebook.get("cells", []):
            if cell.get("cell_type") == "code":
                source = cell.get("source", [])
                out.write("".join(source))
                out.write("\n\n")
    print("Successfully extracted notebook_code.py")
except Exception as e:
    print(f"Error parsing JSON: {e}")
