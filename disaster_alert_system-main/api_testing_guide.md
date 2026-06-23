# Quick Reference: API Endpoints & Testing

## CRITICAL: Before Building Anything

Run these 5 tests in order. **All must pass** before writing production code.

---

## Test Suite (Copy-Paste Ready)

### 1️⃣ Open-Meteo Weather API Test

```python
# File: test_1_weather.py
import requests
import sys

def test_open_meteo():
    print("\n🌤️  Testing Open-Meteo Weather API...")
    
    # Test location: Bangalore
    url = "https://api.open-meteo.com/v1/forecast"
    params = {
        "latitude": 12.9716,
        "longitude": 77.5946,
        "current": "temperature,weather_code,wind_speed,precipitation",
        "daily": "weather_code,temperature_2m_max,temperature_2m_min",
        "forecast_days": 5,
        "timezone": "Asia/Kolkata"
    }
    
    try:
        response = requests.get(url, params=params, timeout=10)
        response.raise_for_status()
        data = response.json()
        
        current = data['current']
        print(f"✅ SUCCESS")
        print(f"   Current: {current['temperature']}°C")
        print(f"   Wind Speed: {current['wind_speed']} km/h")
        print(f"   Forecast Days: {len(data['daily']['time'])}")
        return True
        
    except Exception as e:
        print(f"❌ FAILED: {e}")
        return False

if __name__ == "__main__":
    success = test_open_meteo()
    sys.exit(0 if success else 1)
```

**Run:** `python test_1_weather.py`
**Expected Output:** `✅ SUCCESS` with temperature data

---

### 2️⃣ USGS Earthquake API Test

```python
# File: test_2_earthquake.py
import requests
import sys
from datetime import datetime, timedelta

def test_usgs_earthquake():
    print("\n🌍 Testing USGS Earthquake API...")
    
    url = "https://earthquake.usgs.gov/fdsnws/event/1/query"
    
    start_time = (datetime.utcnow() - timedelta(days=1)).isoformat()
    
    params = {
        "starttime": start_time,
        "minmagnitude": 2.5,
        "latitude": 12.9716,  # Bangalore
        "longitude": 77.5946,
        "maxradiuskm": 500,
        "format": "geojson",
        "limit": 10
    }
    
    try:
        response = requests.get(url, params=params, timeout=10)
        response.raise_for_status()
        data = response.json()
        
        features = data.get('features', [])
        print(f"✅ SUCCESS")
        print(f"   Events in last 24h: {len(features)}")
        if features:
            first = features[0]['properties']
            print(f"   Latest: Magnitude {first['mag']} near {first['place']}")
        return True
        
    except Exception as e:
        print(f"❌ FAILED: {e}")
        return False

if __name__ == "__main__":
    success = test_usgs_earthquake()
    sys.exit(0 if success else 1)
```

**Run:** `python test_2_earthquake.py`
**Expected Output:** `✅ SUCCESS` with earthquake count

---

### 3️⃣ IMD District Warnings Test

```python
# File: test_3_imd_warnings.py
import requests
import sys
import json

def test_imd_warnings():
    print("\n⚠️  Testing IMD District Warnings API...")
    
    # District IDs (example: Bangalore = 573)
    district_ids = {
        "Bangalore": 573,
        "Delhi": 99,
        "Mumbai": 365,
        "Chennai": 578
    }
    
    url = "https://mausam.imd.gov.in/api/warnings_district_api.php"
    
    try:
        for city, district_id in district_ids.items():
            params = {"id": district_id}
            response = requests.get(url, params=params, timeout=10)
            response.raise_for_status()
            data = response.json()
            
            if data and len(data) > 0:
                warning_code = data[0].get('Warning', 'N/A')
                print(f"   {city}: Warning Level {warning_code}")
        
        print(f"✅ SUCCESS")
        return True
        
    except Exception as e:
        print(f"❌ FAILED: {e}")
        return False

if __name__ == "__main__":
    success = test_imd_warnings()
    sys.exit(0 if success else 1)
```

**Run:** `python test_3_imd_warnings.py`
**Expected Output:** `✅ SUCCESS` with warning levels

---

### 4️⃣ IMD Current Weather Test

```python
# File: test_4_imd_current.py
import requests
import sys

def test_imd_current():
    print("\n🌡️  Testing IMD Current Weather API...")
    
    url = "https://mausam.imd.gov.in/api/current_wx_api.php"
    
    try:
        response = requests.get(url, timeout=10)
        response.raise_for_status()
        data = response.json()
        
        print(f"✅ SUCCESS")
        print(f"   Weather Stations: {len(data)}")
        if data:
            station = data[0]
            print(f"   Sample: {station.get('stnName')} - {station.get('tmax')}°C")
        return True
        
    except Exception as e:
        print(f"❌ FAILED: {e}")
        return False

if __name__ == "__main__":
    success = test_imd_current()
    sys.exit(0 if success else 1)
```

