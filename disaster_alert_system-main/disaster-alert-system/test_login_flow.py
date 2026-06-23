import requests
import uuid

BASE_URL = "http://localhost:8000"

def test_login():
    print("🔐 Testing Login Flow...")
    
    # 1. Register a new user
    email = f"test_{uuid.uuid4()}@example.com"
    password = "password123"
    name = "Test User"
    
    print(f"   Registering {email}...")
    try:
        reg_resp = requests.post(f"{BASE_URL}/auth/signup", json={
            "email": email,
            "password": password,
            "fullName": name,
            "houseNumber": "123",
            "street": "Test St",
            "city": "Bengaluru",
            "pincode": "560001"
        })
        
        if reg_resp.status_code == 200:
            print("   ✅ Registration Successful")
        else:
            print(f"   ❌ Registration Failed: {reg_resp.text}")
            return

        # 2. Login
        print(f"   Logging in...")
        login_resp = requests.post(f"{BASE_URL}/auth/login", data={
            "username": email,
            "password": password
        })
        
        if login_resp.status_code == 200:
            token = login_resp.json().get("access_token")
            print(f"   ✅ Login Successful. Token: {token[:10]}...")
        else:
            print(f"   ❌ Login Failed: {login_resp.text}")
            
    except Exception as e:
        print(f"   ❌ Connection Error: {e}")

if __name__ == "__main__":
    test_login()
