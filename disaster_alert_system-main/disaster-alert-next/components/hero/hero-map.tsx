"use client";

import { MapContainer, TileLayer, useMap, useMapEvents } from "react-leaflet";
import { useEffect, useState } from "react";
import "leaflet/dist/leaflet.css";
import { City } from "@/types";
import { CityMarker } from "./city-marker";
import { motion } from "framer-motion";
import { useMajorCities } from "@/hooks/use-weather";
import { useMapStore } from "@/hooks/use-map-store";

// Custom marker component to allow React/Framer Motion content
const ReactMarker = ({ position, children }: { position: [number, number]; children: React.ReactNode }) => {
    const map = useMap();
    const [pixelPosition, setPixelPosition] = useState<{ x: number; y: number } | null>(null);

    useEffect(() => {
        const updatePosition = () => {
            const p = map.latLngToContainerPoint(position);
            setPixelPosition(p);
        };

        map.on("move", updatePosition);
        map.on("zoom", updatePosition);
        map.on("viewreset", updatePosition);
        updatePosition();

        return () => {
            map.off("move", updatePosition);
            map.off("zoom", updatePosition);
            map.off("viewreset", updatePosition);
        };
    }, [map, position]);

    if (!pixelPosition) return null;

    return (
        <div
            className="absolute z-[1000] pointer-events-auto"
            style={{
                left: pixelPosition.x,
                top: pixelPosition.y,
                transform: "translate(-50%, -50%)",
            }}
        >
            {children}
        </div>
    );
};

const MapController = () => {
    const map = useMap();
    const { center, zoom } = useMapStore();

    useEffect(() => {
        map.flyTo(center, zoom, {
            duration: 2,
            easeLinearity: 0.5
        });
    }, [map, center, zoom]);

    useEffect(() => {
        // Enable scroll zoom for better interaction
        map.scrollWheelZoom.enable();
    }, [map]);

    return null;
};

const MapClickHandler = () => {
    const { setUserLocation } = useMapStore();
    useMapEvents({
        click(e) {
            setUserLocation(e.latlng.lat, e.latlng.lng);
        },
    });
    return null;
};


export default function HeroMap() {
    const { data: cities, isLoading } = useMajorCities();
    const { userLocation } = useMapStore();

    return (
        <div className="w-full h-[600px] rounded-[2rem] overflow-hidden shadow-xl border border-white/50 relative z-0">
            <MapContainer
                center={[22.5937, 78.9629]} // Center of India
                zoom={5}
                className="w-full h-full bg-[#F0F4F8]"
                zoomControl={false}
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                    url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                />

                <MapController />
                <MapClickHandler />

                {userLocation && (
                    <ReactMarker position={userLocation}>
                        <div className="text-4xl filter drop-shadow-lg animate-bounce">
                            📍
                        </div>
                    </ReactMarker>
                )}

                {!isLoading && cities && cities.map((city: City, index: number) => (
                    <ReactMarker key={city.name} position={[city.lat, city.lon]}>
                        <CityMarker city={city} index={index} />
                    </ReactMarker>
                ))}

                {/* Overlay gradient at bottom for smooth transition */}
                <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#F0F4F8] to-transparent pointer-events-none z-[400]" />
            </MapContainer>

            {/* Title Overlay */}
            <div className="absolute top-8 left-8 z-[500] pointer-events-none">
                <motion.h1
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5, duration: 0.8 }}
                    className="text-4xl md:text-5xl font-header font-bold text-slate-900 tracking-tight"
                >
                    Disaster Alert System
                </motion.h1>
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8, duration: 0.8 }}
                    className="text-slate-500 font-body mt-2 text-lg"
                >
                    Live Monitoring of Weather, Earthquakes & Air Quality
                </motion.p>
            </div>
        </div>
    );
}
