# 📋 FREE APIs FOR DISASTER MANAGEMENT SYSTEM - QUICK SUMMARY

## ⚡ TL;DR (30 seconds)

| Disaster | Best Free API | Use For | Setup Time |
|----------|----------------|---------|-----------|
| **Earthquakes** | USGS Earthquake API | Magnitude, location, depth in Odisha | 30 min |
| **Cyclones** | RainViewer (+ Static Names) | Position, wind, forecast path, districts affected | 2 hours |
| **Floods** | MOSDAC (ISRO) + Google Flood API | Real-time rainfall alerts + 7-day forecast | 3-4 hours |
| **Air Quality** | OpenWeatherMap AQI | City-level AQI, pollutants, health alerts | 1 hour |
| **Geofencing** | Google Maps + Shapely | Check if user is in affected region | 1.5 hours |
| **Notifications** | Firebase FCM | Push alerts to iOS/Android users | 1-2 hours |
| **Weather** | Open-Meteo | Temperature, wind, precipitation (no auth needed!) | 30 min |

**Total MVP Setup: ~7-10 days | Total Cost: $0/month**

---

## 🗂️ COMPLETE API LIST BY DISASTER TYPE

### 1️⃣ EARTHQUAKE APIs

#### **Primary: USGS Earthquake API** ⭐⭐⭐
```
URL: https://earthquake.usgs.gov/fdsnws/event/1/query
Cost: ✅ FREE (Unlimited, No auth)
Update: Real-time
Region: Global (including India)

Best for MVP? YES - 100%
Why? Fastest, most reliable, no authentication required

Implementation:
GET /query?format=geojson
    &latitude=20.5
    &longitude=86.5
    &maxradiuskm=200
    &minmagnitude=4.0

Response: GeoJSON with magnitude, coordinates, depth, timestamp, alert level
```

#### **Secondary: Earthqua.com** ⭐⭐
```
URL: https://earthqua.com/wp-json/earthquakes/v1/latest
Cost: ✅ FREE (Unlimited, No auth)
Update: Sub-minute (faster than USGS)
Best for: Live dashboard updates
```

---

### 2️⃣ CYCLONE APIs

#### **Primary: RainViewer** ⭐⭐⭐
```
URL: https://api.rainviewer.com/rest/v1/hurricanes/
Cost: ✅ FREE (Unlimited, No auth, Commercial OK)
Update: 5-30 minutes
Coverage: Bay of Bengal, Arabian Sea

Best for MVP? YES - 100%
Why? Real-time, easy to parse JSON, covers India region

Response includes:
- Position (lat, lon)
- Wind speed (km/h)
- Pressure (hPa)
- Category (Saffir-Simpson scale)
- Forecast path (next 5 days)

NOTE: Doesn't include official cyclone names
SOLUTION: Use static WMO name mapping (maintained by you)
```

#### **Cyclone Names Mapping** (You maintain)
```
Static JSON mapping:
{
  "NP202412_FENGAL": "Fengal",
  "NP202501_AMBUD": "Ambud",
  "NP202501_JALADHI": "Jaladhi"
}

Update: When IMD announces new cyclone (~1 min effort per cyclone)
```

---

### 3️⃣ FLOOD APIs

#### **Primary: MOSDAC Heavy Rainfall (ISRO)** ⭐⭐⭐
```
URL: https://mosdac.gov.in/heavyrain/
Cost: ✅ FREE (No auth, Official Government of India)
Update: 30 minutes
Coverage: All of India at 0.1° × 0.1° grid (~11km resolution)
Best for: Real-time rainfall alerts for Odisha

THIS IS INDIA-SPECIFIC! Perfect for your use case!

Implementation: Web scraping (official data feed available on request)
Response: Rainfall in mm, district alerts, timestamp
```

#### **Secondary: Google Flood Forecasting API** ⭐⭐⭐
```
URL: https://developers.google.com/flood-forecasting
Cost: ✅ FREE (But on waitlist)
Update: Multiple times daily
Lead time: 7 days ahead
Coverage: 100+ countries including India

Best for: Advanced 7-day flood forecasting
Response includes:
- Flood risk level (low/medium/high/extreme)
- Confidence percentage
- Inundation maps (exactly which areas will flood)
- Hydrologic forecasts

ACTION: Apply to waitlist NOW! Takes 2-4 weeks to get approved.
https://docs.google.com/forms/d/e/1FAIpQLSe-m7...
```

---

### 4️⃣ AIR QUALITY (AQI) APIs

