"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";

const menuItems = [
    {
        name: "Dashboard",
        href: "/",
        icon: (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
        ),
    },
    {
        name: "Live Monitor",
        href: "/monitor",
        icon: (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
        ),
    },
    {
        name: "Alert History",
        href: "/alerts",
        icon: (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
        ),
    },
    {
        name: "Settings",
        href: "/settings",
        icon: (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
        ),
    },
];

interface ModelsStatus {
    fire: boolean;
    ppe: boolean;
    ppe_promax: boolean;
}

export default function Sidebar() {
    const pathname = usePathname();
    const [modelsLoaded, setModelsLoaded] = useState<ModelsStatus>({ fire: false, ppe: false, ppe_promax: false });
    const [currentTime, setCurrentTime] = useState("");

    useEffect(() => {
        // Check model status
        api.getModels().then((data) => {
            setModelsLoaded({
                fire: data.fire?.loaded ?? false,
                ppe: data.ppe?.loaded ?? false,
                ppe_promax: data.ppe_promax?.loaded ?? false
            });
        }).catch(() => { });

        // Update time
        const updateTime = () => {
            setCurrentTime(new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }));
        };
        updateTime();
        const interval = setInterval(updateTime, 1000);
        return () => clearInterval(interval);
    }, []);

    const allModelsLoaded = modelsLoaded.fire && modelsLoaded.ppe && modelsLoaded.ppe_promax;

    return (
        <aside className="sidebar w-72 flex flex-col">
            {/* Logo Section */}
            <div className="p-6 border-b border-white/5">
                <div className="flex items-center gap-4">
                    <div className="relative">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 via-purple-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-blue-500/25">
                            <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                            </svg>
                        </div>
                        {allModelsLoaded && (
                            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-[#0a0a0f] animate-pulse"></div>
                        )}
                    </div>
                    <div>
                        <h1 className="font-bold text-xl tracking-tight">SafetyGuard</h1>
                        <p className="text-xs text-gray-500 font-medium">AI Construction Monitor</p>
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 p-4 space-y-1">
                <p className="px-4 py-2 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Main Menu</p>
                <ul className="space-y-1">
                    {menuItems.map((item) => {
                        const isActive = pathname === item.href;
                        return (
                            <li key={item.href}>
                                <Link
                                    href={item.href}
                                    className={`${isActive ? "sidebar-item-active" : "sidebar-item"}`}
                                >
                                    <span className={isActive ? "text-blue-400" : ""}>{item.icon}</span>
                                    <span className="font-medium">{item.name}</span>
                                    {isActive && (
                                        <div className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-400"></div>
                                    )}
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </nav>

            {/* System Status Panel */}
            <div className="p-4 border-t border-white/5 space-y-4">
                {/* AI Models Status */}
                <div className="card-solid">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-wide">AI Models</span>
                        <span className={`w-2 h-2 rounded-full ${allModelsLoaded ? "bg-green-500 animate-pulse" : "bg-yellow-500"}`}></span>
                    </div>
                    <div className="space-y-2">
                        {/* Fire Model */}
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-400 flex items-center gap-2">
                                <span className="text-lg">🔥</span> Fire Detection
                            </span>
                            <span className={`badge text-[10px] ${modelsLoaded.fire ? "badge-safe" : "bg-gray-700 text-gray-400"}`}>
                                {modelsLoaded.fire ? "READY" : "LOADING"}
                            </span>
                        </div>
                        {/* PPE v8 Model */}
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-400 flex items-center gap-2">
                                <span className="text-lg">🦺</span> PPE v8
                            </span>
                            <span className={`badge text-[10px] ${modelsLoaded.ppe ? "badge-safe" : "bg-gray-700 text-gray-400"}`}>
                                {modelsLoaded.ppe ? "READY" : "LOADING"}
                            </span>
                        </div>
                        {/* PPE PROMAX v12 Model */}
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-400 flex items-center gap-2">
                                <span className="text-lg">✨</span> PPE v12 PROMAX
                            </span>
                            <span className={`badge text-[10px] ${modelsLoaded.ppe_promax ? "bg-purple-500/30 text-purple-400 border border-purple-500/50" : "bg-gray-700 text-gray-400"}`}>
                                {modelsLoaded.ppe_promax ? "READY" : "LOADING"}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Clock & Version */}
                <div className="flex items-center justify-between px-2">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
                            <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <span className="text-lg font-mono text-gray-300">{currentTime}</span>
                    </div>
                    <span className="text-[10px] text-gray-600 font-mono">v1.1.0</span>
                </div>
            </div>
        </aside>
    );
}
