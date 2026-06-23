"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetcher } from "@/lib/api";
import { Alert } from "@/types";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Bell, AlertTriangle, Calendar } from "lucide-react";
import { format } from "date-fns";

interface AlertHistoryProps {
    userEmail: string;
}

export function AlertHistory({ userEmail }: AlertHistoryProps) {
    const [isOpen, setIsOpen] = useState(false);

    const { data: history, isLoading } = useQuery({
        queryKey: ["alert-history", userEmail],
        queryFn: () => fetcher(`/user/${userEmail}/history`),
        enabled: !!userEmail && isOpen,
        select: (data) => data.history as Alert[],
    });

    return (
        <>
            <Button
                variant="outline"
                size="icon"
                className="rounded-full w-10 h-10 bg-white border-slate-200 hover:bg-slate-50"
                onClick={() => setIsOpen(true)}
            >
                <Bell className="w-5 h-5 text-slate-600" />
            </Button>

            <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="text-2xl font-bold flex items-center gap-2">
                            <Bell className="w-6 h-6 text-slate-900" />
                            Alert History
                        </DialogTitle>
                        <DialogDescription>
                            Past alerts sent to {userEmail}
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 mt-4">
                        {isLoading ? (
                            <div className="text-center py-8 text-slate-500">Loading history...</div>
                        ) : history && history.length > 0 ? (
                            history.map((alert, index) => (
                                <div key={index} className="p-4 rounded-xl bg-slate-50 border border-slate-100 flex flex-col gap-2">
                                    <div className="flex justify-between items-start">
                                        <div className="flex items-center gap-2">
                                            <AlertTriangle className={`w-5 h-5 ${alert.severity === 'High' || alert.severity === 'Severe' ? 'text-red-600' : 'text-orange-500'
                                                }`} />
                                            <h4 className="font-semibold text-slate-900">{alert.type} Alert</h4>
                                        </div>
                                        <span className={`text-xs font-medium px-2 py-1 rounded-full ${alert.severity === 'High' || alert.severity === 'Severe' ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'
                                            }`}>
                                            {alert.severity}
                                        </span>
                                    </div>

                                    <p className="text-sm text-slate-700">{alert.description}</p>

                                    <div className="flex items-center gap-4 text-xs text-slate-500 mt-2">
                                        <div className="flex items-center gap-1">
                                            <Calendar className="w-3 h-3" />
                                            {alert.timestamp ? format(new Date(alert.timestamp), "PP p") : "Unknown Date"}
                                        </div>
                                        {/* Display location name if available in description or separate field */}
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="text-center py-12 text-slate-400">
                                <Bell className="w-12 h-12 mx-auto mb-3 opacity-20" />
                                <p>No past alerts found.</p>
                            </div>
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
