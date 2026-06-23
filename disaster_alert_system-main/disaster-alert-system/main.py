from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from apscheduler.schedulers.asyncio import AsyncIOScheduler
import os
from dotenv import load_dotenv

load_dotenv()
from contextlib import asynccontextmanager
from datetime import datetime
from typing import Dict, List, Optional
import asyncio

from services.weather_service import WeatherService
from services.earthquake_service import EarthquakeService
from services.notification_service import NotificationService
from services.sms_service import SmsService
from services.cyclone_service import CycloneService
from utils.geo_utils import GeoUtils

from services.precaution_service import PrecautionService

from sqlalchemy.orm import Session
from database import engine, Base, get_db, SessionLocal
from models import User
from fastapi import Depends, status, Header
from pydantic import BaseModel
from datetime import timedelta

# Initialize services
weather_service = WeatherService()
earthquake_service = EarthquakeService()
notification_service = NotificationService()
sms_service = SmsService()
cyclone_service = CycloneService()
precaution_service = PrecautionService()

from services.telegram_service import TelegramService
telegram_service = TelegramService()

# Create DB tables
Base.metadata.create_all(bind=engine)

# In-memory storage for active alerts and history (User locations now in DB)
active_alerts = []
alert_history = [] # Store history of all sent alerts

async def poll_telegram_updates():
    """Background task to poll Telegram for /start commands"""
    while True:
        try:
            await telegram_service.poll_updates()
        except Exception as e:
            print(f"Telegram Polling Error: {e}")
        # Poll every 2 seconds
        await asyncio.sleep(2)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    disable_monitoring = os.getenv("DISABLE_MONITORING", "false").lower() == "true"
    
    # Start Telegram Polling (Always run unless specifically disabled, but here we run it)
    asyncio.create_task(poll_telegram_updates())
    
    if not disable_monitoring:
        scheduler = AsyncIOScheduler()
        scheduler.add_job(monitor_all_disasters_db, "interval", minutes=5)
        scheduler.start()
        print("✓ Disaster monitoring scheduler started")
        try:
            yield
        finally:
            scheduler.shutdown()
    else:
        print("⚠️ Disaster monitoring disabled via DISABLE_MONITORING=true")
        yield

