"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Lock, User as UserIcon, MapPin, Phone, Mail, Search } from "lucide-react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

export default function AdminPage() {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [users, setUsers] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");

    const [isTriggering, setIsTriggering] = useState(false);
    const [alertType, setAlertType] = useState("Flood");
    const [alertSeverity, setAlertSeverity] = useState("High");
    const [alertDesc, setAlertDesc] = useState("");
    const [targetLocation, setTargetLocation] = useState("");
    const [customLocation, setCustomLocation] = useState("");
    const [isCustom, setIsCustom] = useState(false);

    // Sync custom location to target location
    useEffect(() => {
        if (isCustom) {
            setTargetLocation(customLocation);
        }
    }, [customLocation, isCustom]);

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        if (username === "admin" && password === "admin123") {
            setIsAuthenticated(true);
            toast.success("Welcome, Admin!");
            fetchUsers();
        } else {
            toast.error("Invalid Credentials");
        }
    };

    const deleteUser = async (userId: string) => {
        if (!confirm("Are you sure you want to delete this user?")) return;

        try {
            await api.delete(`/admin/users/${userId}`, {
                headers: { "X-Admin-Secret": "2004" }
            });
            toast.success("User deleted successfully");
            fetchUsers();
        } catch (error) {
            toast.error("Failed to delete user");
        }
    };

    const triggerAlert = async () => {
        if (!alertDesc) {
            toast.error("Please enter a description");
            return;
        }

        setIsTriggering(true);
        try {
            await api.post("/admin/trigger-alert", {
                type: alertType,
                severity: alertSeverity,
                description: alertDesc,
                target_location: targetLocation,
                instructions: "Follow safety guidelines immediately."
            }, {
                headers: { "X-Admin-Secret": "2004" }
            });
            toast.success("Alert broadcasted!");
            setAlertDesc("");
            setTargetLocation("");
        } catch (error) {
            toast.error("Failed to broadcast alert");
        } finally {
            setIsTriggering(false);
        }
    };

    const fetchUsers = async () => {
        setIsLoading(true);
        try {
            const response = await api.get("/admin/users", {
                headers: {
                    "X-Admin-Secret": "2004"
                }
            });
            setUsers(response.data.users);
        } catch (error) {
            toast.error("Failed to fetch users");
        } finally {
            setIsLoading(false);
        }
    };

    const filteredUsers = users.filter(user => {
        // 1. Search Filter (Name, Email, Phone)
        const matchesSearch =
            user.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.phone?.includes(searchTerm);

        // 2. Location Filter (Target Location Input)
        // If admin types a location, only show users in that location
        let matchesLocation = true;
        if (targetLocation && targetLocation.trim() !== "") {
            const target = targetLocation.toLowerCase().trim();
            const userCity = user.home_location?.city?.toLowerCase() || "";
            const userAddress = user.home_location?.address?.toLowerCase() || "";

            // Allow loose matching and synonym handling (e.g. Bangalore/Bengaluru)
            let normalizedTarget = target;
            if (target === "bangalore") normalizedTarget = "bengaluru";
            if (target === "bengaluru") normalizedTarget = "bangalore";
            // Add more as needed: "gurgaon" -> "gurugram" etc. but let's stick to main one

            // Check if userCity/Address contains target OR normalizedTarget
            // Also check if target contains userCity (reverse check)
            matchesLocation =
                userCity.includes(target) ||
                userCity.includes(normalizedTarget) ||
                userAddress.includes(target) ||
                userAddress.includes(normalizedTarget) ||
                // Handle case where target is "Mumbai Region" but user city is just "Mumbai"
                target.includes(userCity);
        }

        return matchesSearch && matchesLocation;
    });

    if (!isAuthenticated) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
                <Card className="w-full max-w-md shadow-xl border-none">
                    <CardHeader className="text-center pb-2">
                        <div className="w-16 h-16 bg-slate-900 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Lock className="w-8 h-8 text-white" />
                        </div>
                        <CardTitle className="text-2xl font-bold text-slate-900">Admin Access</CardTitle>
                        <CardDescription>Restricted Area. Authorized Personnel Only.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleLogin} className="space-y-4 mt-4">
                            <div className="space-y-2">
                                <Input
                                    placeholder="Username"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    className="h-12"
                                />
                            </div>
                            <div className="space-y-2">
                                <Input
                                    type="password"
                                    placeholder="Password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="h-12"
                                />
                            </div>
                            <Button type="submit" className="w-full h-12 bg-slate-900 hover:bg-slate-800 text-lg">
                                Login
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 p-4 md:p-8">
            <div className="max-w-7xl mx-auto space-y-8">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900">User Database</h1>
                        <p className="text-slate-500">Total Registered Users: {users.length}</p>
                    </div>
                    <div className="flex gap-4 w-full md:w-auto">
                        <div className="relative flex-1 md:w-80">
                            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                            <Input
                                placeholder="Search users..."
                                className="pl-10 bg-white"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <Button onClick={fetchUsers} variant="outline" className="bg-white">
                            Refresh
                        </Button>
                        <Button onClick={() => setIsAuthenticated(false)} variant="destructive">
                            Logout
                        </Button>
                    </div>
                </div>

                {/* Broadcast Alert Section */}
                <Card className="border-none shadow-md bg-white p-6">
                    <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse" />
                        Broadcast Emergency Alert
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-700">Type</label>
                            <select
                                className="w-full h-10 rounded-md border border-slate-200 bg-white px-3"
                                value={alertType}
                                onChange={(e) => setAlertType(e.target.value)}
                            >
                                <option>Flood</option>
                                <option>Earthquake</option>
                                <option>Cyclone</option>
                                <option>Fire</option>
                                <option>Tsunami</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-700">Severity</label>
                            <select
                                className="w-full h-10 rounded-md border border-slate-200 bg-white px-3"
                                value={alertSeverity}
                                onChange={(e) => setAlertSeverity(e.target.value)}
                            >
                                <option>High</option>
                                <option>Medium</option>
                                <option>Low</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-slate-700">Target Location</label>
                            <div className="space-y-2">
                                <select
                                    className="w-full h-10 rounded-md border border-slate-200 bg-white px-3"
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        if (val === "Other") {
                                            setIsCustom(true);
                                            setTargetLocation(customLocation);
                                        } else {
                                            setIsCustom(false);
                                            setTargetLocation(val);
                                        }
                                    }}
                                    defaultValue=""
                                >
                                    <option value="">All Locations</option>
                                    <option value="Mumbai">Mumbai Region</option>
                                    <option value="Delhi">Delhi NCR</option>
                                    <option value="Bangalore">Bengaluru Region</option>
                                    <option value="Kolkata">Kolkata Region</option>
                                    <option value="Chennai">Chennai Region</option>
                                    <option value="Hyderabad">Hyderabad Region</option>
                                    <option value="Other">Other (Custom)</option>
                                </select>

                                {isCustom && (
                                    <Input
                                        placeholder="Enter city name..."
                                        value={customLocation}
                                        onChange={(e) => setCustomLocation(e.target.value)}
                                        className="bg-white animate-in fade-in slide-in-from-top-1"
                                    />
                                )}
                            </div>
                        </div>
                        <div className="space-y-2 md:col-span-4">
                            <label className="text-sm font-medium text-slate-700">Description</label>
                            <div className="flex gap-2">
                                <Input
                                    placeholder="e.g. Heavy rain expected in downtown area..."
                                    value={alertDesc}
                                    onChange={(e) => setAlertDesc(e.target.value)}
                                    className="bg-white"
                                />
                                <Button
                                    onClick={triggerAlert}
                                    disabled={isTriggering}
                                    className="bg-red-600 hover:bg-red-700 text-white min-w-[120px]"
                                >
                                    {isTriggering ? "Sending..." : "PUSH ALERT"}
                                </Button>
                            </div>
                        </div>
                    </div>
                </Card>

                <Card className="border-none shadow-lg overflow-hidden bg-white">
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader className="bg-slate-50">
                                <TableRow>
                                    <TableHead className="w-[250px]">User</TableHead>
                                    <TableHead>Contact Info</TableHead>
                                    <TableHead>Location</TableHead>
                                    <TableHead className="text-right">User ID</TableHead>
                                    <TableHead className="w-[100px]">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {isLoading ? (
                                    <TableRow>
                                        <TableCell colSpan={4} className="text-center py-12 text-slate-500">
                                            Loading users...
                                        </TableCell>
                                    </TableRow>
                                ) : filteredUsers.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={4} className="text-center py-12 text-slate-500">
                                            No users found.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredUsers.map((user) => (
                                        <TableRow key={user.id} className="hover:bg-slate-50/50">
                                            <TableCell>
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold">
                                                        {user.full_name?.charAt(0) || "U"}
                                                    </div>
                                                    <div>
                                                        <div className="font-medium text-slate-900">{user.full_name}</div>
                                                        <div className="text-xs text-slate-500">Joined recently</div>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="space-y-1">
                                                    <div className="flex items-center gap-2 text-sm text-slate-600">
                                                        <Mail className="w-3 h-3" /> {user.email}
                                                    </div>
                                                    <div className="flex items-center gap-2 text-sm text-slate-600">
                                                        <Phone className="w-3 h-3" /> {user.phone || "N/A"}
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-start gap-2 text-sm text-slate-600 max-w-[300px]">
                                                    <MapPin className="w-3 h-3 mt-1 shrink-0" />
                                                    <span>
                                                        {user.home_location?.address ||
                                                            (user.home_location?.city ? `${user.home_location.city}` : "Location not set")}
                                                    </span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-right font-mono text-xs text-slate-400">
                                                {user.id.slice(0, 8)}...
                                            </TableCell>
                                            <TableCell>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="text-red-500 hover:text-red-700 hover:bg-red-50"
                                                    onClick={() => deleteUser(user.id)}
                                                >
                                                    Delete
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </Card>
            </div>
        </div>
    );
}
