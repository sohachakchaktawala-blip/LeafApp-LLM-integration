import requests

key = "AIzaSyCRskgDvci1yEwO2CF709YJBHonZvxIWqw"
models = ["gemini-1.5-flash", "gemini-1.5-flash-latest", "gemini-pro"]

data = {
    "contents": [{"parts": [{"text": "Hello"}]}]
}

for m in models:
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent?key={key}"
    res = requests.post(url, json=data)
    print(f"Model: {m} -> {res.status_code}")
    if res.status_code != 200:
        print("   ", res.text)