app = FastAPI(title="Disaster Alert System", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    """Root endpoint to verify API status"""
    return {
        "status": "online", 
        "message": "Disaster Alert API is running 🚀",
        "instruction": "Please open http://localhost:3005 to use the Dashboard.",
        "docs": "See README.md for setup instructions."
    }

@app.post("/auth/create-profile")
async def create_profile(user_data: Dict, db: Session = Depends(get_db)):
    """
    Create user profile in public.users table after Supabase Auth signup.
    Called by frontend to bypass RLS.
    """
    user_id = user_data.get("id")
    email = user_data.get("email")
    print(f"📝 Received create_profile request for: {email} ({user_id})")
    
    if not user_id or not email:
        raise HTTPException(status_code=400, detail="User ID and Email required")
        
    # Check if exists
    if db.query(User).filter(User.id == user_id).first():
        return {"message": "User profile already exists"}
        
    new_user = User(
        id=user_id,
        email=email,
        full_name=user_data.get("full_name"),
        phone=user_data.get("phone"),
        home_location=user_data.get("home_location"),
        workplace_location=user_data.get("workplace_location"),
        frequent_locations=user_data.get("frequent_locations", []),
        messaging_ids=user_data.get("messaging_ids", {})
    )
    db.add(new_user)
    db.commit()
    
    # Trigger immediate checks
    home_loc = user_data.get("home_location")
    if home_loc:
        asyncio.create_task(check_and_alert_new_user(email, home_loc))
        
    return {"status": "success", "user": {"email": email}}

class LoginCheckRequest(BaseModel):
    email: str

@app.post("/auth/login-check")
async def check_login_status(request: LoginCheckRequest, db: Session = Depends(get_db)):
    """
    Trigger risk check when user logs in.
    """
    print(f"🔄 Login check triggered for: {request.email}")
    user = db.query(User).filter(User.email == request.email).first()
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    if user.home_location:
         # Re-run the standard risk check/safe notification logic
         asyncio.create_task(check_and_alert_new_user(user.email, user.home_location))
         return {"status": "success", "message": "Risk check initiated"}
    
    return {"status": "skipped", "message": "No home location found"}

ADMIN_SECRET = os.getenv("ADMIN_SECRET", "2004")


@app.get("/admin/users")
async def get_all_users(x_admin_secret: str = Header(None), db: Session = Depends(get_db)):
    """
    Get all registered users. Protected by simple secret header.
    """
    if x_admin_secret != ADMIN_SECRET:
        raise HTTPException(status_code=401, detail="Unauthorized")
        
    users = db.query(User).all()
    return {"users": users}

@app.delete("/admin/users/{user_id}")
async def delete_user(user_id: str, x_admin_secret: str = Header(None), db: Session = Depends(get_db)):
    """
    Delete a user by ID.
    """
    if x_admin_secret != ADMIN_SECRET:
        raise HTTPException(status_code=401, detail="Unauthorized")
        
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    db.delete(user)
    db.commit()
    return {"status": "success", "message": "User deleted"}

class AlertTriggerRequest(BaseModel):
    type: str
    severity: str
    description: str
    instructions: str
    target_location: str = None  # Optional target location

@app.post("/admin/trigger-alert")
async def trigger_manual_alert(request: AlertTriggerRequest, x_admin_secret: str = Header(None), db: Session = Depends(get_db)):
    """
    Trigger an alert to ALL users or filtered by location.
    """
    if x_admin_secret != ADMIN_SECRET:
        raise HTTPException(status_code=401, detail="Unauthorized")
        
    all_users = db.query(User).all()
    users_to_alert = []
    
    # Filter users based on location if provided
    if request.target_location and request.target_location.strip():
        target = request.target_location.lower().strip()
        for user in all_users:
            if not user.home_location:
                continue
                
            # Check city or address
            user_city = user.home_location.get("city", "").lower()
            user_address = user.home_location.get("address", "").lower()
            
            if target in user_city or target in user_address:
                users_to_alert.append(user)
    else:
        # No target specified, broadcast to ALL
        users_to_alert = all_users
    
    count = 0
    
    for user in users_to_alert:
        # Construct alert data
        import uuid
        alert_data = {
            "id": str(uuid.uuid4()),
            "type": request.type,
            "severity": request.severity,
            "description": request.description,
            "instructions": request.instructions,
            "timestamp": datetime.now().isoformat(),
            "user_email": user.email,
            "location_coords": user.home_location or {"lat": 0, "lon": 0, "name": "Unknown"}
        }
        
        # Trigger alert (Email + SMS)
        # We reuse the existing trigger logic but bypass the risk check
        
        location_name = user.home_location.get("city") or user.home_location.get("name") or "Unknown Location"
        if request.target_location:
             # If target location was specified in admin, use that for clarity? 
             # Or still use user's specific location? 
             # Better to use user's location so they know it implies THEM.
             pass

        # 1. Store in history
        active_alerts.append(alert_data)
        alert_history.append(alert_data)
        
        # 2. Send Email
        asyncio.create_task(send_alert_email(user.email, alert_data, location_name))
        
        # 3. Send SMS
        if user.phone:
            sms_message = f"🚨 {request.severity} {request.type} Alert in {location_name}! {request.description} - DisasterAlert"
            asyncio.create_task(sms_service.send_alert([user.phone], sms_message))

        # 4. Send Telegram
        if user.messaging_ids and "telegram" in user.messaging_ids:
            tg_msg = f"<b>🚨 {request.severity} {request.type} Alert in {location_name}!</b>\n\n{request.description}\n\n{request.instructions}"
            asyncio.create_task(telegram_service.send_alert(user.messaging_ids["telegram"], tg_msg))
            
        count += 1
        
    return {"status": "success", "message": f"Alert triggered for {count} users"}

async def send_alert_email(user_email: str, alert_data: Dict, location_name: str):
    """Wrapper to run synchronous email sending in a thread"""
    try:
        # Run the synchronous send_email_alert in a separate thread
        loop = asyncio.get_running_loop()
        await loop.run_in_executor(
            None, 
            notification_service.send_email_alert, 
            user_email, 
            alert_data,
            location_name
        )
    except Exception as e:
        print(f"Error sending email: {e}")



@app.get("/weather/advice")
async def get_weather_advice(lat: float, lon: float):
    """Get daily advice for a location"""
    advice = await weather_service.get_daily_advice(lat, lon)
    return {"advice": advice}

@app.get("/weather/major-cities")
async def get_major_cities_weather():
    """Get weather/AQI for major Indian cities"""
    cities = [
        {"name": "Delhi", "lat": 28.6139, "lon": 77.2090},
        {"name": "Mumbai", "lat": 19.0760, "lon": 72.8777},
        {"name": "Bangalore", "lat": 12.9716, "lon": 77.5946},
        {"name": "Chennai", "lat": 13.0827, "lon": 80.2707},
        {"name": "Kolkata", "lat": 22.5726, "lon": 88.3639},
        {"name": "Hyderabad", "lat": 17.3850, "lon": 78.4867}
    ]
    
    tasks = []
    for city in cities:
        tasks.append(weather_service.get_current_weather_summary(city["lat"], city["lon"]))
    
    results = await asyncio.gather(*tasks)
    
    city_data = []
    for i, city in enumerate(cities):
        summary = results[i]
        
        city_data.append({
            "name": city["name"],
            "lat": city["lat"],
            "lon": city["lon"],
            "temp": summary["temp"],
            "weather": summary["weather"],
            "aqi": summary["aqi"],
            "hasAlert": summary["hasAlert"]
        })
        
    return {"cities": city_data}

@app.get("/alerts/active")
async def get_active_alerts(lat: Optional[float] = None, lon: Optional[float] = None):
    """Get active alerts. If lat/lon provided, calculate risks for that location."""
    if lat is not None and lon is not None:
        dynamic_alerts = []
        
        # 1. Check Weather & AQI
        try:
            weather_risk = await weather_service.check_current_risks(lat, lon)
            if weather_risk: 
                # Ensure ID for frontend keys
                import uuid
                weather_risk["id"] = str(uuid.uuid4())
                dynamic_alerts.append(weather_risk)
        except Exception as e:
            print(f"Error checking weather: {e}")

        # 2. Check Earthquakes
        try:
            earthquakes = await earthquake_service.get_recent_earthquakes(lat, lon)
            for eq in earthquakes:
                distance = GeoUtils.distance_between_points(lat, lon, eq["latitude"], eq["longitude"])
                risk = earthquake_service.assess_risk(eq, distance)
                if risk: 
                    import uuid
                    risk["id"] = str(uuid.uuid4())
                    dynamic_alerts.append(risk)
        except Exception as e:
            print(f"Error checking earthquakes: {e}")

        # 3. Check Cyclones
        try:
            cyclone_risk = cyclone_service.assess_risk(lat, lon)
            if cyclone_risk: 
                import uuid
                cyclone_risk["id"] = str(uuid.uuid4())
                dynamic_alerts.append(cyclone_risk)
        except Exception as e:
            print(f"Error checking cyclones: {e}")
            
        return {"alerts": dynamic_alerts}
        
    return {"alerts": active_alerts}

@app.get("/alerts/filter")
async def filter_alerts(category: str):
    """
    Scan all major cities for a specific disaster category.
    Returns a list of alerts for cities that match the category.
    """
    from utils.cities import MAJOR_CITIES
    import uuid
    
    filtered_alerts = []
    category = category.lower()
    
    print(f"🔍 Scanning {len(MAJOR_CITIES)} cities for category: {category}")
    
    # Limit scan to top 20 for performance if needed, but let's try all
    # We will use asyncio.gather for parallel execution to make it fast
    
    tasks = []
    
    async def check_city(city):
        lat, lon = city["lat"], city["lon"]
        city_name = city["name"]
        
        try:
            if category == "cyclone":
                risk = cyclone_service.assess_risk(lat, lon)
                if risk:
                    risk["id"] = str(uuid.uuid4())
                    risk["city"] = city_name 
                    risk["title"] = f"Cyclone Alert in {city_name}"
                    risk["lat"] = lat
                    risk["lon"] = lon
                    return risk
                    
            elif category == "aqi":
                # Only check AQI
                aqi_data = await weather_service.get_air_quality(lat, lon)
                if "current" in aqi_data:
                    us_aqi = aqi_data["current"].get("us_aqi", 0)
                    if us_aqi > 150: # Only return if actually unhealthy
                        return {
                            "id": str(uuid.uuid4()),
                            "type": "Poor Air Quality",
                            "severity": "High" if us_aqi > 200 else "Medium",
                            "description": f"AQI is {us_aqi} in {city_name}.",
                            "instructions": "Wear a mask.",
                            "city": city_name,
                            "title": f"High AQI in {city_name}",
                            "lat": lat,
                            "lon": lon
                        }
                        
            elif category == "flood" or category == "rain":
                # Check for Heavy Rain
                weather = await weather_service.get_open_meteo_forecast(lat, lon)
                if "current" in weather:
                    code = weather["current"].get("weather_code", 0)
                    precip = weather["current"].get("precipitation", 0)
                    
                    # Codes for heavy rain/storm
                    if (60 <= code <= 69) or (80 <= code <= 99) or precip > 5:
                        return {
                            "id": str(uuid.uuid4()),
                            "type": "Heavy Rain / Flood Risk",
                            "severity": "Medium",
                            "description": f"Heavy rain detected in {city_name}.",
                            "instructions": "Avoid low-lying areas.",
                            "city": city_name,
                            "title": f"Rain Alert in {city_name}",
                            "lat": lat,
                            "lon": lon
                        }
                        
            elif category == "earthquake":
                # Check for earthquakes near the city
                # We fetch quakes once for the region to avoid spamming USGS, 
                # but here we are inside a loop per city. 
                # Optimization: Fetch ONCE outside loop? 
                # For now, let's use the service's method which is per-location, 
                # BUT we should probably optimize this in a real app.
                # Given the constraints, let's do a check with a large radius for each city 
                # OR better: The user asked for "context load dynamically".
                
                # Let's check for quakes within 300km of the city
                quakes = await earthquake_service.get_recent_earthquakes(lat, lon, radius_km=300)
                if quakes:
                    # Find the strongest one
                    strongest = max(quakes, key=lambda x: x['magnitude'])
                    if strongest['magnitude'] >= 4.0:
                         return {
                            "id": str(uuid.uuid4()),
                            "type": "Earthquake",
                            "severity": "High" if strongest['magnitude'] >= 6.0 else "Medium",
                            "description": f"Mag {strongest['magnitude']} earthquake detected {strongest['place']}.",
                            "instructions": "Drop, Cover, and Hold On.",
                            "city": city_name,
                            "title": f"Earthquake near {city_name}",
                            "lat": lat,
                            "lon": lon
                        }
                        
        except Exception as e:
            print(f"Error checking {city_name}: {e}")
            
        return None

    # Create tasks for all cities
    for city in MAJOR_CITIES:
        tasks.append(check_city(city))
        
    # Run all checks in parallel
    results = await asyncio.gather(*tasks)
    
    # Filter out None results
    filtered_alerts = [r for r in results if r is not None]
    
    # Sort by severity (High first)
    filtered_alerts.sort(key=lambda x: 1 if x["severity"] == "High" else 2)
    
    return {"alerts": filtered_alerts}

@app.get("/user/{user_id}/history")
async def get_user_alert_history(user_id: str):
    """Get alert history for a specific user"""
    user_history = [alert for alert in alert_history if alert.get("user_email") == user_id]
    # Sort by timestamp descending
    user_history.sort(key=lambda x: x.get("timestamp", ""), reverse=True)
    return {"history": user_history}

@app.get("/system/stats")
async def get_system_stats():
    """Get real-time system statistics"""
    return {
        "active_alerts": len(active_alerts),
        "monitored_cities": 6, # Currently fixed to major cities
        "status": "Online"
    }



async def monitor_all_disasters_db():
    """Main monitoring function using DB"""
    print(f"[{datetime.now()}] Starting disaster monitoring...")
    
    db = SessionLocal()
    try:
        users = db.query(User).all()
        for user in users:
            locations_to_check = [
                user.home_location,
                user.workplace_location
            ] + (user.frequent_locations or [])
            
            for location in locations_to_check:
                if not location:
                    continue
                
                lat, lon = location["lat"], location["lon"]
                
                # 1. Check Weather & AQI
                risk = await weather_service.check_current_risks(lat, lon)
                if risk:
                    await trigger_alert(user.email, risk, location)

                # 2. Check Earthquakes
                earthquakes = await earthquake_service.get_recent_earthquakes(lat, lon)
                for eq in earthquakes:
                    distance = GeoUtils.distance_between_points(lat, lon, eq["latitude"], eq["longitude"])
                    risk = earthquake_service.assess_risk(eq, distance)
                    if risk:
                        await trigger_alert(user.email, risk, location)

                # 3. Check Cyclones
                cyclone_risk = cyclone_service.assess_risk(lat, lon)
                if cyclone_risk:
                    await trigger_alert(user.email, cyclone_risk, location)
    except Exception as e:
        print(f"Error in monitoring: {e}")
    finally:
        db.close()

async def check_and_alert_new_user(user_email: str, location: Dict):
    """Check for risks immediately after registration"""
    print(f"🔍 Checking immediate risks for new user: {user_email}")
    lat, lon = location["lat"], location["lon"]
    risk_found = False
    
    try:
        # 1. Check Weather & AQI
        risk = await weather_service.check_current_risks(lat, lon)
        if risk:
            await trigger_alert(user_email, risk, location)
            risk_found = True

        # 2. Check Earthquakes
        earthquakes = await earthquake_service.get_recent_earthquakes(lat, lon)
        for eq in earthquakes:
            distance = GeoUtils.distance_between_points(lat, lon, eq["latitude"], eq["longitude"])
            risk = earthquake_service.assess_risk(eq, distance)
            if risk:
                await trigger_alert(user_email, risk, location)
                risk_found = True

        # 3. Check Cyclones
        cyclone_service_check = cyclone_service.assess_risk(lat, lon) # Renamed to avoid confusion with module
        if cyclone_service_check:
             await trigger_alert(user_email, cyclone_service_check, location)
             risk_found = True
             
        # If NO risks found, send SAFE notification
        if not risk_found:
             print(f"✅ No immediate risks found for {user_email}. Sending Safe Notification.")
             await trigger_safe_notification(user_email, location)
                
    except Exception as e:
        print(f"Error in immediate check: {e}")

async def trigger_safe_notification(user_email: str, location: Dict):
    """Send Safe Notification via Email & Telegram"""
    location_name = location.get("name") or location.get("city") or "your location"
    
    # 1. Send Email (Background)
    asyncio.create_task(send_safe_email_task(user_email, location_name))
    
    # 2. Send Telegram (Background)
    db = SessionLocal()
    user = db.query(User).filter(User.email == user_email).first()
    tg_id = None
    if user and user.messaging_ids and "telegram" in user.messaging_ids:
        tg_id = user.messaging_ids["telegram"]
    db.close()
    
    if tg_id:
        tg_msg = f"<b>✅ You are in a Safe Zone</b>\n\nGood news! No active disaster risks were detected at your location: <b>{location_name}</b>.\n\nWe will alert you if the situation changes."
        asyncio.create_task(telegram_service.send_alert(tg_id, tg_msg))

async def send_safe_email_task(user_email: str, location_name: str):
    """Wrapper for thread-safe email sending"""
    try:
        notification_service.send_safe_email_alert(user_email, location_name)
    except Exception as e:
        print(f"Error sending safe email: {e}")

async def trigger_alert(user_email: str, alert_data: Dict, location: Dict) -> Dict:
    """Send alert via Email & SMS and store it"""
    import uuid
    
    # Ensure ID exists
    if "id" not in alert_data:
        alert_data["id"] = str(uuid.uuid4())
        
    alert_data["timestamp"] = datetime.now().isoformat()
    alert_data["user_email"] = user_email
    alert_data["location_coords"] = location
    
    # 1. Generate Content
    # HTML for Email
    alert_data["instructions"] = precaution_service.get_precautions(alert_data["type"], alert_data["severity"])
    # Text for SMS
    sms_text_instructions = precaution_service.get_precautions_text(alert_data["type"], alert_data["severity"])
    
    # 2. Store in Active Alerts & History
    active_alerts.append(alert_data)
    alert_history.append(alert_data) # Add to history
    
    print(f"🚨 TRIGGERING ALERT for {user_email}: {alert_data['type']} (ID: {alert_data['id']})")
    
    # 3. Send Email (Background)
    location_name = location.get("name") or location.get("city") or "your location"
    asyncio.create_task(send_alert_email(user_email, alert_data, location_name))
    
    # 4. Send SMS (Background)
    # Fetch user phone from DB
    db = SessionLocal()
    user = db.query(User).filter(User.email == user_email).first()
    phone = user.phone if user else None
    db.close()

    if phone:
        # Construct SMS Message
        # "🚨 High AQI Alert in Home! Wear N95 mask. - DisasterAlert"
        sms_message = f"🚨 {alert_data['severity']} {alert_data['type']} Alert in {location_name}! {sms_text_instructions} - DisasterAlert"
        
        print(f"📱 Sending SMS to {phone}: {sms_message}")
        asyncio.create_task(sms_service.send_alert([phone], sms_message))
    else:
        print(f"⚠️ No phone number found for {user_email}, skipping SMS.")

    # 5. Send Telegram (Background)
    # Re-fetch user to be sure (already have it above but let's be safe or reuse)
    if user and user.messaging_ids and "telegram" in user.messaging_ids:
        tg_id = user.messaging_ids["telegram"]
        tg_msg = f"<b>🚨 {alert_data['severity']} {alert_data['type']} Alert in {location_name}!</b>\n\n{alert_data['description']}\n\n<i>{sms_text_instructions}</i>"
        print(f"✈️ Sending Telegram to {tg_id}")
        asyncio.create_task(telegram_service.send_alert(tg_id, tg_msg))
        
    return alert_data

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
