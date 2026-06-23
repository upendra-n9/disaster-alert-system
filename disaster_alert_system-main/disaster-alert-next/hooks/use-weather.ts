import { useQuery } from "@tanstack/react-query";
import { fetcher } from "@/lib/api";
import { City } from "@/types";

export const useMajorCities = () => {
    return useQuery({
        queryKey: ["major-cities"],
        queryFn: () => fetcher("/weather/major-cities"),
        select: (data) => data.cities as City[],
    });
};