#### **Primary: OpenWeatherMap AQI** ⭐⭐⭐
```
URL: https://api.openweathermap.org/data/2.5/air_pollution
Cost: ✅ FREE TIER (1000 calls/day)
Update: Hourly
Coverage: Global including India
Auth: Simple API key (instant, free)

Best for MVP? YES - Easy setup, good coverage

Response includes:
- AQI level (0-5: 0=Good, 5=Very Poor)
- Pollutants: PM2.5, PM10, NO2, O3, SO2, CO
- Health recommendations

Setup: 1. Register at openweathermap.org
       2. Get free API key
       3. 1000 calls/day = ~42 calls/hour = manageable
```

#### **Secondary: Google Air Quality API** ⭐⭐
```
URL: https://developers.google.com/maps/documentation/air-quality
Cost: FREE tier available
Resolution: 500m × 500m (better than OpenWeatherMap)
Best for: Higher precision if you need it
```

---

### 5️⃣ DROUGHT MONITORING API

#### **NOAA NESDIS VHI** ⭐
```
URL: https://www.star.nesdis.noaa.gov/data/pub0018/VHPdata4users/
Cost: ✅ FREE
Update: Weekly
Resolution: 0.05° (~5km)
Metric: Vegetation Health Index (VHI)
       VHI < 40 = Drought conditions
       VHI < 20 = Severe drought

Best for: Phase 2 (too complex for MVP)
Implementation: Batch processing of GeoTIFF files
Effort: ~4 hours (Phase 2+)
```

---

### 6️⃣ LOCATION & GEOFENCING

#### **Google Maps Geolocation API** ⭐⭐⭐
```
URL: https://www.googleapis.com/geolocation/v1/geolocate
Cost: FREE TIER (2500 requests/day)
Use for:
1. Geocode user address → get lat/lon
2. Reverse geocode → extract district
3. Create geofences for affected areas
4. Check if user is within disaster polygon

Effort: ~1.5 hours
```

#### **Shapely (Open Source Library)** ⭐⭐⭐
```
Cost: FREE (Python library)
Use for:
1. Create polygon from affected region
2. Check Point-in-Polygon (is user in affected area?)
3. Calculate distance between points
4. Buffer zones around disasters

Installation: pip install shapely
```

---

### 7️⃣ NOTIFICATION API

#### **Firebase Cloud Messaging (FCM)** ⭐⭐⭐
```
URL: N/A (Backend service)
Cost: ✅ FREE (Unlimited notifications!)
Platform: iOS, Android, Web
Update: Instant (<1 second delivery)

Best for: Push notifications to all affected users

Setup: 1. Create Firebase project (free tier)
       2. Initialize FCM in your app
       3. Send notification when disaster detected
       4. No per-message cost!

Features:
- Send to thousands/millions simultaneously
- Deep linking to your app
- Rich notifications with images
- Delivery receipts

Perfect for disaster alerts!
```

---

### 8️⃣ WEATHER API

#### **Open-Meteo** ⭐⭐⭐
```
URL: https://api.open-meteo.com/v1/forecast
Cost: ✅ FREE (Unlimited, NO API KEY!)
Update: Hourly forecasts
Coverage: Global

Best for: Context data (temperature, wind, precipitation)
Why: NO authentication needed! Just make HTTP request.

Response: Hourly and daily forecasts for any location
Usage: Support your earthquake/cyclone/flood alerts with weather data
```

---

## 🎯 RECOMMENDED MVP IMPLEMENTATION PRIORITY

### Week 1: Core (Essential)
```
Day 1-2: Earthquakes (USGS API)
         └─ Detect earthquakes → Store in DB → Alert affected users

Day 3-4: Cyclones (RainViewer + Static Names)
         └─ Track position → Enrich with names → Alert affected users

Day 5-6: Floods (MODSAC scraping)
         └─ Get rainfall data → Alert for heavy rain

Day 7:   Geofencing (Google Maps + Shapely)
         └─ Check if user in affected region
         └─ Trigger appropriate alert
```

### Week 2: Enhancement (Important)
```
Day 1-2: AQI (OpenWeatherMap)
         └─ Add air quality monitoring

Day 3-4: Notifications (Firebase FCM)
         └─ Push alerts to users' phones

Day 5:   Deployment & Testing
         └─ Deploy to Railway
         └─ Set up background tasks
         └─ Test end-to-end
```

### Phase 2: Advanced (Future)
```
- Google Flood API (when approved from waitlist)
- Drought monitoring (NDVI/VHI)
- IMD RSMC scraper (replace RainViewer names)
- Machine learning for alert optimization
```

