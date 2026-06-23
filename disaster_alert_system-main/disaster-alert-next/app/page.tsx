"use client";

import { motion } from "framer-motion";
import HeroMap from "@/components/hero/map-wrapper";
import dynamic from "next/dynamic";
import { StatsOverview } from "@/components/stats-overview";
import { useAuth } from "@/context/auth-context";
import { DashboardView } from "@/components/dashboard/dashboard-view";

const RegistrationForm = dynamic(() => import("@/components/registration/registration-form").then(mod => mod.RegistrationForm), {
  ssr: false,
  loading: () => <div className="h-[600px] bg-white/50 rounded-[2rem] animate-pulse" />
});

export default function Home() {
  const { user } = useAuth();

  // If user is logged in, show the Dashboard
  if (user) {
    return <DashboardView />;
  }

  // Otherwise show the Landing Page
  return (
    <main className="min-h-screen p-4 md:p-8 lg:p-12 relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] rounded-full bg-blue-200/20 blur-[100px]" />
        <div className="absolute bottom-[-10%] left-[-5%] w-[600px] h-[600px] rounded-full bg-orange-100/30 blur-[100px]" />
      </div>

      <div className="absolute top-6 right-6 z-50 flex gap-3">
        <a
          href="/admin"
          className="px-6 py-2.5 bg-slate-900 border border-slate-900 rounded-full text-white font-medium hover:bg-slate-800 hover:shadow-lg transition-all text-sm"
        >
          Admin Panel
        </a>
        <a
          href="/login"
          className="px-6 py-2.5 bg-white/80 backdrop-blur-md border border-slate-200 rounded-full text-slate-700 font-medium hover:bg-white hover:shadow-lg transition-all text-sm"
        >
          Login
        </a>
      </div>

      <div className="max-w-[1600px] mx-auto relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">

          {/* Left Column: Map (7 cols) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="lg:col-span-7 xl:col-span-8 order-2 lg:order-1"
          >
            <HeroMap />

            {/* Stats / Info Cards below map */}
            {/* Stats Overview */}
            <StatsOverview />

            {/* Partners Section */}
          </motion.div>

          {/* Right Column: Registration Form (5 cols) */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, duration: 0.8, ease: "easeOut" }}
            className="lg:col-span-5 xl:col-span-4 order-1 lg:order-2 sticky top-8"
          >
            <RegistrationForm />

            <div className="mt-8 text-center">
              <p className="text-sm text-slate-400 font-body">
                Trusted by 10,000+ users across India
              </p>
              <div className="flex justify-center gap-2 mt-2 opacity-50 grayscale hover:grayscale-0 transition-all duration-300">
                {/* Partner logos placeholders */}
                <div className="h-6 w-20 bg-slate-200 rounded animate-pulse" />
                <div className="h-6 w-20 bg-slate-200 rounded animate-pulse" />
                <div className="h-6 w-20 bg-slate-200 rounded animate-pulse" />
              </div>
            </div>
          </motion.div>

        </div>
      </div>
    </main>
  );
}
