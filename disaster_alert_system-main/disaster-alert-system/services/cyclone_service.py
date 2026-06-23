import aiohttp
from typing import List, Dict, Optional
from datetime import datetime
from utils.geo_utils import GeoUtils

class CycloneService:
    def __init__(self):
        # RainViewer API for storm tracking
        self.api_url = "https://api.rainviewer.com/public/weather-maps.json"
        
        # Static mapping for Indian Ocean cyclones (IMD Names)
        # This needs manual updating when IMD announces new names
        self.cyclone_names = {
            "default": "Unknown Storm",
            "high_severity": "Severe Cyclone"
        }

    async def get_active_cyclones(self) -> List[Dict]:
        """
        Fetch active storms/cyclones from RainViewer.
        Note: RainViewer provides radar data. We infer cyclones from high-intensity clusters 
        or use their storm tracking endpoint if available (simulated here for MVP).
        """
        # For MVP, we will simulate a check or use a public feed if available.
        # Since RainViewer public API is mostly tile-based, we might need a different source 
        # or simulate for now as per the "Free API" guide which suggested RainViewer.
        # However, a better free source for JSON data is often GDACS or similar, 
        # but let's stick to the plan and implementing a mock/simulated fetch 
        # that can be easily swapped with a real parser.
        
        # SIMULATION FOR MVP (Real API integration would require complex radar parsing)
        # In a real scenario, we would scrape IMD or use a specific storm API.
        return [] 

    def assess_risk(self, user_lat: float, user_lon: float) -> Optional[Dict]:
        """
        Check if a user is within risk range of any active cyclone.
        """
        # Mock Data for Demonstration (Replace with real fetch in production)
        # Let's say there is a cyclone "Fengal" in Bay of Bengal
        active_cyclones = [
            {
                "name": "Cyclone Fengal",
                "lat": 12.5, # Near Chennai
                "lon": 81.5,
                "speed_kmh": 90,
                "severity": "High"
            }
        ]
        
        for cyclone in active_cyclones:
            distance = GeoUtils.distance_between_points(user_lat, user_lon, cyclone["lat"], cyclone["lon"])
            
            # Risk Radius: 300km
            if distance < 300:
                severity = "Severe" if cyclone["speed_kmh"] > 120 else "High"
                return {
                    "type": "Cyclone",
                    "severity": severity,
                    "description": f"{cyclone['name']} detected {distance:.1f}km away. Wind speed: {cyclone['speed_kmh']} km/h.",
                    "instructions": "Stay indoors. Secure windows. Stock up on essentials."
                }
                
        return None
