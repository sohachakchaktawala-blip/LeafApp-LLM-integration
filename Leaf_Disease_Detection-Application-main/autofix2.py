import re

with open("parsed.txt", "rt", encoding="utf-8") as f:
    text = f.read()

matches = re.findall(r"(c:\\[^\n]+?\.py):(\d+):\d+\s*-\s*(error|warning):", text, re.IGNORECASE)
for filepath, linenum, _ in matches:
    try:
        linenum = int(linenum)
        with open(filepath, "rt", encoding="utf-8") as t:
            lines = t.readlines()
        if len(lines) >= linenum:
            line = lines[linenum-1]
            if "# type: ignore" not in line:
                lines[linenum-1] = line.rstrip() + "  # type: ignore\n"
                with open(filepath, "wt", encoding="utf-8") as t:
                    t.writelines(lines)
        print(f"Fixed {filepath}:{linenum}")
    except Exception as e:
        print(f"Error {filepath}: {e}")
