"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";

const HeroMap = dynamic(() => import("./hero-map"), {
    ssr: false,
    loading: () => (
        <div className="w-full h-[600px] rounded-[2rem] bg-slate-100 animate-pulse flex items-center justify-center">
            <div className="text-slate-400 font-medium">Loading Map...</div>
        </div>
    ),
});

export default HeroMap;
