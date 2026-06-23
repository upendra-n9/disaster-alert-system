"use client";

import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetcher } from "@/lib/api";
import { motion } from "framer-motion";
import { Activity, ShieldCheck, Map, AlertTriangle, Wind } from "lucide-react";
import { toast } from "sonner";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { useActiveAlerts } from "@/hooks/use-alerts";
import { useMajorCities } from "@/hooks/use-weather";
import { useMapStore } from "@/hooks/use-map-store";
import { AlertHistory } from "@/components/alert-history";
import { City } from "@/types";

interface SystemStats {
    active_alerts: number;
    monitored_cities: number;
    status: string;
}

export function StatsOverview() {
    const [selectedStat, setSelectedStat] = useState<"alerts" | "cities" | null>(null);

    const { data: stats } = useQuery<SystemStats>({
        queryKey: ["system-stats"],
        queryFn: () => fetcher("/system/stats"),
        refetchInterval: 30000, // Refresh every 30s
    });

    const { data: alerts } = useActiveAlerts();
    const { data: cities } = useMajorCities();
    const { userEmail } = useMapStore();

    // Track previous alerts to detect new ones
    const prevAlertsLength = useRef(0);

    useEffect(() => {
        if (alerts && alerts.length > prevAlertsLength.current) {
            // New alert detected!
            const newAlert = alerts[alerts.length - 1]; // Assuming new ones are appended

            toast.error(`🚨 ${newAlert.type} Alert!`, {
                description: `${newAlert.description} Check details immediately.`,
                duration: 10000, // Show for 10 seconds
                action: {
                    label: "View",
                    onClick: () => setSelectedStat("alerts")
                }
            });
        }
        if (alerts) {
            prevAlertsLength.current = alerts.length;
        }
    }, [alerts]);

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const item = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0 }
    };

    return (
        <>
            <motion.div
                variants={container}
                initial="hidden"
                animate="show"
                className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12 relative"
            >
                {userEmail && (
                    <div className="absolute -top-16 right-0">
                        <AlertHistory userEmail={userEmail} />
                    </div>
                )}
                <motion.div
                    variants={item}
                    className="bg-white rounded-[2rem] p-6 shadow-lg border border-slate-100 flex items-center gap-4 hover:shadow-xl transition-shadow cursor-pointer"
                    onClick={() => setSelectedStat("alerts")}
                >
                    <div className="p-4 bg-red-50 rounded-2xl">
                        <Activity className="w-8 h-8 text-red-500" />
                    </div>
                    <div>
                        <p className="text-slate-500 font-medium text-sm uppercase tracking-wider">Active Alerts</p>
                        <h3 className="text-4xl font-bold text-slate-900 font-header">{stats?.active_alerts || 0}</h3>
                    </div>
                </motion.div>

                <motion.div
                    variants={item}
                    className="bg-white rounded-[2rem] p-6 shadow-lg border border-slate-100 flex items-center gap-4 hover:shadow-xl transition-shadow cursor-pointer"
                    onClick={() => setSelectedStat("cities")}
                >
                    <div className="p-4 bg-blue-50 rounded-2xl">
                        <Map className="w-8 h-8 text-blue-500" />
                    </div>
                    <div>
                        <p className="text-slate-500 font-medium text-sm uppercase tracking-wider">Monitored Cities</p>
                        <h3 className="text-4xl font-bold text-slate-900 font-header">{stats?.monitored_cities || 0}</h3>
                    </div>
                </motion.div>

                <motion.div variants={item} className="bg-white rounded-[2rem] p-6 shadow-lg border border-slate-100 flex items-center gap-4 hover:shadow-xl transition-shadow cursor-pointer">
                    <div className="p-4 bg-green-50 rounded-2xl">
                        <ShieldCheck className="w-8 h-8 text-green-500" />
                    </div>
                    <div>
                        <p className="text-slate-500 font-medium text-sm uppercase tracking-wider">System Status</p>
                        <h3 className="text-4xl font-bold text-slate-900 font-header">{stats?.status || "Offline"}</h3>
                    </div>
                </motion.div>
            </motion.div>

            <Dialog open={!!selectedStat} onOpenChange={() => setSelectedStat(null)}>
                <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="text-2xl font-bold">
                            {selectedStat === "alerts" ? "Active Alerts" : "Monitored Cities"}
                        </DialogTitle>
                        <DialogDescription>
                            {selectedStat === "alerts"
                                ? "Current active disaster alerts across the region."
                                : "Real-time weather and air quality data for major cities."}
                        </DialogDescription>
                    </DialogHeader>

                    <div className="mt-4 space-y-4">
                        {selectedStat === "alerts" && (
                            <div className="space-y-3">
                                {alerts && alerts.length > 0 ? (
                                    alerts.map((alert) => (
                                        <div key={alert.id} className={`p-4 rounded-xl border flex items-start gap-3 ${alert.type === 'Cyclone'
                                                ? 'bg-purple-50 border-purple-100'
                                                : 'bg-red-50 border-red-100'
                                            }`}>
                                            {alert.type === 'Cyclone' ? (
                                                <div className="p-1 bg-purple-100 rounded-full">
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-purple-600"><path d="M21 4H3" /><path d="M18 8H6" /><path d="M19 12H9" /><path d="M16 16h-6" /><path d="M11 20H9" /></svg>
                                                </div>
                                            ) : (
                                                <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5" />
                                            )}
                                            <div>
                                                <h4 className={`font-semibold ${alert.type === 'Cyclone' ? 'text-purple-900' : 'text-red-900'
                                                    }`}>{alert.type} Alert</h4>
                                                <p className={`text-sm mt-1 ${alert.type === 'Cyclone' ? 'text-purple-700' : 'text-red-700'
                                                    }`}>{alert.description}</p>
                                                <p className={`text-xs mt-2 font-medium ${alert.type === 'Cyclone' ? 'text-purple-500' : 'text-red-500'
                                                    }`}>Severity: {alert.severity}</p>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-slate-500 text-center py-8">No active alerts at the moment.</p>
                                )}
                            </div>
                        )}

                        {selectedStat === "cities" && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {cities && cities.map((city: City) => (
                                    <div key={city.name} className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                                        <div className="flex justify-between items-start mb-2">
                                            <h4 className="font-semibold text-slate-900">{city.name}</h4>
                                            <span className="text-xs font-medium px-2 py-1 rounded-full bg-white border border-slate-200">
                                                {city.aqi} AQI
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2 text-slate-600">
                                            <Wind className="w-4 h-4" />
                                            <span className="text-sm">{city.temp}°C</span>
                                            <span className="text-sm text-slate-400">•</span>
                                            <span className="text-sm">{city.weather}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
