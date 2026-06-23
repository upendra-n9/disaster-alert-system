# Disaster Alert System - Complete Implementation Guide

## Phase 1: Foundation Setup & API Validation (START HERE)

### Step 1: Environment & Dependencies Setup

Before writing any code, ensure you have:

```bash
# Python 3.8+
python --version

# Install required packages
pip install fastapi uvicorn python-telegram-client python-requests python-dotenv aiohttp geopandas shapely
pip install twilio  # For WhatsApp integration
pip install apscheduler  # For scheduling background jobs
```

### Step 2: Create Project Structure

```
disaster-alert-system/
├── config/
│   ├── __init__.py
│   └── settings.py
├── services/
│   ├── __init__.py
│   ├── weather_service.py
│   ├── earthquake_service.py
│   ├── satellite_service.py
│   └── notification_service.py
├── models/
│   ├── __init__.py
│   ├── user.py
│   └── alerts.py
├── utils/
│   ├── __init__.py
│   ├── geo_utils.py
│   └── constants.py
├── main.py
├── requirements.txt
└── .env
```

### Step 3: Test Each API Individually (CRITICAL VALIDATION STEP)

**Test 1: Verify Open-Meteo Weather API (No Key Required)**

```python
# test_weather_api.py
import requests
import json

def test_open_meteo():
    """Test weather API - requires NO API key"""
    url = "https://api.open-meteo.com/v1/forecast"
    
    params = {
        "latitude": 12.9716,  # Bangalore
        "longitude": 77.5946,
        "current": "temperature,weather_code,wind_speed",
        "forecast_days": 5,
        "timezone": "Asia/Kolkata"
    }
    
    try:
        response = requests.get(url, params=params, timeout=10)
        response.raise_for_status()
        data = response.json()
        print("✓ Open-Meteo API Working")
        print(f"Current Temp: {data['current']['temperature']}°C")
        return True
    except Exception as e:
        print(f"✗ Open-Meteo API Failed: {e}")
        return False

if __name__ == "__main__":
    test_open_meteo()
```

**Test 2: Verify USGS Earthquake API (No Key Required)**

```python
# test_earthquake_api.py
import requests
import json
from datetime import datetime, timedelta

def test_usgs_earthquake():
    """Test USGS Earthquake API - requires NO API key"""
    url = "https://earthquake.usgs.gov/fdsnws/event/1/query"
    
    start_time = (datetime.utcnow() - timedelta(days=1)).isoformat()
    
    params = {
        "starttime": start_time,
        "minmagnitude": 3,
        "format": "geojson",
        "limit": 10
    }
    
    try:
        response = requests.get(url, params=params, timeout=10)
        response.raise_for_status()
        data = response.json()
        print("✓ USGS Earthquake API Working")
        print(f"Events found: {len(data['features'])}")
        return True
    except Exception as e:
        print(f"✗ USGS Earthquake API Failed: {e}")
        return False

if __name__ == "__main__":
    test_usgs_earthquake()
```

**Test 3: Verify IMD (India Meteorological Department) API**

```python
# test_imd_api.py
import requests
import json

def test_imd_warnings():
    """Test IMD district warnings API - NO key required"""
    # District ID for Bangalore = 573
    url = "https://mausam.imd.gov.in/api/warnings_district_api.php"
    
    params = {"id": 573}
    
    try:
        response = requests.get(url, params=params, timeout=10)
        response.raise_for_status()
        data = response.json()
        print("✓ IMD Warnings API Working")
        print(f"Response: {json.dumps(data[0], indent=2)}")
        return True
    except Exception as e:
        print(f"✗ IMD API Failed: {e}")
        return False

if __name__ == "__main__":
    test_imd_warnings()
```

**Test 4: Verify IMD Current Weather API**

```python
# test_imd_current.py
import requests

def test_imd_current_weather():
    """Test IMD current weather - NO key required"""
    url = "https://mausam.imd.gov.in/api/current_wx_api.php"
    
    try:
        response = requests.get(url, timeout=10)
        response.raise_for_status()
        data = response.json()
        print("✓ IMD Current Weather API Working")
        print(f"Stations: {len(data)}")
        return True
    except Exception as e:
        print(f"✗ IMD Current Weather API Failed: {e}")
        return False

if __name__ == "__main__":
    test_imd_current_weather()
```

**Test 5: Verify NDMA SACHET Portal Access**

