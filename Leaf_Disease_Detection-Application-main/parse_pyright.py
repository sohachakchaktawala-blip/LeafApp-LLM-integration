import json
with open("pyright_report.json", "rt", encoding="utf-16le") as f:
    data = json.load(f)
for d in data.get("generalDiagnostics", []):
    if d.get("severity") == "error":
        print(f"{d['file']}:{d['range']['start']['line']} - {d['message']}")
