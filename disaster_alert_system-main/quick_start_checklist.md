# ⚡ QUICK START CHECKLIST - START HERE

## 🟢 PHASE 1: TODAY (3-4 Hours)

### Prerequisites (30 mins)
```bash
□ Python 3.8+ installed: python --version
□ pip installed: pip --version
□ Git installed: git --version
□ Postman downloaded (optional): postman.com
```

### Environment Setup (30 mins)
```bash
□ mkdir disaster-alert-system && cd disaster-alert-system
□ python -m venv venv
□ source venv/bin/activate  # On Windows: venv\Scripts\activate
□ pip install fastapi uvicorn requests aiohttp python-dotenv apscheduler twilio
```

### API Validation (2 hours)
**Copy all 5 test files from `api_testing_guide.md`**

```bash
□ Create test_1_weather.py
□ Create test_2_earthquake.py
□ Create test_3_imd_warnings.py
□ Create test_4_imd_current.py
□ Create test_5_ndma.py
□ Create run_all_tests.py
```

**Run tests:**
```bash
□ python run_all_tests.py
```

**Expected output:**
```
✅ SUCCESS - Weather API Working
✅ SUCCESS - Earthquake API Working
✅ SUCCESS - IMD Warnings Working
✅ SUCCESS - IMD Current Weather Working
✅ SUCCESS - NDMA SACHET Portal Accessible

RESULTS: 5 passed, 0 failed
✅ ALL TESTS PASSED! Ready to proceed with development.
```

**🛑 STOP HERE UNTIL ALL 5 TESTS PASS**

---

## 🟡 PHASE 2: DAYS 2-3 (Backend Development)

### Project Structure (30 mins)
```
disaster-alert-system/
├── config/
│   ├── __init__.py
│   └── settings.py
├── services/
│   ├── __init__.py
│   ├── weather_service.py
│   ├── earthquake_service.py
│   └── notification_service.py
├── utils/
│   ├── __init__.py
│   └── geo_utils.py
├── test_*.py (from Phase 1)
├── main.py
├── requirements.txt
└── .env
```

### Services Implementation (4 hours)
```bash
□ Implement weather_service.py
  - get_open_meteo_forecast()
  - get_imd_warnings()
  - interpret_warning_level()

□ Implement earthquake_service.py
  - get_recent_earthquakes()
  - assess_earthquake_risk()

□ Implement geo_utils.py
  - distance_between_points() [Haversine formula]
  - is_location_in_danger_zone()
```

### Unit Testing Services (1 hour)
```bash
□ Test weather_service with mock data
□ Test earthquake_service with sample GeoJSON
□ Test geo_utils calculations
□ All service tests should pass
```

---

## 🟠 PHASE 3: DAY 4 (WhatsApp Integration)

### Twilio Setup (45 mins)
```bash
□ Sign up at https://www.twilio.com (free trial)
□ Get Account SID from dashboard
□ Get Auth Token from dashboard
□ Enable WhatsApp Sandbox
□ Get WhatsApp number (e.g., +1234567890)
```

### Environment Configuration (15 mins)
```bash
□ Create .env file:

TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_token_here
WHATSAPP_NUMBER=+1234567890
DATABASE_URL=sqlite:///./alerts.db
```

### WhatsApp Service (1.5 hours)
```bash
□ Create services/notification_service.py
□ Implement send_whatsapp_alert()
□ Implement message formatting
□ Test sending 1 message successfully
```

### First Alert Test (30 mins)
```python
□ Run manual test:

from services.notification_service import NotificationService

service = NotificationService()
result = service.send_whatsapp_alert(
    "9876543210",  # Your number
    {
        "type": "Test Alert",
        "severity": "High",
        "location": "Your Location",
        "description": "This is a test",
        "instructions": "Ignore - this is a test alert",
        "timestamp": datetime.now().isoformat()
    }
)
print(result)

□ Check WhatsApp on your phone for message
□ Document response for debugging
```

---

## 🔴 PHASE 4: DAYS 5 (Core Logic)

### Main Application (2 hours)
```bash
□ Create main.py with FastAPI app
□ Implement user registration endpoint
□ Implement GET /alerts/active endpoint
□ Create database models
□ Test endpoints with Postman
```

### Scheduler Implementation (2 hours)
```bash
□ Set up APScheduler
□ Implement monitor_all_disasters() function
□ Add scheduling every 5 minutes
□ Test with mock data
□ Check logs for errors
```

### Complete Alert Flow Test (1 hour)
```bash
□ Register test user with location
□ Manually trigger weather check
□ Manually trigger earthquake check
□ Verify alert created in database
□ Verify WhatsApp message sent
```

---

## 🟢 PHASE 5: DAYS 6-7 (Frontend)

### Mobile App Setup (2 hours)
```bash
□ Choose: React Native OR Flutter
□ Set up project: npx create-react-app OR flutter create

□ Implement screens:
  - User Registration (home/work locations)
  - Real-time Alert Dashboard
  - Settings/Preferences
  - Alert History
```

### API Integration (2 hours)
```bash
□ Connect app to FastAPI backend
□ Test API calls with Postman first
□ Implement location registration
□ Implement alert fetching
□ Test end-to-end
```

### Testing (2 hours)
```bash
□ Test on iOS simulator/device
□ Test on Android simulator/device
□ Test with real WhatsApp notifications
□ Verify responsive design
```

