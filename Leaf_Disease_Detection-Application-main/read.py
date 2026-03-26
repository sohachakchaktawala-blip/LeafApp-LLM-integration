with open("pyright_report.txt", "rb") as f:
    text = f.read().decode('utf-16le', errors='ignore')
with open("parsed.txt", "wt", encoding="utf-8") as out:
    for line in text.splitlines():
        if "error:" in line.lower() or "warning:" in line.lower() or "error (" in line.lower():
            out.write(line.strip() + "\n")
