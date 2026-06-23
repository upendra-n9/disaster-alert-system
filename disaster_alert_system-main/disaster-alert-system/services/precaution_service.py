from typing import Dict

class PrecautionService:
    @staticmethod
    def get_precautions(disaster_type: str, severity: str) -> str:
        """
        Generate detailed precaution text based on disaster type and severity.
        """
        disaster_type = disaster_type.lower()
        severity = severity.lower()
        
        precautions = []
        
        # High AQI / Air Quality
        if "air quality" in disaster_type or "aqi" in disaster_type:
            precautions.append("😷 **Wear N95 Masks**: Standard cloth masks are not effective against PM2.5.")
            precautions.append("🏠 **Stay Indoors**: Keep windows and doors closed to prevent outdoor air from entering.")
            precautions.append("🌬️ **Use Air Purifiers**: If available, run them on high settings.")
            precautions.append("🏃 **Avoid Exercise**: Do not engage in strenuous outdoor activities.")
            if "hazardous" in severity or "severe" in severity:
                precautions.append("👶 **Protect Vulnerable Groups**: Children, elderly, and those with asthma should strictly stay indoors.")

        # Heavy Rain / Flood
        elif "rain" in disaster_type or "flood" in disaster_type:
            precautions.append("🚫 **Avoid Walking in Water**: Even 6 inches of moving water can knock you down.")
            precautions.append("⚡ **Electrical Safety**: Unplug appliances. Do not touch electrical equipment if wet.")
            precautions.append("🔦 **Emergency Kit**: Keep a flashlight, batteries, first aid kit, and dry food ready.")
            precautions.append("🚗 **Drive Safely**: Do not drive through flooded roads. Turn around, don't drown.")
            if "severe" in severity or "extreme" in severity:
                precautions.append("🧗 **Move to Higher Ground**: If you are in a low-lying area, evacuate immediately.")

        # Thunderstorm / Lightning
        elif "storm" in disaster_type or "lightning" in disaster_type:
            precautions.append("🏠 **Seek Shelter**: Go indoors immediately. Avoid concrete floors and walls.")
            precautions.append("🔌 **Unplug Electronics**: Power surges from lightning can damage devices.")
            precautions.append("🌳 **Avoid Trees**: Do not seek shelter under tall trees or isolated objects.")
            precautions.append("🪟 **Stay Away from Windows**: Strong winds can shatter glass.")

        # Earthquake
        elif "earthquake" in disaster_type:
            precautions.append("📉 **Drop, Cover, and Hold On**: Get under a sturdy desk or table.")
            precautions.append("🚪 **Stay Away from Glass**: Windows, mirrors, and light fixtures can shatter.")
            precautions.append("🏢 **If Indoors**: Stay inside until shaking stops. Do not run outside.")
            precautions.append("🌳 **If Outdoors**: Move to a clear area away from buildings, trees, and power lines.")
            
        # Heatwave
        elif "heat" in disaster_type:
            precautions.append("💧 **Stay Hydrated**: Drink plenty of water even if you don't feel thirsty.")
            precautions.append("☀️ **Avoid Direct Sun**: Stay indoors between 12 PM and 3 PM.")
            precautions.append("👕 **Dress Appropriately**: Wear light, loose-fitting cotton clothing.")
            precautions.append("🌡️ **Cool Down**: Use fans, air conditioning, or cool showers.")

        # Cold Wave
        elif "cold" in disaster_type:
            precautions.append("🧥 **Layer Up**: Wear multiple layers of loose-fitting clothing.")
            precautions.append("🧢 **Cover Extremities**: Wear a hat, gloves, and warm socks.")
            precautions.append("🔥 **Stay Dry**: Wet clothing loses heat 25x faster.")
            precautions.append("🍲 **Eat Warm Food**: High-calorie food helps maintain body heat.")

        # Default / Generic
        else:
            precautions.append("📻 **Stay Informed**: Monitor local news and official alerts.")
            precautions.append("🔋 **Charge Devices**: Keep your phone charged in case of power outages.")
            precautions.append("🤝 **Check on Neighbors**: especially the elderly and those living alone.")

        return "<br>".join(precautions)

    @staticmethod
    def get_precautions_text(disaster_type: str, severity: str) -> str:
        """
        Generate concise plain text precautions for SMS.
        """
        disaster_type = disaster_type.lower()
        
        if "air quality" in disaster_type or "aqi" in disaster_type:
            return "Wear N95 mask. Stay indoors. Use air purifier."
        elif "rain" in disaster_type or "flood" in disaster_type:
            return "Avoid walking in water. Move to higher ground if needed."
        elif "storm" in disaster_type or "lightning" in disaster_type:
            return "Stay indoors. Unplug electronics. Stay away from windows."
        elif "earthquake" in disaster_type:
            return "Drop, Cover, and Hold On. Stay away from glass."
        elif "cyclone" in disaster_type:
            return "Evacuate if advised. Secure loose items. Stay away from windows. Keep emergency kit ready."
        elif "heat" in disaster_type:
            return "Stay hydrated. Avoid direct sun (12-3 PM)."
        elif "cold" in disaster_type:
            return "Layer up. Stay dry. Cover head and hands."
        else:
            return "Stay informed. Follow official instructions."

