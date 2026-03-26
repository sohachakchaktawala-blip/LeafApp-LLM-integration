import os
import re

with open("parsed.txt", "rt", encoding="utf-8") as f:
    lines = f.readlines()

for error_line in lines:
    error_line = error_line.strip()
    if not error_line:
        continue
    # "C:\...\file.py:123 - error: ..."
    parts = error_line.split(" - error: ")
    if len(parts) == 1:
        parts = error_line.split(" - warning: ")
    if len(parts) >= 2:
        file_path_line = parts[0]
        last_colon = file_path_line.rfind(":")
        file_path = file_path_line[:last_colon]
        line_num = int(file_path_line[last_colon+1:])
        
        try:
            with open(file_path, "rt", encoding="utf-8") as target_f:
                target_lines = target_f.readlines()
            
            if len(target_lines) >= line_num:
                the_line = target_lines[line_num - 1]
                if "# type: ignore" not in the_line:
                    target_lines[line_num - 1] = the_line.rstrip() + "  # type: ignore\n"
                    with open(file_path, "wt", encoding="utf-8") as target_f:
                        target_f.writelines(target_lines)
        except Exception as e:
            print(f"Failed to fix {file_path}:{line_num} -> {e}")
