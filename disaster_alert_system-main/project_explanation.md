# Disaster Alert System - Project Overview

## 1. Technology Stack

### Frontend (`disaster-alert-next`)
*   **Framework**: [Next.js 16](https://nextjs.org/) (React 19)
*   **Language**: TypeScript / TSX
*   **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
*   **UI Components**: [Shadcn/ui](https://ui.shadcn.com/) (Radix UI)
*   **State Management**: [Zustand](https://github.com/pmndrs/zustand)
*   **Data Fetching**: [TanStack Query](https://tanstack.com/query/latest)
*   **Forms**: React Hook Form + Zod (Validation)
*   **Maps**: React Leaflet (OpenStreetMap)
*   **Animations**: Framer Motion
*   **HTTP Client**: Axios

### Backend (`disaster-alert-system`)
*   **Framework**: [FastAPI](https://fastapi.tiangolo.com/) (Python)
*   **Server**: Uvicorn (ASGI)
*   **Database ORM**: SQLAlchemy
*   **Scheduler**: APScheduler (AsyncIOScheduler) - *Runs background checks every 5 mins*
*   **HTTP Client**: Aiohttp (Async requests to external APIs)
*   **Environment**: Python Dotenv

### Database & External Services
*   **Database**: [Supabase](https://supabase.com/) (PostgreSQL)
*   **Authentication**: Supabase Auth
*   **Maps/Geocoding**: OpenStreetMap (Nominatim API)
*   **SMS Gateway**: Fast2SMS
*   **Messaging**: Telegram Bot API

---

## 2. Architecture & Connections

The project uses a **Decoupled Architecture**:

1.  **Frontend (Next.js)**: Handles the UI, user interaction, and client-side logic. It communicates with:
    *   **Supabase**: For direct Authentication (Sign Up / Login).
    *   **FastAPI Backend**: For all business logic, data storage commands, and fetching alert data.

2.  **Backend (FastAPI)**: Acts as the central brain.
    *   **API Layer**: Exposes endpoints for the Frontend.
    *   **Service Layer**: specialized services for each domain (`weather_service`, `earthquake_service`, `sms_service`, etc.).
    *   **Background Tasks**: A scheduler monitors APIs (OpenMeteo, Earthquake APIs) every 5 minutes and pushes alerts if risks are detected.

### Backend <-> Frontend Communication
*   **Base URL**: `http://localhost:8000` (Local development)
*   **Auth**: The Frontend authenticates with Supabase first. On success, it sends the user profile to the Backend endpoint `/auth/create-profile`.
*   **Admin Security**: Admin endpoints are protected by a simple header key `x-admin-secret` (Default: "2004").

---

## 3. Key Flows

### Registration Flow (`RegistrationForm.tsx`)
1.  **User Input**: User fills Name, Email, Phone, Address in the React form.
2.  **Supabase Auth**: Frontend calls `supabase.auth.signUp()`.
3.  **Profile Creation**:
    *   If Auth is successful, Frontend immediately calls Backend: `POST /auth/create-profile`.
    *   Payload includes: User ID, Email, Phone, Lat/Lon (from Map/GPS), Address, Telegram ID.
4.  **Backend Logic**:
    *   Saves user to `public.users` table.
    *   **Immediate Check**: Instantly measures distance to recent earthquakes/cyclones and checks local weather.
    *   **Feedback**: Sends an email (Safe Notification or Alert) immediately.

### Admin Panel
*   **Location**: Frontend route `/admin` (mapped in `disaster-alert-next/app/admin/`).
*   **Features**:
    *   **View Users**: Fetches list from `GET /admin/users`.
    *   **Trigger Alerts**: Allows Admin to send manual warnings via `POST /admin/trigger-alert`.
    *   **Targeting**: Admin can send alerts to ALL users or filter by City/Location string.
    *   **Channels**: Triggers Emails, SMS, and Telegram messages simultaneously.

---

## 4. API Endpoint List

### Public / User
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | API Health check |
| `POST` | `/auth/create-profile` | Save user profile after Supabase Signup |
| `POST` | `/auth/login-check` | Trigger risk assessment on user login |
| `GET` | `/user/{id}/history` | Get alert history for a specific user |
| `GET` | `/weather/advice` | Get daily weather advice for a location |
| `GET` | `/weather/major-cities` | Get Weather/AQI dashboard data for major cities |
| `GET` | `/alerts/active` | Get currently active system alerts or calculate dynamic risk for lat/lon |
| `GET` | `/alerts/filter` | Scan major cities for specific disaster types (e.g., `?category=flood`) |

### Admin (Requires `x-admin-secret` header)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/admin/users` | List all registered users |
| `DELETE` | `/admin/users/{id}` | Delete a user |
| `POST` | `/admin/trigger-alert` | Manually fire an alert to users (Broadcast or Targeted) |

### System
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/system/stats` | Active alerts count, monitored cities count, etc. |

---

## 5. Directory Structure Overview

```text
/project-disaster
├── /disaster-alert-next      # Frontend (Next.js)
│   ├── /app                  # Pages & Routes
│   │   ├── /admin            # Admin Panel pages
│   │   └── page.tsx          # Home / Dashboard
│   ├── /components           # UI Components
│   │   └── /registration     # Registration Logic
│   └── /lib                  # Utilities (Supabase client, API wrapper)
│
└── /disaster-alert-system    # Backend (FastAPI)
    ├── main.py               # API Entry point & Routes
    ├── models.py             # Database Models
    ├── database.py           # DB Connection
    └── /services             # Business Logic
        ├── sms_service.py    # Fast2SMS Integration
        ├── weather_service.py # OpenMeteo Integration
        └── ...
```
