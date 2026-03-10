import requests
import json

url = "http://localhost:5001/api/generate-questions"
data = {"prompt": "Python, React"}

try:
    response = requests.post(url, json=data)
    print(f"Status Code: {response.status_code}")
    res_data = response.json()
    with open("response.json", "w") as f:
        json.dump(res_data, f, indent=2)
    print("Response saved to response.json")
except Exception as e:
    print(f"Error: {e}")