```python
# test_ndma_api.py
import requests
from bs4 import BeautifulSoup

def test_ndma_sachet():
    """Test NDMA SACHET portal - RSS Feed Access"""
    url = "https://sachet.ndma.gov.in/RSS/feed"
    
    try:
        response = requests.get(url, timeout=10)
        response.raise_for_status()
        print("✓ NDMA SACHET RSS Feed Accessible")
        print(f"Status Code: {response.status_code}")
        return True
    except Exception as e:
        print(f"✗ NDMA SACHET Failed: {e}")
        return False

if __name__ == "__main__":
    test_ndma_sachet()
```

**Validation Checklist - Run All Tests:**

```bash
python test_weather_api.py     # Should print: ✓ Open-Meteo API Working
python test_earthquake_api.py  # Should print: ✓ USGS Earthquake API Working
python test_imd_api.py         # Should print: ✓ IMD Warnings API Working
python test_imd_current.py     # Should print: ✓ IMD Current Weather API Working
python test_ndma_api.py        # Should print: ✓ NDMA SACHET RSS Feed Accessible
```

**Only proceed to Phase 2 if all 5 tests pass ✓**

---

## Phase 2: API Integration & Data Collection Service

Once all APIs are validated, create the core services:

### Weather Service (Open-Meteo + IMD)

```python
# services/weather_service.py
import aiohttp
import asyncio
from typing import Dict, List

class WeatherService:
    def __init__(self):
        self.open_meteo_base = "https://api.open-meteo.com/v1/forecast"
        self.imd_warning_base = "https://mausam.imd.gov.in/api/warnings_district_api.php"
        self.imd_weather_base = "https://mausam.imd.gov.in/api/current_wx_api.php"
    
    async def get_open_meteo_forecast(self, lat: float, lon: float) -> Dict:
        """Get 5-day weather forecast"""
        params = {
            "latitude": lat,
            "longitude": lon,
            "current": "temperature,weather_code,wind_speed,precipitation",
            "daily": "weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum",
            "forecast_days": 5,
            "timezone": "Asia/Kolkata"
        }
        
        async with aiohttp.ClientSession() as session:
            async with session.get(self.open_meteo_base, params=params) as resp:
                return await resp.json()
    
    async def get_imd_district_warning(self, district_id: int) -> Dict:
        """Get IMD district-level warnings (0-10 severity scale)"""
        params = {"id": district_id}
        
        async with aiohttp.ClientSession() as session:
            async with session.get(self.imd_warning_base, params=params) as resp:
                return await resp.json()
    
    def interpret_warning_level(self, warning_code: int) -> Dict:
        """
        IMD Warning Codes:
        1 = No Warning
        2 = Heavy Rain
        3 = Heavy Snow
        4 = Thunderstorm & Lightning
        5 = Hailstorm
        6 = Dust Storm
        7 = Dust Raising Winds
        8 = Strong Surface Winds
        9 = Heat Wave
        10 = Hot Day
        """
        warnings = {
            1: {"level": "green", "description": "No Warning", "action": "normal"},
            2: {"level": "orange", "description": "Heavy Rain", "action": "stay_alert"},
            3: {"level": "orange", "description": "Heavy Snow", "action": "stay_alert"},
            4: {"level": "red", "description": "Thunderstorm & Lightning", "action": "take_shelter"},
            5: {"level": "red", "description": "Hailstorm", "action": "take_shelter"},
            6: {"level": "yellow", "description": "Dust Storm", "action": "caution"},
            7: {"level": "yellow", "description": "Dust Raising Winds", "action": "caution"},
            8: {"level": "orange", "description": "Strong Surface Winds", "action": "stay_alert"},
            9: {"level": "red", "description": "Heat Wave", "action": "hydrate"},
            10: {"level": "yellow", "description": "Hot Day", "action": "caution"}
        }
        return warnings.get(warning_code, {"level": "green", "description": "Unknown", "action": "monitor"})
```

### Earthquake Service (USGS)

