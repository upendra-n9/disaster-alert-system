"use client";

import { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, MapPin, Search, CheckCircle2, ArrowRight, AlertTriangle, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useRegisterUser } from "@/hooks/use-registration";
import { useMapStore } from "@/hooks/use-map-store";

import { useAuth } from "@/context/auth-context";
import { Lock } from "lucide-react";
import { supabase } from "@/lib/supabase";

const formSchema = z.object({
    fullName: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    phone: z.string().transform(val => val.replace(/\D/g, "")).pipe(z.string().regex(/^[6-9]\d{9}$/, "Invalid Phone Number (must be 10 digits)")),
    houseNumber: z.string().min(1, "House number is required"),
    street: z.string().min(3, "Street address is required"),
    city: z.string().min(2, "City is required"),
    pincode: z.string().regex(/^\d{6}$/, "Invalid Pincode (6 digits)"),
    telegramChatId: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

export function RegistrationForm() {
    const [step, setStep] = useState<"details" | "location" | "confirm">("details");
    const [isLoadingLocation, setIsLoadingLocation] = useState(false);
    const [isTracking, setIsTracking] = useState(false);
    const watchIdRef = useRef<number | null>(null);
    const [locationDetected, setLocationDetected] = useState(false);
    const [alertData, setAlertData] = useState<any>(null);
    const [showAlertDialog, setShowAlertDialog] = useState(false);

    // Search State
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [searchResults, setSearchResults] = useState<any[]>([]);
    const [isSearching, setIsSearching] = useState(false);

    const form = useForm<FormData>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            fullName: "",
            email: "",
            password: "",
            phone: "",
            houseNumber: "",
            street: "",
            city: "",
            pincode: "",
            telegramChatId: "",
        },
    });

    const { mutateAsync: registerUser, isPending: isRegistering } = useRegisterUser();
    const { login } = useAuth();
    const { userLocation, setUserEmail } = useMapStore();

    const onSubmit = async (data: FormData) => {
        try {
            let userId = "";

            // 1. Sign up with Supabase Auth
            const { data: authData, error: authError } = await supabase.auth.signUp({
                email: data.email,
                password: data.password,
                options: {
                    data: {
                        full_name: data.fullName,
                    }
                }
            });

            if (authError) {
                // If user already exists, try to log in
                if (authError.message.includes("already registered") || authError.status === 400) {
                    const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
                        email: data.email,
                        password: data.password,
                    });

                    if (loginError) {
                        throw new Error("Account exists, but password was incorrect.");
                    }

                    if (loginData.user) {
                        userId = loginData.user.id;
                        toast.info("Account Exists", {
                            description: "Logged in with existing account.",
                        });
                    }
                } else {
                    throw authError;
                }
            } else if (authData.user) {
                userId = authData.user.id;
            }

            if (userId) {
                // 2. Call Backend to create profile (Bypasses RLS)
                // We use our own API helper which points to localhost:8000
                const { api } = await import("@/lib/api");

                await api.post("/auth/create-profile", {
                    id: userId,
                    email: data.email,
                    full_name: data.fullName,
                    phone: data.phone,
                    home_location: {
                        lat: userLocation ? userLocation[0] : 0,
                        lon: userLocation ? userLocation[1] : 0,
                        city: data.city,
                        address: `${data.houseNumber}, ${data.street}, ${data.city}, ${data.pincode}`
                    },
                    messaging_ids: {
                        telegram: data.telegramChatId?.trim()
                    }
                });

                // 3. Success
                toast.success("Registration Successful", {
                    description: "Welcome to Disaster Alert System!",
                });
                setStep("confirm");
            }
        } catch (error: any) {
            console.error("Registration Error:", error);
            toast.error("Registration Failed", {
                description: error.response?.data?.detail || error.message || "Please try again later.",
            });
        }
    };

    const handleSearch = async () => {
        if (!searchQuery.trim()) return;

        setIsSearching(true);
        try {
            const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}`);
            const data = await response.json();
            setSearchResults(data);
        } catch (error) {
            toast.error("Search Failed", { description: "Could not fetch results." });
        } finally {
            setIsSearching(false);
        }
    };

    const selectLocation = (result: any) => {
        const lat = parseFloat(result.lat);
        const lon = parseFloat(result.lon);

        // Update Map
        const { setFocus, setUserLocation } = useMapStore.getState();
        setFocus(lat, lon, 14);
        setUserLocation(lat, lon);

        // Update Form
        fetchAddress(lat, lon);

        setIsSearchOpen(false);
        setSearchResults([]);
        setSearchQuery("");
    };

    const fetchAddress = async (lat: number, lon: number) => {
        try {
            const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`);
            const data = await response.json();

            const address = data.address;

            // Robust fallback logic for City
            const city = address.city ||
                address.town ||
                address.village ||
                address.municipality ||
                address.state_district ||
                address.county ||
                address.suburb ||
                "";

            // Robust fallback for Street
            const street = address.road ||
                address.suburb ||
                address.neighbourhood ||
                address.residential ||
                "";

            form.setValue("city", city);
            form.setValue("pincode", address.postcode || "");
            form.setValue("street", street);
            form.setValue("houseNumber", address.house_number || address.building || "");

            setLocationDetected(true);
            toast.success("Location Updated", {
                description: "Address fields have been auto-filled.",
            });
        } catch (error) {
            toast.error("Location Error", {
                description: "Could not fetch address details.",
            });
        }
    };

    // Listen for map clicks or store updates
    useEffect(() => {
        if (userLocation) {
            fetchAddress(userLocation[0], userLocation[1]);
        }
    }, [userLocation]);

    // Debounce Search
    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            if (searchQuery.length > 2) {
                handleSearch();
            }
        }, 500);

        return () => clearTimeout(delayDebounceFn);
    }, [searchQuery]);

    // Cleanup geolocation watch on unmount
    useEffect(() => {
        return () => {
            if (watchIdRef.current !== null) {
                navigator.geolocation.clearWatch(watchIdRef.current);
                watchIdRef.current = null;
            }
        };
    }, []);

    const detectLocation = () => {
        if (!("geolocation" in navigator)) {
            toast.error("Not Supported", {
                description: "Geolocation is not supported by your browser.",
            });
            return;
        }

        // If already tracking, stop tracking
        if (isTracking) {
            if (watchIdRef.current !== null) {
                navigator.geolocation.clearWatch(watchIdRef.current);
                watchIdRef.current = null;
            }
            setIsTracking(false);
            toast.success("Stopped location tracking");
            return;
        }

        // Start tracking with watchPosition for continuous updates
        setIsLoadingLocation(true);

        // First, try to get a quick current position so the map updates immediately
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { setFocus, setUserLocation } = useMapStore.getState();
                setFocus(position.coords.latitude, position.coords.longitude, 14);
                setUserLocation(position.coords.latitude, position.coords.longitude);
                setIsLoadingLocation(false);
            },
            (error) => {
                console.warn("getCurrentPosition fallback error:", error);
                setIsLoadingLocation(false);
            },
            { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
        );

        const id = navigator.geolocation.watchPosition(
            (position) => {
                setIsLoadingLocation(false);
                setIsTracking(true);
                const { setFocus, setUserLocation } = useMapStore.getState();
                setFocus(position.coords.latitude, position.coords.longitude, 14);
                setUserLocation(position.coords.latitude, position.coords.longitude);
            },
            (error) => {
                console.error("Geolocation watch error:", error);
                setIsLoadingLocation(false);
                setIsTracking(false);
                toast.error("Location Error", {
                    description: `Could not fetch your location (${error.message}). Please enter manually.`,
                });
            },
            { enableHighAccuracy: true, maximumAge: 0 }
        );

        watchIdRef.current = id;
        toast.success("Location tracking started");
    };

    return (
        <div className="w-full max-w-md mx-auto">
            <Card className="border-none shadow-[0_20px_50px_rgb(0,0,0,0.04)] rounded-[2rem] overflow-hidden bg-white backdrop-blur-xl">
                <CardHeader className="bg-gradient-to-r from-slate-50 to-white border-b border-slate-100 pb-8 pt-8">
                    <CardTitle className="text-2xl font-header font-bold text-slate-900">
                        Register Safe Zone
                    </CardTitle>
                    <CardDescription className="text-slate-500 font-body text-base">
                        Get precise alerts for your exact location.
                    </CardDescription>
                </CardHeader>

                <CardContent className="pt-8 px-8">
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        <AnimatePresence mode="wait">
                            {step === "details" && (
                                <motion.div
                                    key="details"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    className="space-y-4"
                                >
                                    <div className="space-y-2">
                                        <Label htmlFor="fullName" className="text-slate-700 font-medium">Full Name</Label>
                                        <Input
                                            id="fullName"
                                            placeholder="e.g. Rahul Sharma"
                                            {...form.register("fullName")}
                                            className="h-12 rounded-xl border-slate-200 focus:border-slate-400 focus:ring-slate-200 bg-white"
                                        />
                                        {form.formState.errors.fullName && (
                                            <p className="text-red-500 text-xs">{form.formState.errors.fullName.message}</p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="email" className="text-slate-700 font-medium">Email Address</Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            placeholder="name@example.com"
                                            {...form.register("email")}
                                            className="h-12 rounded-xl border-slate-200 focus:border-slate-400 focus:ring-slate-200 bg-white"
                                        />
                                        {form.formState.errors.email && (
                                            <p className="text-red-500 text-xs">{form.formState.errors.email.message}</p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="phone" className="text-slate-700 font-medium">Phone Number</Label>
                                        <Input
                                            id="phone"
                                            type="tel"
                                            placeholder="e.g. 9876543210"
                                            {...form.register("phone")}
                                            className="h-12 rounded-xl border-slate-200 focus:border-slate-400 focus:ring-slate-200 bg-white"
                                        />
                                        {form.formState.errors.phone && (
                                            <p className="text-red-500 text-xs">{form.formState.errors.phone.message}</p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="telegramChatId" className="text-slate-700 font-medium">Telegram Chat ID (Optional)</Label>
                                        <Input
                                            id="telegramChatId"
                                            placeholder="e.g. 123456789"
                                            {...form.register("telegramChatId")}
                                            className="h-12 rounded-xl border-slate-200 focus:border-slate-400 focus:ring-slate-200 bg-white"
                                        />
                                        <p className="text-xs text-slate-500">
                                            <a
                                                href="https://t.me/disaster_alert_1259_bot?start=register"
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-blue-500 hover:underline"
                                            >
                                                Click here to open the bot and press START
                                            </a>
                                            {" "}to get your Chat ID.
                                        </p>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="password" className="text-slate-700 font-medium">Password</Label>
                                        <div className="relative">
                                            <Lock className="absolute left-3 top-3.5 h-5 w-5 text-slate-400" />
                                            <Input
                                                id="password"
                                                type="password"
                                                placeholder="••••••••"
                                                {...form.register("password")}
                                                className="pl-10 h-12 rounded-xl border-slate-200 focus:border-slate-400 focus:ring-slate-200 bg-slate-50/50"
                                            />
                                        </div>
                                        {form.formState.errors.password && (
                                            <p className="text-red-500 text-xs">{form.formState.errors.password.message}</p>
                                        )}
                                    </div>

                                    <Button
                                        type="button"
                                        className="w-full h-12 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-medium mt-4 shadow-lg shadow-slate-900/10"
                                        onClick={async () => {
                                            const isValid = await form.trigger(["fullName", "email", "password", "phone"]);
                                            if (isValid) setStep("location");
                                        }}
                                    >
                                        Next Step <ArrowRight className="ml-2 w-4 h-4" />
                                    </Button>
                                </motion.div>
                            )}

                            {step === "location" && (
                                <motion.div
                                    key="location"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    className="space-y-4"
                                >
                                    <div className="flex gap-3 mb-6">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            className="flex-1 h-12 rounded-xl border-slate-200 hover:bg-slate-50 hover:border-slate-300 text-slate-700"
                                            onClick={detectLocation}
                                            disabled={isLoadingLocation}
                                        >
                                            {isLoadingLocation ? (
                                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            ) : isTracking ? (
                                                <X className="mr-2 h-4 w-4 text-red-500" />
                                            ) : (
                                                <MapPin className="mr-2 h-4 w-4 text-blue-500" />
                                            )}
                                            {isTracking ? "Stop Tracking" : "Use GPS"}
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            className="flex-1 h-12 rounded-xl border-slate-200 hover:bg-slate-50 hover:border-slate-300 text-slate-700"
                                            onClick={() => setIsSearchOpen(true)}
                                        >
                                            <Search className="mr-2 h-4 w-4 text-slate-400" />
                                            Search
                                        </Button>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2 col-span-2">
                                            <Label htmlFor="houseNumber">House No. / Name</Label>
                                            <Input id="houseNumber" {...form.register("houseNumber")} className="h-11 rounded-lg bg-slate-50/50" />
                                        </div>
                                        <div className="space-y-2 col-span-2">
                                            <Label htmlFor="street">Street Address</Label>
                                            <Input id="street" {...form.register("street")} className="h-11 rounded-lg bg-slate-50/50" />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="city">City</Label>
                                            <Input id="city" {...form.register("city")} className="h-11 rounded-lg bg-slate-50/50" />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="pincode">Pincode</Label>
                                            <Input id="pincode" {...form.register("pincode")} className="h-11 rounded-lg bg-slate-50/50" />
                                        </div>
                                    </div>

                                    <div className="flex gap-3 mt-6">
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            onClick={() => setStep("details")}
                                            className="flex-1 h-12 rounded-xl text-slate-500"
                                        >
                                            Back
                                        </Button>
                                        <Button
                                            type="submit"
                                            className="flex-[2] h-12 rounded-xl bg-gradient-to-r from-slate-900 to-slate-800 hover:from-slate-800 hover:to-slate-700 text-white shadow-xl shadow-slate-900/20"
                                            disabled={isRegistering || form.formState.isSubmitting}
                                        >
                                            {isRegistering || form.formState.isSubmitting ? (
                                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            ) : (
                                                "Complete Registration"
                                            )}
                                        </Button>
                                    </div>
                                </motion.div>
                            )}

                            {step === "confirm" && (
                                <motion.div
                                    key="confirm"
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="text-center py-8"
                                >
                                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                        <CheckCircle2 className="w-10 h-10 text-green-600" />
                                    </div>
                                    <h3 className="text-2xl font-bold text-slate-900 mb-2">You're All Set!</h3>
                                    <p className="text-slate-500 mb-8">
                                        We'll send alerts to <span className="font-medium text-slate-900">{form.getValues("email")}</span> and <span className="font-medium text-slate-900">{form.getValues("phone")}</span> whenever a disaster is detected near your location.
                                    </p>
                                    <Button
                                        onClick={() => window.location.reload()}
                                        variant="outline"
                                        className="h-12 px-8 rounded-xl border-slate-200"
                                    >
                                        Done
                                    </Button>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </form>
                </CardContent>
                <CardFooter className="pb-8 px-8 flex justify-center">
                    <p className="text-sm text-slate-500">
                        Already have an account?{" "}
                        <a href="/login" className="text-slate-900 font-semibold hover:underline">
                            Login here
                        </a>
                    </p>
                </CardFooter>
            </Card>

            {/* Alert Dialog */}
            <Dialog open={showAlertDialog} onOpenChange={setShowAlertDialog}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-3 bg-red-50 rounded-full">
                                <AlertTriangle className="w-6 h-6 text-red-600" />
                            </div>
                            <div>
                                <DialogTitle className="text-2xl">
                                    ⚠️ {alertData?.type}
                                </DialogTitle>
                                <DialogDescription className="text-base">
                                    Severity: <span className="font-semibold">{alertData?.severity}</span>
                                </DialogDescription>
                            </div>
                        </div>
                    </DialogHeader>

                    <div className="space-y-4 py-4">
                        <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                            <p className="text-slate-800 font-medium mb-2">
                                {alertData?.description}
                            </p>
                        </div>

                        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                            <h4 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
                                <AlertTriangle className="w-5 h-5 text-blue-600" />
                                Safety Precautions
                            </h4>
                            <div
                                className="text-slate-700 space-y-2 [&>br]:block [&>br]:my-1"
                                dangerouslySetInnerHTML={{ __html: alertData?.instructions || "" }}
                            />
                        </div>

                        <div className="text-sm text-slate-500 italic">
                            This alert has been sent to your email: {form.getValues("email")} and phone: {form.getValues("phone")}
                        </div>
                    </div>

                    <DialogFooter>
                        <Button
                            onClick={() => {
                                setShowAlertDialog(false);
                                setStep("confirm");
                            }}
                            className="w-full h-12 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                        >
                            I Understand
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Search Dialog */}
            <Dialog open={isSearchOpen} onOpenChange={setIsSearchOpen}>
                <DialogContent className="max-w-md bg-white">
                    <DialogHeader>
                        <DialogTitle>Search Location</DialogTitle>
                        <DialogDescription>Enter a city or area name to find your location.</DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 pt-4">
                        <div className="flex gap-2">
                            <Input
                                placeholder="e.g. Mumbai, MG Road..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                            />
                            <Button onClick={handleSearch} disabled={isSearching}>
                                {isSearching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                            </Button>
                        </div>

                        <div className="max-h-[300px] overflow-y-auto space-y-2">
                            {searchResults.map((result, i) => (
                                <button
                                    key={i}
                                    type="button"
                                    onClick={() => selectLocation(result)}
                                    className="w-full text-left p-3 rounded-lg hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-colors text-sm"
                                >
                                    <p className="font-medium text-slate-900 truncate">{result.display_name.split(",")[0]}</p>
                                    <p className="text-slate-500 text-xs truncate">{result.display_name}</p>
                                </button>
                            ))}
                            {searchResults.length === 0 && searchQuery && !isSearching && (
                                <p className="text-center text-slate-400 text-sm py-4">No results found</p>
                            )}
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
