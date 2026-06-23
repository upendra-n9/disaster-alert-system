"use client";

import { motion } from "framer-motion";
import { Cloud, CloudRain, Sun, Wind, CloudLightning } from "lucide-react";
import { City } from "@/types";

interface CityMarkerProps {
    city: City;
    index: number;
}

export const CityMarker = ({ city, index }: CityMarkerProps) => {
    const getWeatherIcon = (condition: string) => {
        switch (condition) {
            case "Rain": return <CloudRain className="w-5 h-5 text-blue-500" />;
            case "Clear": return <Sun className="w-5 h-5 text-orange-400" />;
            case "Cloudy": return <Cloud className="w-5 h-5 text-slate-400" />;
            case "Storm": return <CloudLightning className="w-5 h-5 text-purple-500" />;
            default: return <Wind className="w-5 h-5 text-slate-400" />;
        }
    };

    const getAqiGradient = (aqi: number) => {
        if (aqi <= 50) return "from-emerald-400 to-green-500";
        if (aqi <= 100) return "from-yellow-400 to-orange-400";
        if (aqi <= 150) return "from-orange-400 to-red-400";
        return "from-red-500 to-rose-600";
    };

    return (
        <div className="relative group cursor-pointer">
            {/* Soft gradient pulse for alerts */}
            {city.hasAlert && (
                <motion.div
                    className="absolute inset-0 -m-4 rounded-full bg-gradient-to-r from-orange-400 to-red-500 opacity-20 blur-md"
                    animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.4, 0.2] }}
                    transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                />
            )}

            <motion.div
                initial={{ scale: 0, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                transition={{
                    delay: index * 0.15,
                    type: "spring",
                    stiffness: 200,
                    damping: 15
                }}
                whileHover={{ scale: 1.05, y: -5 }}
                className="relative bg-white rounded-full px-4 py-2 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 flex items-center gap-3 transition-shadow hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)]"
            >
                <div className="p-1.5 bg-slate-50 rounded-full">
                    {getWeatherIcon(city.weather)}
                </div>

                <div className="flex flex-col">
                    <span className="text-sm font-bold text-slate-800 font-header leading-none mb-1">
                        {city.name}
                    </span>
                    <div className="flex items-center gap-2">
                        <span className="text-xs font-mono text-slate-500">{city.temp}°C</span>
                        <div className={`px-2 py-0.5 rounded-full text-[10px] text-white font-bold bg-gradient-to-r ${getAqiGradient(city.aqi)} shadow-sm`}>
                            AQI {city.aqi}
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};