```python
# services/earthquake_service.py
import aiohttp
from datetime import datetime, timedelta
from typing import List, Dict

class EarthquakeService:
    def __init__(self):
        self.usgs_base = "https://earthquake.usgs.gov/fdsnws/event/1/query"
    
    async def get_recent_earthquakes(self, lat: float, lon: float, radius_km: int = 200) -> List[Dict]:
        """
        Get earthquakes within radius (in km) of coordinates
        Returns: List of earthquake events with magnitude, depth, location
        """
        start_time = (datetime.utcnow() - timedelta(days=7)).isoformat()  # Last 7 days
        
        params = {
            "starttime": start_time,
            "latitude": lat,
            "longitude": lon,
            "maxradiuskm": radius_km,
            "minmagnitude": 2.5,  # Only magnitude 2.5+
            "format": "geojson",
            "limit": 100
        }
        
        async with aiohttp.ClientSession() as session:
            async with session.get(self.usgs_base, params=params) as resp:
                data = await resp.json()
                return self._parse_earthquakes(data)
    
    def _parse_earthquakes(self, geojson_data: Dict) -> List[Dict]:
        """Parse GeoJSON response into structured data"""
        earthquakes = []
        
        for feature in geojson_data.get('features', []):
            props = feature['properties']
            coords = feature['geometry']['coordinates']
            
            earthquakes.append({
                "magnitude": props.get('mag'),
                "latitude": coords[1],
                "longitude": coords[0],
                "depth_km": coords[2],
                "place": props.get('place'),
                "time": datetime.fromtimestamp(props.get('time')/1000),
                "alert_level": props.get('alert', 'none'),  # green/yellow/orange/red
                "url": props.get('url')
            })
        
        return earthquakes
    
    def assess_earthquake_risk(self, magnitude: float, depth_km: float, distance_km: float) -> Dict:
        """Assess risk based on magnitude, depth, and distance"""
        risk_score = magnitude * (1 - (depth_km / 800))  # Deeper = less surface impact
        risk_score = risk_score * (1 / (1 + distance_km / 50))  # Closer = more impact
        
        if risk_score > 7:
            level = "severe"
            action = "take_shelter_immediately"
        elif risk_score > 5:
            level = "high"
            action = "take_shelter"
        elif risk_score > 3:
            level = "moderate"
            action = "stay_alert"
        else:
            level = "low"
            action = "monitor"
        
        return {
            "risk_score": round(risk_score, 2),
            "level": level,
            "action": action
        }
```

### Satellite & Real-time Service

```python
# services/satellite_service.py
import aiohttp
from typing import Dict, List

class SatelliteService:
    def __init__(self):
        # NASA GIBS for satellite imagery
        self.nasa_gibs_base = "https://map1.vis.earthdata.nasa.gov/wmts-webmerc"
        
        # Copernicus for European data
        self.copernicus_base = "https://scihub.copernicus.eu/dhus"
    
    async def get_satellite_tile(self, lat: float, lon: float, zoom: int = 4) -> Dict:
        """Get satellite imagery tile URL for location"""
        # WMTS tile URL format
        tile_url = f"{self.nasa_gibs_base}/MODIS_Aqua_CorrectedReflectance_TrueColor/default//GoogleMapsCompatible_Level8/{{z}}/{{y}}/{{x}}.jpg"
        
        return {
            "tile_url": tile_url,
            "latitude": lat,
            "longitude": lon,
            "zoom": zoom,
            "timestamp": datetime.now().isoformat()
        }
    
    async def get_ndma_alert_status(self) -> Dict:
        """Get current alerts from NDMA SACHET portal"""
        # NDMA provides RSS feed
        sachet_url = "https://sachet.ndma.gov.in/RSS/feed"
        
        async with aiohttp.ClientSession() as session:
            async with session.get(sachet_url) as resp:
                # Parse RSS feed
                return {
                    "status": "ok" if resp.status == 200 else "error",
                    "source": "NDMA SACHET"
                }
```

---

## Phase 3: WhatsApp Integration Setup

### Step 1: Register WhatsApp Business Account

**Option A: Using Twilio (Easier for startups)**

```python
# services/notification_service.py
from twilio.rest import Client
import os

class NotificationService:
    def __init__(self):
        self.account_sid = os.getenv("TWILIO_ACCOUNT_SID")
        self.auth_token = os.getenv("TWILIO_AUTH_TOKEN")
        self.whatsapp_from = "whatsapp:+1234567890"  # Your Twilio WhatsApp number
        self.client = Client(self.account_sid, self.auth_token)
    
    async def send_whatsapp_alert(self, phone_number: str, alert: Dict):
        """Send disaster alert via WhatsApp"""
        message = self._format_alert_message(alert)
        
        try:
            msg = self.client.messages.create(
                from_=self.whatsapp_from,
                to=f"whatsapp:+91{phone_number}",  # India format
                body=message
            )
            return {
                "success": True,
                "message_id": msg.sid,
                "status": msg.status
            }
        except Exception as e:
            return {"success": False, "error": str(e)}
    
    def _format_alert_message(self, alert: Dict) -> str:
        """Format alert message for WhatsApp"""
        message = f"""
🚨 DISASTER ALERT 🚨

Type: {alert['type']}
Severity: {alert['severity']}
Location: {alert['location']}

Details: {alert['description']}

Safety Instructions:
{alert['instructions']}

Timestamp: {alert['timestamp']}
        """
        return message.strip()
```

**Option B: Using Official WhatsApp Business API**

