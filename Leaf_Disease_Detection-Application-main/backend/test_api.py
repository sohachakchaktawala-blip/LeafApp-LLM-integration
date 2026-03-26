import requests

try:
    with open(r'uploads/032ada77-e9e2-4662-b1ad-d7a5e3f5bb03.jpg', 'rb') as f:
        files = {'file': ('image.jpg', f, 'image/jpeg')}
        print("Sending request to localhost:8000/predict...")
        res = requests.post("http://127.0.0.1:8000/predict", files=files, timeout=20)
        
    print("Status Code:", res.status_code)
    try:
        print("Response JSON:", res.json())
    except Exception as e:
        print("Response Text:", res.text)

except Exception as e:
    print("Request failed:", e)