---

## 📊 COST BREAKDOWN

| Component | MVP Cost | After Scale (1M users) |
|-----------|----------|----------------------|
| USGS Earthquake | $0 | $0 |
| RainViewer | $0 | $0 |
| MODSAC | $0 | $0 |
| OpenWeatherMap | $0 | $5-10 |
| Google Maps | $0-5 | $50-100 |
| Firebase FCM | $0 | $0 |
| Backend (Railway) | $5 | $50-100 |
| Database (Supabase) | $0-10 | $25-100 |
| **TOTAL** | **$5-15/month** | **$130-310/month** |

**Per-user cost at 100K users: ~$1-3 per user per year**

---

## ✅ IMPLEMENTATION CHECKLIST

### Earthquakes
- [ ] Register with USGS (instant)
- [ ] Create query for Odisha region
- [ ] Store earthquakes in DB
- [ ] Create alert logic (magnitude > 4.0)
- [ ] Test with historical data

### Cyclones  
- [ ] Set up RainViewer API calls
- [ ] Create cyclone name mapping JSON
- [ ] Calculate affected districts
- [ ] Create forecast visualization
- [ ] Test alert triggers

### Floods
- [ ] Set up MODSAC scraper
- [ ] Parse rainfall data
- [ ] Create alert thresholds (>50mm = alert)
- [ ] Apply for Google Flood API (waitlist)
- [ ] Test flood alerts

### AQI
- [ ] Register OpenWeatherMap (free tier)
- [ ] Fetch AQI for Odisha cities
- [ ] Create health advisory messages
- [ ] Set AQI thresholds (AQI>200 = alert)

### Geofencing
- [ ] Create Google Maps geolocation
- [ ] Install Shapely library
- [ ] Create district polygons
- [ ] Implement point-in-polygon logic
- [ ] Test geofencing accuracy

### Notifications
- [ ] Create Firebase project
- [ ] Initialize FCM in backend
- [ ] Create notification templates
- [ ] Test FCM delivery
- [ ] Add deep linking to app

### Deployment
- [ ] Set up Railway account
- [ ] Deploy FastAPI backend
- [ ] Set up PostgreSQL (Supabase)
- [ ] Configure environment variables
- [ ] Set up scheduler for API polling
- [ ] Monitor logs and errors

---

## 🚀 QUICK START COMMANDS

```bash
# Clone repo
git clone <your-repo>
cd disaster-management

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install fastapi uvicorn aiohttp shapely geopy firebase-admin sqlalchemy psycopg2-binary

# Create .env file
cat > .env << EOF
USGS_API_ENABLED=true
RAINVIEWER_API_KEY=none  # No key needed
OPENWEATHERMAP_API_KEY=your_key
GOOGLE_API_KEY=your_key
FIREBASE_PROJECT_ID=your_project
DATABASE_URL=postgresql://user:pass@localhost/disaster_db
EOF

# Run locally
uvicorn main:app --reload

# Deploy to Railway
git push railway main
```

---

## 🎓 LEARNING RESOURCES

- USGS API: https://earthquake.usgs.gov/fdsnws/event/1/
- RainViewer: https://www.rainviewer.com/
- OpenWeatherMap: https://openweathermap.org/api
- Firebase FCM: https://firebase.google.com/docs/cloud-messaging
- Shapely: https://shapely.readthedocs.io/
- FastAPI: https://fastapi.tiangolo.com/
- Railway: https://railway.app/docs

---

## ⚠️ IMPORTANT NOTES

1. **Cyclone Names**: RainViewer doesn't provide official names. You manually update the mapping when IMD announces new cyclone.

2. **MODSAC Data**: Official ISRO data available via web portal. For production, contact MODSAC for direct data feed.

3. **Google Flood API**: Apply to waitlist NOW. Approval takes 2-4 weeks.

4. **Rate Limits**: 
   - OpenWeatherMap: 1000 calls/day = 42 calls/hour (enough)
   - Google Maps: 2500 calls/day (enough)

5. **Deployment**: Use Railway free tier for backend. Supabase free tier for DB.

---

## 💡 PRO TIPS

✅ Cache API responses to avoid hitting rate limits
✅ Use background tasks (APScheduler) for periodic data fetching
✅ Store all events in database for history & analytics
✅ Test with historical disaster data (not just real-time)
✅ Set up monitoring/alerts for system failures
✅ Use database indexes on location fields for fast queries
✅ Create admin dashboard to monitor all disasters
✅ Track notification delivery for analytics

---

**You're all set! Start building! 🚀**