```python
# For production, use official API
# https://developers.facebook.com/docs/whatsapp/cloud-api/get-started

class WhatsAppBusinessService:
    def __init__(self):
        self.api_version = "v19.0"
        self.phone_number_id = os.getenv("WHATSAPP_PHONE_NUMBER_ID")
        self.business_account_id = os.getenv("WHATSAPP_BUSINESS_ACCOUNT_ID")
        self.access_token = os.getenv("WHATSAPP_ACCESS_TOKEN")
    
    async def send_message(self, recipient_phone: str, message_text: str):
        """Send message via official WhatsApp API"""
        url = f"https://graph.instagram.com/{self.api_version}/{self.phone_number_id}/messages"
        
        headers = {
            "Authorization": f"Bearer {self.access_token}",
            "Content-Type": "application/json"
        }
        
        payload = {
            "messaging_product": "whatsapp",
            "recipient_type": "individual",
            "to": f"91{recipient_phone}",
            "type": "text",
            "text": {"body": message_text}
        }
        
        async with aiohttp.ClientSession() as session:
            async with session.post(url, json=payload, headers=headers) as resp:
                return await resp.json()
```

---

## Phase 4: Geolocation & Disaster Zone Mapping

```python
# utils/geo_utils.py
from math import radians, cos, sin, asin, sqrt
from typing import List, Tuple

class GeoUtils:
    @staticmethod
    def distance_between_points(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
        """Calculate distance in km between two coordinates (Haversine formula)"""
        lon1, lat1, lon2, lat2 = map(radians, [lon1, lat1, lon2, lat2])
        
        dlon = lon2 - lon1
        dlat = lat2 - lat1
        a = sin(dlat/2)**2 + cos(lat1) * cos(lat2) * sin(dlon/2)**2
        c = 2 * asin(sqrt(a))
        km = 6371 * c
        return km
    
    @staticmethod
    def is_location_in_danger_zone(user_lat: float, user_lon: float, 
                                   event_lat: float, event_lon: float, 
                                   radius_km: float = 50) -> bool:
        """Check if user location is within danger zone"""
        distance = GeoUtils.distance_between_points(user_lat, user_lon, event_lat, event_lon)
        return distance <= radius_km
    
    @staticmethod
    def get_nearest_safe_zone(user_lat: float, user_lon: float) -> Dict:
        """Get nearest safe zone/shelter (integrate with local services)"""
        # This would integrate with local shelter database
        return {
            "name": "Community Center Name",
            "latitude": 12.9789,
            "longitude": 77.5901,
            "distance_km": 2.5,
            "capacity": 500,
            "contact": "+91-XXXXXXXXXX"
        }
```

---

## Phase 5: Main Application & Scheduler

