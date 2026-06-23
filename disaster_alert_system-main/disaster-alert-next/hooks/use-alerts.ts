import { useQuery } from "@tanstack/react-query";
import { fetcher } from "@/lib/api";
import { Alert } from "@/types";

export const useActiveAlerts = (lat?: number, lon?: number, category?: string) => {
    return useQuery({
        queryKey: ["active-alerts", lat, lon, category],
        queryFn: () => {
            if (category) {
                return fetcher(`/alerts/filter?category=${category}`);
            }
            const params = lat && lon ? `?lat=${lat}&lon=${lon}` : "";
            return fetcher(`/alerts/active${params}`);
        },
        select: (data) => data.alerts as Alert[],
        refetchInterval: 30000, // Poll every 30 seconds
        enabled: true
    });
};
