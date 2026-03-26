import requests

base_url = "http://localhost:8000"

def test_login(username, password):
    print(f"Testing login for: {username} / {password}")
    data = {
        "username": username,
        "password": password
    }
    try:
        response = requests.post(f"{base_url}/auth/login", data=data)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.json()}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    test_login("sohachakchaktawala@gmail.com", "soha17122004")
