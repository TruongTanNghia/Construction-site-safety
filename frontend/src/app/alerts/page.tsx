"use client";

import { useEffect, useState } from "react";
import { api, Alert, API_BASE_URL } from "@/lib/api";

type FilterType = "all" | "ppe" | "fire";

export default function AlertsPage() {
    const [alerts, setAlerts] = useState<Alert[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [filter, setFilter] = useState<FilterType>("all");

    const fetchAlerts = async () => {
        setLoading(true);
        try {
            const data = await api.getAlerts();
            setAlerts(data.alerts);
        } catch (err) {
            console.error("Failed to fetch alerts:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAlerts();
    }, []);

    const handleDelete = async (alert: Alert) => {
        try {
            await api.deleteAlert(alert.type, alert.name);
            setAlerts(alerts.filter((a) => a.name !== alert.name));
        } catch (err) {
            console.error("Failed to delete alert:", err);
        }
    };

    const formatDate = (timestamp: number) => {
        return new Date(timestamp * 1000).toLocaleString("vi-VN");
    };

    const filteredAlerts = filter === "all" ? alerts : alerts.filter((a) => a.type === filter);
    const ppeCount = alerts.filter((a) => a.type === "ppe").length;
    const fireCount = alerts.filter((a) => a.type === "fire").length;

    return (
        <div className="p-8">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold mb-2">
                        <span className="gradient-text">Alert</span> History
                    </h1>
                    <p className="text-gray-500">View and manage captured safety violation screenshots</p>
                </div>
                <button
                    onClick={fetchAlerts}
                    className="btn btn-ghost flex items-center gap-2"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Refresh
                </button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
                <div className="stat-card">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-400 mb-1">Total Alerts</p>
                            <p className="text-4xl font-bold">{alerts.length}</p>
                        </div>
                        <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
                            <svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                            </svg>
                        </div>
                    </div>
                </div>

                <div className="stat-card stat-card-danger">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-400 mb-1">Fire Alerts</p>
                            <p className="text-4xl font-bold text-red-400">{fireCount}</p>
                        </div>
                        <div className="w-12 h-12 rounded-xl bg-red-500/20 flex items-center justify-center">
                            <span className="text-2xl">🔥</span>
                        </div>
                    </div>
                </div>

                <div className="stat-card stat-card-warning">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-400 mb-1">PPE Violations</p>
                            <p className="text-4xl font-bold text-orange-400">{ppeCount}</p>
                        </div>
                        <div className="w-12 h-12 rounded-xl bg-orange-500/20 flex items-center justify-center">
                            <span className="text-2xl">🦺</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Filter Tabs */}
            <div className="flex gap-2 p-1.5 bg-white/5 rounded-xl w-fit mb-6">
                <button
                    onClick={() => setFilter("all")}
                    className={`px-5 py-2.5 rounded-lg font-semibold text-sm transition-all ${filter === "all"
                            ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg"
                            : "text-gray-400 hover:text-white"
                        }`}
                >
                    All ({alerts.length})
                </button>
                <button
                    onClick={() => setFilter("fire")}
                    className={`px-5 py-2.5 rounded-lg font-semibold text-sm transition-all ${filter === "fire"
                            ? "bg-gradient-to-r from-red-500 to-orange-500 text-white shadow-lg"
                            : "text-gray-400 hover:text-white"
                        }`}
                >
                    🔥 Fire ({fireCount})
                </button>
                <button
                    onClick={() => setFilter("ppe")}
                    className={`px-5 py-2.5 rounded-lg font-semibold text-sm transition-all ${filter === "ppe"
                            ? "bg-gradient-to-r from-orange-500 to-yellow-500 text-white shadow-lg"
                            : "text-gray-400 hover:text-white"
                        }`}
                >
                    🦺 PPE ({ppeCount})
                </button>
            </div>

            {/* Alerts Grid */}
            {loading ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                    {[...Array(8)].map((_, i) => (
                        <div key={i} className="aspect-video skeleton"></div>
                    ))}
                </div>
            ) : filteredAlerts.length === 0 ? (
                <div className="card text-center py-20">
                    <div className="w-20 h-20 rounded-3xl bg-white/5 flex items-center justify-center mx-auto mb-6">
                        <svg className="w-10 h-10 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                    <h3 className="text-xl font-bold text-gray-300 mb-2">
                        {filter === "all" ? "No Alerts Yet" : `No ${filter === "fire" ? "Fire" : "PPE"} Alerts`}
                    </h3>
                    <p className="text-gray-500 max-w-md mx-auto">
                        {filter === "all"
                            ? "Alerts will appear here when safety violations are detected during monitoring."
                            : `No ${filter === "fire" ? "fire" : "PPE violation"} alerts have been captured yet.`}
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                    {filteredAlerts.map((alert) => (
                        <div
                            key={alert.name}
                            className="group relative aspect-video rounded-2xl overflow-hidden cursor-pointer border border-white/5 hover:border-white/10 transition-all hover:shadow-2xl hover:shadow-black/50"
                            onClick={() => setSelectedImage(`${API_BASE_URL}${alert.url}`)}
                        >
                            <img
                                src={`${API_BASE_URL}${alert.url}`}
                                alt={alert.name}
                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                            />

                            {/* Gradient Overlay */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-60 group-hover:opacity-100 transition-opacity"></div>

                            {/* Type Badge */}
                            <div className="absolute top-3 left-3">
                                <span className={`badge ${alert.type === "fire" ? "badge-fire" : "badge-ppe"}`}>
                                    {alert.type === "fire" ? "🔥 Fire" : "🦺 PPE"}
                                </span>
                            </div>

                            {/* Bottom Info */}
                            <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-2 group-hover:translate-y-0 transition-transform">
                                <div className="flex items-center justify-between">
                                    <p className="text-xs text-gray-300">{formatDate(alert.timestamp)}</p>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleDelete(alert);
                                        }}
                                        className="p-2 bg-red-500/80 hover:bg-red-500 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Lightbox Modal */}
            {selectedImage && (
                <div
                    className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-8 backdrop-blur-sm"
                    onClick={() => setSelectedImage(null)}
                >
                    <button
                        onClick={() => setSelectedImage(null)}
                        className="absolute top-6 right-6 p-3 bg-white/10 hover:bg-white/20 rounded-xl transition-colors"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                    <img
                        src={selectedImage}
                        alt="Alert"
                        className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl"
                    />
                </div>
            )}
        </div>
    );
}
