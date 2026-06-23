export interface User {
  id?: string;
  name: string;
  email: string;
  homeLocation: Location;
  workLocation?: Location;
}

export interface Location {
  address: string;
  city: string;
  pincode: string;
  lat: number;
  lng: number;
}

export interface Alert {
  id: string;
  type: 'Weather' | 'Earthquake' | 'AQI' | 'Flood' | 'Cyclone';
  severity: 'Low' | 'Medium' | 'High' | 'Severe';
  title: string;
  description: string;
  location: string;
  timestamp: string;
  instructions: string;
  lat?: number;
  lon?: number;
  city?: string;
}

export interface City {
  name: string;
  lat: number;
  lon: number;
  aqi: number;
  weather: 'Clear' | 'Rain' | 'Cloudy' | 'Storm' | 'Fog';
  temp: number;
  hasAlert: boolean;
}

export interface WeatherData {
  temp: number;
  condition: string;
  humidity: number;
  windSpeed: number;
  aqi: number;
}

export interface RegistrationFormData {
  fullName: string;
  email: string;
  houseNumber: string;
  street: string;
  city: string;
  pincode: string;
  lat?: number;
  lng?: number;
}
