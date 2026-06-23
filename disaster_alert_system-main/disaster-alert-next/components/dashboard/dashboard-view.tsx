"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { LogOut, MapPin, Bell, Search, Navigation } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import HeroMap from "@/components/hero/map-wrapper";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useActiveAlerts } from "@/hooks/use-alerts";
import { useMapStore } from "@/hooks/use-map-store";
import { toast } from "sonner";
import { AlertPopup } from "@/components/dashboard/alert-popup";
import { triggerLoginCheck } from "@/lib/api";

export function DashboardView() {
    const { user, logout } = useAuth();
    const { setFocus, setUserLocation, center } = useMapStore();

    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

    // Fetch alerts: 
    // 1. If category selected -> Fetch filtered global alerts
    // 2. Else -> Fetch alerts for current map center
    const currentLat = center?.[0];
    const currentLon = center?.[1];

    const { data: alerts } = useActiveAlerts(currentLat, currentLon, selectedCategory || undefined);

    const [locationInput, setLocationInput] = useState("");
    const [isSearching, setIsSearching] = useState(false);

    const handleSearch = async () => {
        if (!locationInput) return;
        setIsSearching(true);
        try {
            const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(locationInput)}`);
            const data = await response.json();

            if (data && data.length > 0) {
                const { lat, lon, display_name } = data[0];
                const latitude = parseFloat(lat);
                const longitude = parseFloat(lon);

                setFocus(latitude, longitude, 12);
                setUserLocation(latitude, longitude);
                setSelectedCategory(null); // Reset filter on search

                toast.success(`Moved to ${locationInput}`, {
                    description: "Checking for alerts in this region...",
                });
            } else {
                toast.error("Location not found");
            }
        } catch (error) {
            toast.error("Search failed");
        } finally {
            setIsSearching(false);
        }
    };

    const categories = [
        { id: "cyclone", label: "Cyclone", color: "bg-purple-100 text-purple-700 border-purple-200" },
        { id: "earthquake", label: "Earthquake", color: "bg-red-100 text-red-700 border-red-200" },
        { id: "aqi", label: "AQI", color: "bg-orange-100 text-orange-700 border-orange-200" },
        { id: "flood", label: "Flood", color: "bg-blue-100 text-blue-700 border-blue-200" },
        { id: "drought", label: "Drought", color: "bg-yellow-100 text-yellow-700 border-yellow-200" },
    ];

    // Trigger Login Check once per mount
    useEffect(() => {
        if (user?.email) {
            triggerLoginCheck(user.email).catch(err => console.error("Login check failed", err));
        }
    }, [user?.email]);

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            {/* Alert Popup based on Home Location */}
            {user?.homeLocation && (
                <AlertPopup
                    lat={user.homeLocation.lat}
                    lon={user.homeLocation.lng}
                    locationName={user.homeLocation.city}
                />
            )}

            {/* Top Navigation Bar */}
            <header className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center sticky top-0 z-50 shadow-sm">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-blue-600/20">
                        D
                    </div>
                    <div>
                        <h1 className="font-bold text-slate-900 text-lg leading-tight">DisasterAlert</h1>
                        <div className="flex items-center gap-1 text-xs text-slate-500 font-medium">
                            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                            Live Monitoring: {user?.homeLocation?.city || "Registered Location"}
                        </div>
                    </div>
                </div>

                {/* Filter Bar - Centered */}
                <div className="hidden md:flex items-center gap-2">
                    {categories.map((cat) => (
                        <button
                            key={cat.id}
                            onClick={() => setSelectedCategory(selectedCategory === cat.id ? null : cat.id)}
                            className={`px-4 py-2 rounded-lg text-sm font-bold border transition-all ${selectedCategory === cat.id
                                ? cat.color + " ring-2 ring-offset-1 ring-slate-200"
                                : "bg-slate-100 text-slate-500 border-slate-200 hover:bg-slate-200"
                                }`}
                        >
                            {cat.label}
                        </button>
                    ))}
                </div>

                <div className="flex items-center gap-4">
                    <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-slate-100 rounded-full border border-slate-200">
                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                        <span className="text-sm font-medium text-slate-600">System Online</span>
                    </div>

                    <div className="h-8 w-[1px] bg-slate-200 mx-2" />

                    <div className="flex items-center gap-3">
                        <div className="text-right hidden sm:block">
                            <p className="text-sm font-semibold text-slate-900">{user?.name}</p>
                            <p className="text-xs text-slate-500">{user?.email}</p>
                        </div>
                        <Button variant="ghost" size="icon" onClick={logout} className="text-slate-400 hover:text-red-500 hover:bg-red-50">
                            <LogOut className="w-5 h-5" />
                        </Button>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 overflow-hidden h-[calc(100vh-80px)]">

                {/* Left Panel: Map & Controls (8 cols) */}
                <div className="lg:col-span-8 flex flex-col gap-4 h-full">
                    {/* Location Control Bar */}
                    <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex flex-col sm:flex-row gap-4 items-center justify-between">
                        <div className="flex items-center gap-2 text-slate-700 w-full sm:w-auto">
                            <MapPin className="w-5 h-5 text-blue-500" />
                            <span className="font-medium">
                                {selectedCategory ? `Scanning India for ${selectedCategory.toUpperCase()}` : "Current Region Monitoring"}
                            </span>
                        </div>

                        <div className="flex gap-2 w-full sm:w-auto">
                            {selectedCategory && (
                                <Button
                                    variant="secondary"
                                    onClick={() => setSelectedCategory(null)}
                                    className="bg-slate-100 hover:bg-slate-200 text-slate-600"
                                >
                                    My Location
                                </Button>
                            )}
                            <div className="relative flex-1 sm:w-64">
                                <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                                <Input
                                    placeholder="Teleport to city (e.g. Chennai)"
                                    className="pl-9 bg-slate-50 border-slate-200"
                                    value={locationInput}
                                    onChange={(e) => setLocationInput(e.target.value)}
                                    onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                                />
                            </div>
                            <Button onClick={handleSearch} disabled={isSearching}>
                                {isSearching ? "..." : "Go"}
                            </Button>
                        </div>
                    </div>

                    {/* Map Container */}
                    <div className="flex-1 rounded-3xl overflow-hidden border border-slate-200 shadow-lg relative bg-slate-100">
                        <HeroMap />

                        {/* Overlay Stats */}
                        <div className="absolute bottom-6 left-6 right-6 flex gap-4 pointer-events-none">
                            <div className="bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-lg border border-white/50 pointer-events-auto">
                                <p className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-1">Active Alerts</p>
                                <p className="text-3xl font-bold text-slate-900">{alerts?.length || 0}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Panel: Live Feed (4 cols) */}
                <div className="lg:col-span-4 flex flex-col h-full bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                        <h2 className="font-bold text-lg text-slate-900 flex items-center gap-2">
                            <Bell className="w-5 h-5 text-blue-500" />
                            Live Alert Feed
                        </h2>
                        <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-bold rounded-full">
                            LIVE
                        </span>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                        {alerts && alerts.length > 0 ? (
                            alerts.map((alert) => (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    key={alert.id}
                                    onClick={() => {
                                        if (alert.lat && alert.lon) {
                                            setFocus(alert.lat, alert.lon, 12);
                                            setUserLocation(alert.lat, alert.lon);
                                            toast.info(`Viewing ${alert.city || "Alert Location"}`);
                                        }
                                    }}
                                    className={`p-4 rounded-2xl border cursor-pointer transition-all hover:scale-[1.02] hover:shadow-md ${alert.type === 'Cyclone' ? 'bg-purple-50 border-purple-100' :
                                        alert.severity === 'High' || alert.severity === 'Severe' ? 'bg-red-50 border-red-100' : 'bg-orange-50 border-orange-100'
                                        }`}
                                >
                                    <div className="flex justify-between items-start mb-2">
                                        <span className={`px-2 py-1 rounded-md text-xs font-bold ${alert.type === 'Cyclone' ? 'bg-purple-200 text-purple-800' :
                                            alert.severity === 'High' ? 'bg-red-200 text-red-800' : 'bg-orange-200 text-orange-800'
                                            }`}>
                                            {alert.type}
                                        </span>
                                        <span className="text-xs text-slate-400">Just now</span>
                                    </div>
                                    <h3 className="font-bold text-slate-900 mb-1">{alert.title || `${alert.type} Alert`}</h3>
                                    <p className="text-sm text-slate-600 mb-3 leading-relaxed">{alert.description}</p>

                                    <div className="bg-white/60 p-3 rounded-xl text-xs font-medium text-slate-700 border border-black/5">
                                        🛡️ {alert.instructions || "Follow safety protocols."}
                                    </div>
                                </motion.div>
                            ))
                        ) : (
                            <div className="text-center py-12 px-6">
                                <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <Navigation className="w-8 h-8 text-green-500" />
                                </div>
                                <h3 className="text-slate-900 font-medium mb-1">All Clear</h3>
                                <p className="text-slate-500 text-sm">No active disasters detected in your monitored region.</p>
                            </div>
                        )}
                    </div>
                </div>
            </main>

            {/* User Status Footer */}
            <div className="bg-white border-t border-slate-200 px-6 py-3 flex justify-between items-center text-sm">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center">
                        <MapPin className="w-4 h-4 text-slate-500" />
                    </div>
                    <div>
                        <p className="font-bold text-slate-900">My Location: {user?.homeLocation?.city || "Bengaluru"}</p>
                        <p className="text-slate-500 text-xs">Monitoring enabled</p>
                    </div>
                </div>

                <div className="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 rounded-lg border border-green-100">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    <span className="font-bold">You are Safe</span>
                </div>
            </div>
        </div>
    );
}
