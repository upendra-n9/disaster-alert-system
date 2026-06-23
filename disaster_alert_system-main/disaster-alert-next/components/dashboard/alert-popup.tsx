"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { checkLocationRisk } from "@/lib/api";
import { AlertCircle, CheckCircle, X } from "lucide-react";
import { Alert } from "@/types";

interface AlertPopupProps {
    lat: number;
    lon: number;
    locationName?: string;
}

export function AlertPopup({ lat, lon, locationName }: AlertPopupProps) {
    const [status, setStatus] = useState<"loading" | "safe" | "alert">("loading");
    const [alerts, setAlerts] = useState<Alert[]>([]);
    const [isOpen, setIsOpen] = useState(true);

    useEffect(() => {
        const checkRisk = async () => {
            if (!lat || !lon) return;

            try {
                const data = await checkLocationRisk(lat, lon);
                if (data.alerts && data.alerts.length > 0) {
                    setAlerts(data.alerts);
                    setStatus("alert");
                    setIsOpen(true);
                } else {
                    setStatus("safe");
                    setIsOpen(true);

                    // Auto-hide safe message after 5 seconds waiting
                    setTimeout(() => {
                        setIsOpen(false);
                    }, 5000);
                }
            } catch (error) {
                console.error("Failed to check risk:", error);
                setIsOpen(false);
            }
        };

        checkRisk();
    }, [lat, lon]);

    if (!isOpen || status === "loading") return null;

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none">
                    {/* Backdrop for both Alert and Safe to ensure focus */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-black/40 backdrop-blur-sm pointer-events-auto"
                        onClick={() => setIsOpen(false)}
                    />

                    <motion.div
                        initial={{ scale: 0.9, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.9, opacity: 0, y: 20 }}
                        className={`pointer-events-auto relative w-full max-w-md p-6 rounded-3xl shadow-2xl border ${status === "alert"
                            ? "bg-white border-red-100"
                            : "bg-white border-green-100"
                            }`}
                    >
                        {/* Close Button */}
                        <button
                            onClick={() => setIsOpen(false)}
                            className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <div className="flex flex-col items-center text-center">
                            <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-6 ${status === "alert" ? "bg-red-50" : "bg-green-50"
                                }`}>
                                {status === "alert" ? (
                                    <AlertCircle className="w-10 h-10 text-red-500 animate-pulse" />
                                ) : (
                                    <CheckCircle className="w-10 h-10 text-green-500" />
                                )}
                            </div>

                            <h2 className="text-2xl font-bold text-slate-900 mb-2">
                                {status === "alert" ? "⚠️ Alert Zone Detected" : "You are in a Safe Zone"}
                            </h2>

                            <p className="text-slate-500 mb-6 leading-relaxed">
                                {status === "alert"
                                    ? `We have detected ${alerts.length} active risks in your current location (${locationName || "Unknown"}). Please review safety protocols immediately.`
                                    : `No active disasters detected for ${locationName || "your location"}. Monitor the dashboard for updates.`
                                }
                            </p>

                            {status === "alert" && (
                                <div className="w-full space-y-3">
                                    {alerts.map(alert => (
                                        <div key={alert.id} className="bg-red-50 border border-red-100 p-3 rounded-xl text-left">
                                            <div className="flex justify-between items-start mb-1">
                                                <span className="font-bold text-red-800 text-sm">{alert.type}</span>
                                                <span className="text-xs text-red-600 bg-red-100 px-2 py-0.5 rounded-full">{alert.severity}</span>
                                            </div>
                                            <p className="text-xs text-red-700">{alert.instructions || "Take Shelter"}</p>
                                        </div>
                                    ))}

                                    <button
                                        onClick={() => setIsOpen(false)}
                                        className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl shadow-lg shadow-red-600/30 transition-all active:scale-95"
                                    >
                                        I Understand, Take Action
                                    </button>
                                </div>
                            )}

                            {status === "safe" && (
                                <button
                                    onClick={() => setIsOpen(false)}
                                    className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-all"
                                >
                                    Continue to Dashboard
                                </button>
                            )}
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
