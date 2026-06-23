# Disaster Alert System - User Guide & Use Cases

## 1. Project Purpose
The **Disaster Alert System** is a real-time safety application designed to protect users by monitoring natural disasters (Earthquakes, Cyclones, Extreme Weather) and instantly notifying them if they are in a danger zone. It combines data from multiple global agencies (USGS, OpenMeteo) and delivers hyper-local alerts via Email, SMS, and Telegram.

## 2. User Roles

### A. General User (Public)
*   **Goal**: Wants to stay safe and be informed about risks in their home or workplace.
*   **Key Actions**:
    *   Register their location.
    *   Receive automatic alerts.
    *   View daily weather advice.
    *   Check active alerts on a map.

### B. Administrator
*   **Goal**: Monitor the system and manually trigger alerts during emergencies.
*   **Key Actions**:
    *   View all registered users.
    *   Send manual broadcast alerts to all users.
    *   Target alerts to specific cities (e.g., "Mumbai").
    *   Delete invalid user accounts.

---

## 3. Core Use Cases & Usage

### Use Case 1: First-Time User Registration
**Scenario**: A new user, Rahul, wants to get alerts for his home in Mumbai.

1.  **Open the App**: Navigate to the home page.
2.  **Click "Register Safe Zone"**: Opens the registration form.
3.  **Fill Details**:
    *   Name, Email, Phone.
    *   **Telegram Setup** (Optional but Recommended): Click the link to the Telegram bot, press `/start` to get a Chat ID, and paste it into the form.
4.  **Set Location**:
    *   **Option A (GPS)**: Click "Use GPS" to auto-detect current location.
    *   **Option B (Search)**: Type "Bandra West, Mumbai" and select the correct address.
5.  **Submit**: Click "Complete Registration".
    *   *Result*: The system saves the profile and **immediately runs a risk check**.
    *   *Notification*: Rahul receives a "Welcome / Safe Zone" email confirming his location is currently safe (or an alert if it isn't).

### Use Case 2: Receiving an Automated Alert
**Scenario**: A Magnitude 6.0 Earthquake strikes 100km away from Rahul's location.

1.  **System Action**: The background scheduler (running every 5 mins) detects the quake via USGS API.
2.  **Risk Calculation**: System calculates distance and impact. It determines Rahul is in the "High Risk" zone.
3.  **Notification Delivery**:
    *   **SMS**: "🚨 High Earthquake Alert! Magnitude 6.0 detected near you. Drop, Cover, Hold on!"
    *   **Telegram**: Detailed map link and safety instructions.
    *   **Email**: Full report with long-form precautions.
4.  **User Action**: Rahul receives the SMS instantly and takes cover.

### Use Case 3: Admin Manual Trigger
**Scenario**: The government issues a flash flood warning for Chennai, but the automated API hasn't picked it up yet.

1.  **Access Admin Panel**: Go to `/admin` (or configured admin URL).
2.  **Authenticate**: Enter the Admin Secret Key.
3.  **Configure Alert**:
    *   **Type**: "Flood"
    *   **Severity**: "High"
    *   **Target**: "Chennai" (Filters users whose city is "Chennai")
    *   **Message**: "Flash flood warning issued for low-lying areas."
4.  **Send**: Click "Trigger Alert".
    *   *Result*: Only users in Chennai receive the alert. Users in Mumbai are not disturbed.

### Use Case 4: Checking Daily Advice
**Scenario**: User checks the dashboard before leaving for work.

1.  **Dashboard View**: The home page shows a "Daily Advice" card.
2.  **Content**:
    *   "Today is sunny (35°C). Stay hydrated."
    *   "AQI is Poor (180). Wear a mask if traveling by bike."

---

## 4. How to Run & Use

### Prerequisites
*   Ensure Backend is running: `python main.py` (Port 8000)
*   Ensure Frontend is running: `npm run dev` (Port 3000)

### Accessing the App
1.  **User Portal**: Open `http://localhost:3000`
    *   Use the "Register" button to sign up.
    *   Use the Dashboard to view live map data.
2.  **Admin Panel**: Open `http://localhost:3000/admin`
    *   Use the secret key (default: `2004`) to unlock.

### Testing Alerts (Simulated)
If no actual disaster is happening, you can test the flow:
1.  Go to **Admin Panel**.
2.  Select **Trigger Alert**.
3.  Leave "Target Location" empty to broadcast to yourself.
4.  Click **Send**. You should receive notifications on your registered Email/Telegram.
