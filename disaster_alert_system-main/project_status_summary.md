# Project Status Summary & Operational Guide

## 1. Recent Enhancements (Real-time & Interactive Features)

### Frontend (Next.js)
- **Interactive Stats**: The `StatsOverview` component now supports clicking on "Active Alerts" and "Monitored Cities" to open a detailed Dialog view.
- **Map Interactions**: 
  - Enabled scroll wheel zoom.
  - Added `MapClickHandler` to allow users to set their location by clicking on the map.
  - Added a visual `UserMarker` (📍) that appears at the detected or selected location.
- **Registration Flow**: 
  - Now handles immediate alert responses from the backend.
  - Displays a "Safety Precautions" dialog if a risk is detected immediately upon registration.
  - Auto-fills address details when the map is clicked (reverse geocoding).

### Backend (FastAPI)
- **Immediate Risk Check**: The `/user/register` endpoint now triggers an immediate synchronous check for weather and AQI risks using `check_current_risks`.
- **Precaution System**: Integrated `PrecautionService` to generate specific safety instructions based on the alert type and severity.
- **Enhanced Weather Service**: Added `check_current_risks` to evaluate temperature, wind, storms, and AQI against safety thresholds.

## 2. System Architecture Overview

### Frontend
- **Framework**: Next.js 14 (App Router)
- **State Management**: 
  - `useMapStore` (Zustand) for map center, zoom, and user location.
  - React Query for API data fetching (`useMajorCities`, `useActiveAlerts`).
- **UI Components**: `shadcn/ui` (Dialog, Card, Button), Framer Motion for animations.
- **Map**: React Leaflet with custom markers.

### Backend
- **Framework**: FastAPI
- **Services**:
  - `WeatherService`: Fetches data from Open-Meteo.
  - `EarthquakeService`: Fetches data from USGS.
  - `NotificationService`: Handles email alerts.
  - `PrecautionService`: Generates safety advice.
- **Data Flow**: 
  1. User Registers -> 2. Backend Checks Risks -> 3. Backend Returns Alert (if any) -> 4. Frontend Shows Alert Dialog.

## 3. Key Files & Components

| Component/File | Purpose |
| :--- | :--- |
| `components/hero/hero-map.tsx` | Main map interface. Handles rendering cities, user marker, and map clicks. |
| `components/stats-overview.tsx` | Displays system stats. Now interactive with modal details. |
| `components/registration/registration-form.tsx` | User registration wizard. Handles GPS, map clicks, and alert display. |
| `services/weather_service.py` | Core logic for fetching weather data and assessing risks. |
| `main.py` | API entry point. Orchestrates registration and immediate risk checks. |

## 4. Ready for Further Operations

The system is now capable of:
1.  **Real-time Monitoring**: Displaying live weather/AQI for major cities.
2.  **Interactive User Onboarding**: allowing users to pinpoint their location and get immediate feedback on safety.
3.  **Proactive Alerting**: Warning users about hazardous conditions (Heat, AQI, Storms) right at the point of entry.

### Potential Next Steps
- **Database Integration**: Replace in-memory `user_locations` with a proper database (PostgreSQL/SQLite) for persistence.
- **Background Scheduler**: Ensure the `monitor_all_disasters` loop is robust and running for periodic checks.
- **SMS/WhatsApp Integration**: Expand notification channels beyond email.
- **Granular Map Layers**: Add layers for specific risks (e.g., a heat map overlay or flood zones).
