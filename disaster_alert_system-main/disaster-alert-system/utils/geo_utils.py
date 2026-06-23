from math import radians, cos, sin, asin, sqrt
from typing import Dict

class GeoUtils:
    @staticmethod
    def distance_between_points(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
        """Calculate distance in km between two coordinates (Haversine formula)"""
        # Convert decimal degrees to radians
        lon1, lat1, lon2, lat2 = map(radians, [lon1, lat1, lon2, lat2])
        
        # Haversine formula
        dlon = lon2 - lon1
        dlat = lat2 - lat1
        a = sin(dlat/2)**2 + cos(lat1) * cos(lat2) * sin(dlon/2)**2
        c = 2 * asin(sqrt(a))
        r = 6371  # Radius of earth in kilometers
        return c * r
    
    @staticmethod
    def is_location_in_danger_zone(user_lat: float, user_lon: float, 
                                   event_lat: float, event_lon: float, 
                                   radius_km: float = 50) -> bool:
        """Check if user location is within danger zone"""
        distance = GeoUtils.distance_between_points(user_lat, user_lon, event_lat, event_lon)
        return distance <= radius_km