**Run:** `python test_4_imd_current.py`
**Expected Output:** `✅ SUCCESS` with station count

---

### 5️⃣ NDMA SACHET Portal Test

```python
# File: test_5_ndma.py
import requests
import sys

def test_ndma():
    print("\n🚨 Testing NDMA SACHET Portal...")
    
    urls = [
        "https://sachet.ndma.gov.in/Dashboard",
        "https://sachet.ndma.gov.in/RSS/feed"
    ]
    
    try:
        for url in urls:
            response = requests.head(url, timeout=10)
            if response.status_code < 400:
                print(f"   ✓ {url}")
        
        print(f"✅ SUCCESS")
        return True
        
    except Exception as e:
        print(f"❌ FAILED: {e}")
        return False

if __name__ == "__main__":
    success = test_ndma()
    sys.exit(0 if success else 1)
```

**Run:** `python test_5_ndma.py`
**Expected Output:** `✅ SUCCESS` with portal status

---

## Master Test Script

```python
# File: run_all_tests.py
import subprocess
import sys

tests = [
    ("Weather API", "python test_1_weather.py"),
    ("Earthquake API", "python test_2_earthquake.py"),
    ("IMD Warnings", "python test_3_imd_warnings.py"),
    ("IMD Current", "python test_4_imd_current.py"),
    ("NDMA Portal", "python test_5_ndma.py"),
]

print("\n" + "="*60)
print("RUNNING ALL API TESTS")
print("="*60)

passed = 0
failed = 0

for name, cmd in tests:
    print(f"\n📋 Running: {name}")
    result = subprocess.run(cmd.split(), capture_output=True, text=True)
    if result.returncode == 0:
        passed += 1
        print(result.stdout)
    else:
        failed += 1
        print(f"❌ {name} failed")
        print(result.stderr)

print("\n" + "="*60)
print(f"RESULTS: {passed} passed, {failed} failed")
print("="*60)

if failed == 0:
    print("✅ ALL TESTS PASSED! Ready to proceed with development.")
    sys.exit(0)
else:
    print("❌ Some tests failed. Fix issues before continuing.")
    sys.exit(1)
```

**Run:** `python run_all_tests.py`

---

## API Quick Reference

### Open-Meteo
```
URL: https://api.open-meteo.com/v1/forecast
Method: GET
Params: latitude, longitude, current, daily, timezone
Response: JSON with current weather and daily forecast
```

### USGS Earthquake
```
URL: https://earthquake.usgs.gov/fdsnws/event/1/query
Method: GET
Params: starttime, minmagnitude, latitude, longitude, format=geojson
Response: GeoJSON with earthquake features
```

### IMD Warnings
```
URL: https://mausam.imd.gov.in/api/warnings_district_api.php
Method: GET
Params: id (district ID)
Response: JSON array with warning codes
```

### IMD Current Weather
```
URL: https://mausam.imd.gov.in/api/current_wx_api.php
Method: GET
Response: JSON array of all weather stations
```

### NDMA SACHET
```
URL: https://sachet.ndma.gov.in/Dashboard
URL: https://sachet.ndma.gov.in/RSS/feed
Method: GET (RSS feed)
Response: XML (RSS) or HTML
```

---

## Common Issues & Fixes

| Issue | Solution |
|-------|----------|
| Connection timeout | Increase timeout to 15s, check internet |
| 404 Error | Verify URL spelling, API may have moved |
| Empty response | API working but no data for location |
| Rate limit error | Add delay between requests, use caching |
| CORS error (browser) | Use backend proxy, not direct browser request |

---

## District IDs for IMD API

```python
district_ids = {
    "Andhra Pradesh": {
        "Visakhapatnam": 663,
        "Vijayawada": 666,
    },
    "Karnataka": {
        "Bangalore": 573,
        "Mysore": 588,
    },
    "Tamil Nadu": {
        "Chennai": 578,
        "Madurai": 588,
    },
    "Delhi": {
        "Delhi": 99,
    },
    "Maharashtra": {
        "Mumbai": 365,
        "Pune": 407,
    }
}
```

Get complete list: https://mausam.imd.gov.in/responsive/districtWiseWarning.php

---

## Next Steps After Tests Pass

1. ✅ All tests pass
2. 📦 Create project structure
3. 🛠️ Implement service classes (weather_service.py, earthquake_service.py)
4. 🗄️ Set up database
5. 📱 Build frontend
6. 🚀 Deploy to production

**Do NOT skip testing phase. API contracts may change.**
