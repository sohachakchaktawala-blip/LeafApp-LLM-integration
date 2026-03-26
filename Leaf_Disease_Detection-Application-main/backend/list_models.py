import requests

key = "AIzaSyCRskgDvci1yEwO2CF709YJBHonZvxIWqw"
url = f"https://generativelanguage.googleapis.com/v1beta/models?key={key}"
res = requests.get(url)
print(res.status_code)
for model in res.json().get('models', []):
    print(model['name'])