```python
# main.py
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from datetime import datetime
import asyncio

app = FastAPI(title="Disaster Alert System")

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

scheduler = AsyncIOScheduler()

# Initialize services
weather_service = WeatherService()
earthquake_service = EarthquakeService()
satellite_service = SatelliteService()
notification_service = NotificationService()

# User locations database (replace with real DB)
user_locations = {
    "user_123": {
        "phone": "9876543210",
        "home": {"lat": 12.9716, "lon": 77.5946},
        "workplace": {"lat": 12.9352, "lon": 77.6245},
        "locations": []
    }
}

# Active alerts database
active_alerts = []

@app.on_event("startup")
async def startup_event():
    """Initialize scheduler on app startup"""
    scheduler.start()
    
    # Schedule monitoring every 5 minutes
    scheduler.add_job(
        monitor_all_disasters,
        "interval",
        minutes=5,
        id="disaster_monitor"
    )
    print("✓ Disaster monitoring scheduler started")

@app.post("/user/register")
async def register_user(user_data: Dict):
    """Register user with locations"""
    user_id = user_data.get("user_id")
    phone = user_data.get("phone")
    
    user_locations[user_id] = {
        "phone": phone,
        "home": user_data.get("home_location"),
        "workplace": user_data.get("workplace_location"),
        "frequent_locations": user_data.get("frequent_locations", [])
    }
    
    return {"status": "registered", "user_id": user_id}

@app.get("/alerts/active")
async def get_active_alerts():
    """Get current active disaster alerts"""
    return {"alerts": active_alerts}

async def monitor_all_disasters():
    """
    Main monitoring function - runs every 5 minutes
    Checks: Weather + IMD, Earthquakes, Satellite data
    """
    print(f"[{datetime.now()}] Starting disaster monitoring...")
    
    try:
        # Check all users and their locations
        for user_id, user_info in user_locations.items():
            locations_to_check = [
                user_info.get("home"),
                user_info.get("workplace")
            ] + user_info.get("frequent_locations", [])
            
            for location in locations_to_check:
                if not location:
                    continue
                
                # Check weather alerts
                weather_data = await weather_service.get_open_meteo_forecast(
                    location["lat"], location["lon"]
                )
                
                # Check earthquakes
                earthquakes = await earthquake_service.get_recent_earthquakes(
                    location["lat"], location["lon"]
                )
                
                # Check for danger
                alerts = []
                
                # Weather alerts
                weather_alert = await check_weather_alert(weather_data, location)
                if weather_alert:
                    alerts.append(weather_alert)
                
                # Earthquake alerts
                for eq in earthquakes:
                    if eq["alert_level"] != "none":
                        eq_alert = await check_earthquake_alert(eq, location)
                        if eq_alert:
                            alerts.append(eq_alert)
                
                # Send alerts to user
                for alert in alerts:
                    await notification_service.send_whatsapp_alert(
                        user_info["phone"],
                        alert
                    )
                    active_alerts.append(alert)
        
        print(f"✓ Monitoring completed. Alerts sent: {len(active_alerts)}")
    
    except Exception as e:
        print(f"✗ Monitoring error: {e}")

async def check_weather_alert(weather_data: Dict, location: Dict) -> Dict:
    """Evaluate weather data and create alert if needed"""
    try:
        current = weather_data.get("current", {})
        temp = current.get("temperature")
        
        # Simple example: Alert if very hot
        if temp > 45:
            return {
                "type": "Extreme Heat",
                "severity": "High",
                "location": f"{location['lat']}, {location['lon']}",
                "description": f"Temperature reached {temp}°C - Extreme heat alert",
                "instructions": "Stay indoors, drink water, avoid direct sunlight",
                "timestamp": datetime.now().isoformat()
            }
    except Exception as e:
        print(f"Weather check error: {e}")
    
    return None

async def check_earthquake_alert(earthquake: Dict, location: Dict) -> Dict:
    """Evaluate earthquake data and create alert if needed"""
    try:
        distance = GeoUtils.distance_between_points(
            location["lat"], location["lon"],
            earthquake["latitude"], earthquake["longitude"]
        )
        
        risk_assessment = earthquake_service.assess_earthquake_risk(
            earthquake["magnitude"],
            earthquake["depth_km"],
            distance
        )
        
        if risk_assessment["level"] != "low":
            return {
                "type": "Earthquake",
                "severity": risk_assessment["level"].title(),
                "location": earthquake["place"],
                "description": f"Magnitude {earthquake['magnitude']} earthquake detected {distance:.1f}km away",
                "instructions": risk_assessment["action"],
                "timestamp": earthquake["time"].isoformat()
            }
    except Exception as e:
        print(f"Earthquake check error: {e}")
    
    return None

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
```

---

## Phase 6: Environment Configuration

```
# .env file
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_WHATSAPP_NUMBER=+1234567890

# OR Official WhatsApp API
WHATSAPP_BUSINESS_ACCOUNT_ID=your_business_id
WHATSAPP_PHONE_NUMBER_ID=your_phone_id
WHATSAPP_ACCESS_TOKEN=your_access_token

DATABASE_URL=sqlite:///./disaster_alerts.db
LOG_LEVEL=INFO
ALERT_CHECK_INTERVAL=5  # minutes
```

---

## Summary of FREE APIs

| Service | API | Free Tier | Key Required | Updates |
|---------|-----|-----------|-------------|---------|
| **Weather** | Open-Meteo | Unlimited | No | Hourly |
| **Weather Warnings** | IMD (India) | Unlimited | No | Real-time |
| **Earthquakes** | USGS | Unlimited | No | Real-time |
| **Satellite** | NASA GIBS | Unlimited | No | Daily |
| **Disaster Alerts** | NDMA SACHET | RSS Feed | No | Real-time |
| **Notifications** | Twilio (Trial) | 50 messages | Yes (Free Trial) | Instant |

---

## Deployment Checklist

- [ ] All 5 API tests pass
- [ ] User registration endpoint working
- [ ] Scheduler running every 5 minutes
- [ ] WhatsApp notifications sending successfully
- [ ] Alerts database populated
- [ ] Geolocation calculations accurate
- [ ] Satellite map rendering correctly
- [ ] Error handling implemented
- [ ] Logging configured
- [ ] Load testing completed

**Next Steps:**
1. Deploy to AWS Lambda / Railway / Render (all have free tiers)
2. Set up database (PostgreSQL or Firebase)
3. Build frontend React/Flutter app
4. Implement real-time WebSocket updates
