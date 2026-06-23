import aiohttp
import ssl
import certifi
import asyncio
from typing import Dict, List

class WeatherService:
    def __init__(self):
        self.open_meteo_base = "https://api.open-meteo.com/v1/forecast"
        self.ssl_context = ssl.create_default_context(cafile=certifi.where())
    
    async def get_open_meteo_forecast(self, lat: float, lon: float) -> Dict:
        """Get 5-day weather forecast"""
        params = {
            "latitude": lat,
            "longitude": lon,
            "current": "temperature_2m,weather_code,wind_speed_10m,precipitation",
            "daily": "weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum",
            "forecast_days": 5,
            "timezone": "Asia/Kolkata"
        }
        
        async with aiohttp.ClientSession() as session:
            async with session.get(self.open_meteo_base, params=params, ssl=self.ssl_context) as resp:
                if resp.status != 200:
                    return {"error": f"API Error: {resp.status}"}
                return await resp.json()
    
    async def get_air_quality(self, lat: float, lon: float) -> Dict:
        """Get Air Quality Data"""
        url = "https://air-quality-api.open-meteo.com/v1/air-quality"
        params = {
            "latitude": lat,
            "longitude": lon,
            "current": "us_aqi,pm2_5",
            "timezone": "Asia/Kolkata"
        }
        
        async with aiohttp.ClientSession() as session:
            async with session.get(url, params=params, ssl=self.ssl_context) as resp:
                if resp.status != 200:
                    return {}
                return await resp.json()

    async def get_daily_advice(self, lat: float, lon: float) -> List[Dict]:
        """Generate daily lifestyle advice"""
        weather_task = self.get_open_meteo_forecast(lat, lon)
        aqi_task = self.get_air_quality(lat, lon)
        
        weather, aqi = await asyncio.gather(weather_task, aqi_task)
        
        advice = []
        
        # 1. Rain Advice
        if "current" in weather:
            precip = weather["current"].get("precipitation", 0)
            code = weather["current"].get("weather_code", 0)
            # Codes 51-67, 80-82 are rain/drizzle
            if precip > 0 or (50 <= code <= 99):
                 advice.append({
                     "type": "Rain",
                     "icon": "☔", 
                     "text": "It might rain today. Don't forget your umbrella!"
                 })
            else:
                 advice.append({
                     "type": "Clear",
                     "icon": "☀️", 
                     "text": "Weather looks clear. Have a great day!"
                 })

        # 2. Air Quality Advice
        if "current" in aqi:
            us_aqi = aqi["current"].get("us_aqi", 0)
            if us_aqi > 150:
                advice.append({
                    "type": "AQI",
                    "icon": "☠️", 
                    "text": f"Air Quality is Unhealthy ({us_aqi}). Wear a mask outdoors."
                })
            elif us_aqi > 100:
                advice.append({
                    "type": "AQI",
                    "icon": "😷", 
                    "text": f"Air Quality is Poor ({us_aqi}). Sensitive groups should wear a mask."
                })
            elif us_aqi > 50:
                 advice.append({
                    "type": "AQI",
                    "icon": "😐", 
                    "text": f"Air Quality is Moderate ({us_aqi})."
                 })
            else:
                 advice.append({
                    "type": "AQI",
                    "icon": "🍃", 
                    "text": f"Air Quality is Good ({us_aqi}). Enjoy the fresh air!"
                 })
                 
        return advice

    async def get_current_weather_summary(self, lat: float, lon: float) -> Dict:
        """Get structured weather summary for frontend"""
        weather_task = self.get_open_meteo_forecast(lat, lon)
        aqi_task = self.get_air_quality(lat, lon)
        
        weather, aqi = await asyncio.gather(weather_task, aqi_task)
        
        # Defaults
        temp = 0
        condition = "Clear"
        us_aqi = 0
        
        if "current" in weather:
            temp = weather["current"].get("temperature_2m", 0)
            code = weather["current"].get("weather_code", 0)
            # Map codes to conditions
            if 51 <= code <= 67 or 80 <= code <= 82:
                condition = "Rain"
            elif 95 <= code <= 99:
                condition = "Storm"
            elif 1 <= code <= 3:
                condition = "Cloudy"
            elif 45 <= code <= 48:
                condition = "Fog"
            else:
                condition = "Clear"
                
        if "current" in aqi:
            us_aqi = aqi["current"].get("us_aqi", 0)
            
        return {
            "temp": round(temp),
            "weather": condition,
            "aqi": us_aqi,
            "hasAlert": us_aqi > 150 or condition == "Storm"
        }

    async def check_current_risks(self, lat: float, lon: float) -> Dict:
        """Evaluate all weather risks including AQI"""
        try:
            weather_task = self.get_open_meteo_forecast(lat, lon)
            aqi_task = self.get_air_quality(lat, lon)
            
            weather, aqi = await asyncio.gather(weather_task, aqi_task)
            
            # 1. Check Weather (Temp, Wind, Storms)
            if "current" in weather:
                current = weather["current"]
                temp = current.get("temperature_2m", 0)
                wind = current.get("wind_speed_10m", 0)
                code = current.get("weather_code", 0)
                
                # Extreme Heat
                if temp > 40:
                    return {
                        "type": "Extreme Heat",
                        "severity": "High",
                        "description": f"Temperature reached {temp}°C. Dangerous heat levels.",
                        "instructions": "Stay indoors, hydrate." # Will be overwritten by PrecautionService
                    }
                
                # High Wind
                if wind > 60:
                    return {
                        "type": "High Wind",
                        "severity": "Medium",
                        "description": f"Wind speed {wind} km/h.",
                        "instructions": "Secure loose objects."
                    }
                
                # Storms / Heavy Rain
                # Codes: 95-99 (Thunderstorm), 65, 67, 82 (Heavy Rain)
                if 95 <= code <= 99:
                    return {
                        "type": "Thunderstorm",
                        "severity": "High",
                        "description": "Thunderstorm detected in your area.",
                        "instructions": "Seek shelter immediately."
                    }
                if code in [65, 67, 82]:
                    return {
                        "type": "Heavy Rain",
                        "severity": "Medium",
                        "description": "Heavy rainfall detected.",
                        "instructions": "Avoid low-lying areas."
                    }

            # 2. Check AQI
            if "current" in aqi:
                us_aqi = aqi["current"].get("us_aqi", 0)
                
                if us_aqi > 200: # Very Unhealthy
                    return {
                        "type": "Hazardous Air Quality",
                        "severity": "High",
                        "description": f"AQI is {us_aqi} (Very Unhealthy).",
                        "instructions": "Wear N95 mask."
                    }
                elif us_aqi > 150: # Unhealthy
                    return {
                        "type": "Poor Air Quality",
                        "severity": "Medium",
                        "description": f"AQI is {us_aqi} (Unhealthy).",
                        "instructions": "Wear a mask."
                    }
                    
        except Exception as e:
            print(f"Risk check error: {e}")
        
        return None