---

## 🚀 PHASE 6: DAY 8 (Deployment)

### Backend Deployment (1.5 hours)
```bash
□ Choose hosting: Railway / Render / AWS
□ Create account and connect GitHub
□ Set environment variables
□ Deploy main.py
□ Test deployed API endpoints
□ Verify database connection
```

### Database Setup (1 hour)
```bash
□ Create PostgreSQL database (or SQLite for testing)
□ Run migrations
□ Test data persistence
□ Set up backups
```

### Production Testing (1.5 hours)
```bash
□ Test with 10 real users
□ Monitor logs for errors
□ Check API response times
□ Verify WhatsApp message delivery
□ Test with real disaster data
```

---

## 📊 VALIDATION CHECKPOINTS

### ✅ After Phase 1
- All 5 API tests pass
- Sample data obtained from each API
- Understand API response formats

### ✅ After Phase 2
- All services tested individually
- Geolocation calculations verified
- Risk assessment algorithms working

### ✅ After Phase 3
- First WhatsApp message received
- Twilio quota understood
- Message formatting correct

### ✅ After Phase 4
- Database storing alerts
- Scheduler running every 5 minutes
- End-to-end alert flow working

### ✅ After Phase 5
- App connects to backend
- Location registration working
- Real-time alerts received

### ✅ After Phase 6
- System running in production
- Alerts sending to real users
- No errors in logs
- Performance acceptable

---

## 🆘 TROUBLESHOOTING

### Test 1 Fails: Weather API
```
Error: Connection timeout
Fix: Check internet, increase timeout to 15s

Error: 404 Not Found
Fix: Verify URL: https://api.open-meteo.com/v1/forecast
```

### Test 2 Fails: USGS Earthquake
```
Error: Empty results
Fix: Normal - no earthquakes in that region recently

Error: Invalid parameter
Fix: Check starttime format: YYYY-MM-DDTHH:MM:SSZ
```

### Test 3 Fails: IMD API
```
Error: 404 Not Found
Fix: Check district ID, use correct API endpoint
Fix: Try IMD API documentation: mausam.imd.gov.in/imd_latest/contents/api.pdf
```

### WhatsApp Not Receiving
```
Error: Twilio account not active
Fix: Verify Account SID and Auth Token

Error: Wrong phone number format
Fix: Use format: +91XXXXXXXXXX for India

Error: 450 error
Fix: Phone not added to Twilio sandbox
```

### Scheduler Not Running
```
Error: scheduler.start() not called
Fix: Add scheduler.start() in @app.on_event("startup")

Error: Function not being called
Fix: Check logs, verify APScheduler initialized
```

---

## 📱 QUICK TEST COMMANDS

```bash
# Test all APIs
python run_all_tests.py

# Test weather service
python -c "from services.weather_service import WeatherService; import asyncio; s = WeatherService(); print(asyncio.run(s.get_open_meteo_forecast(12.9716, 77.5946)))"

# Test WhatsApp
python -c "from services.notification_service import NotificationService; s = NotificationService(); print(s.send_whatsapp_alert('9876543210', {'type': 'Test', ...}))"

# Start server
python main.py

# Test API endpoint
curl http://localhost:8000/alerts/active
```

---

## 💰 BUDGET TRACKER

| Service | Free Limit | Cost After |
|---------|-----------|-----------|
| All APIs | ✅ Unlimited | $0 |
| Twilio | 50 msgs/month | $0.0075/msg |
| Railway | 5GB storage | $5-10/month |
| PostgreSQL | 1GB | $5-15/month |
| Domain | 1st year | $10-12/month |
| **TOTAL PHASE 1-2** | **$0** | **N/A** |
| **TOTAL PHASE 3+** | **$0** | **~$20-35/month** |
| **AT 10K USERS** | - | **~$100-150/month** |

---

## 🎯 SUCCESS INDICATORS

- [ ] 5/5 API tests passing ✅
- [ ] WhatsApp message received ✅
- [ ] Alert generated automatically ✅
- [ ] Database storing data ✅
- [ ] Mobile app retrieving alerts ✅
- [ ] Zero production errors for 24h ✅
- [ ] Response time < 2 seconds ✅
- [ ] All 10 test users getting alerts ✅

---

## 📞 GETTING HELP

**Stuck on API Testing?**
- Check api_testing_guide.md for detailed examples
- Run tests individually to isolate issue
- Use Postman to debug API responses

**Stuck on Backend?**
- Refer to disaster_alert_guide.md Phase 2 section
- Check FastAPI documentation: fastapi.tiangolo.com
- Test services in isolation before integration

**Stuck on WhatsApp?**
- Verify Twilio credentials in .env
- Check Twilio sandbox is enabled
- Review example_whatsapp_setup.py

**Stuck on Deployment?**
- Start with free Railway.app tier
- Use Railway documentation
- Test locally first before deploying

---

## 🚀 NEXT STEP

**RIGHT NOW:**
1. Create project folder
2. Set up virtual environment
3. Install dependencies
4. Copy test files
5. Run: `python run_all_tests.py`

**REPORT BACK WHEN:**
- All 5 tests pass ✅

Then proceed to Phase 2.

---

**You've got everything you need. Let's build this! 💪**
