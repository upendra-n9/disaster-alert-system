import { create } from 'zustand';

interface MapState {
    center: [number, number];
    zoom: number;
    userLocation: [number, number] | null;
    userEmail: string | null;
    setFocus: (lat: number, lon: number, zoom?: number) => void;
    setUserLocation: (lat: number, lon: number) => void;
    setUserEmail: (email: string) => void;
}

export const useMapStore = create<MapState>((set) => ({
    center: [22.5937, 78.9629], // Default center (India)
    zoom: 5,
    userLocation: null,
    userEmail: null,
    setFocus: (lat, lon, zoom = 12) => set({ center: [lat, lon], zoom }),
    setUserLocation: (lat, lon) => set({ userLocation: [lat, lon] }),
    setUserEmail: (email) => set({ userEmail: email }),
}));
