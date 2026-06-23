import aiohttp
import ssl
import certifi
from datetime import datetime, timedelta
from typing import List, Dict

class EarthquakeService:
    def __init__(self):
        self.usgs_base = "https://earthquake.usgs.gov/fdsnws/event/1/query"
        self.ssl_context = ssl.create_default_context(cafile=certifi.where())
    
    async def get_recent_earthquakes(self, lat: float, lon: float, radius_km: int = 500) -> List[Dict]:
        """
        Get earthquakes within radius (in km) of coordinates
        """
        start_time = (datetime.utcnow() - timedelta(days=1)).isoformat()
        
        params = {
            "starttime": start_time,
            "latitude": lat,
            "longitude": lon,
            "maxradiuskm": radius_km,
            "minmagnitude": 2.5,
            "format": "geojson",
            "limit": 10
        }
        
        async with aiohttp.ClientSession() as session:
            async with session.get(self.usgs_base, params=params, ssl=self.ssl_context) as resp:
                if resp.status != 200:
                    return []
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
                "url": props.get('url')
            })
        
        return earthquakes
    
    def assess_risk(self, earthquake: Dict, distance_km: float) -> Dict:
        """Assess risk based on magnitude and distance"""
        mag = earthquake['magnitude']
        
        # Simple risk logic
        if mag >= 6.0:
            severity = "High"
        elif mag >= 4.5:
            severity = "Medium"
        else:
            severity = "Low"
            
        if distance_km < 50 and severity in ["High", "Medium"]:
             return {
                "type": "Earthquake",
                "severity": severity,
                "description": f"Magnitude {mag} earthquake detected {distance_km:.1f}km away at {earthquake['place']}",
                "instructions": "Drop, Cover, and Hold On."
            }
        
        return None
