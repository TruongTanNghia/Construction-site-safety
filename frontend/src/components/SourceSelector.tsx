"use client";

import { useRef, useState } from "react";

interface SourceSelectorProps {
    onRtspConnect: (url: string) => void;
    onVideoUpload: (file: File) => void;
    onStop: () => void;
    isStreaming: boolean;
    useFire: boolean;
    usePpe: boolean;
    ppeVersion: "v8" | "v12";
    onToggleFire: () => void;
    onTogglePpe: () => void;
    onChangePpeVersion: (version: "v8" | "v12") => void;
}

export default function SourceSelector({
    onRtspConnect,
    onVideoUpload,
    onStop,
    isStreaming,
    useFire,
    usePpe,
    ppeVersion,
    onToggleFire,
    onTogglePpe,
    onChangePpeVersion,
}: SourceSelectorProps) {
    const [mode, setMode] = useState<"rtsp" | "upload">("upload");
    const [rtspUrl, setRtspUrl] = useState("");
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            onVideoUpload(file);
            e.target.value = "";
        }
    };

    return (
        <div className="card space-y-5">
            <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm text-gray-400 uppercase tracking-wide">Video Source</h3>
                {isStreaming && (
                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                )}
            </div>

            {/* Mode Tabs */}
            <div className="flex gap-2 p-1 bg-white/5 rounded-xl">
                <button
                    onClick={() => setMode("upload")}
                    className={`flex-1 py-2.5 px-4 rounded-lg font-semibold text-sm transition-all ${mode === "upload"
                        ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg shadow-blue-500/25"
                        : "text-gray-400 hover:text-white"
                        }`}
                >
                    📹 Upload
                </button>
                <button
                    onClick={() => setMode("rtsp")}
                    className={`flex-1 py-2.5 px-4 rounded-lg font-semibold text-sm transition-all ${mode === "rtsp"
                        ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg shadow-blue-500/25"
                        : "text-gray-400 hover:text-white"
                        }`}
                >
                    📡 RTSP
                </button>
            </div>

            {/* RTSP Input */}
            {mode === "rtsp" && (
                <div className="space-y-3">
                    <input
                        type="text"
                        value={rtspUrl}
                        onChange={(e) => setRtspUrl(e.target.value)}
                        placeholder="rtsp://user:pass@ip:port/stream"
                        className="input text-sm"
                        disabled={isStreaming}
                    />
                    <button
                        onClick={() => onRtspConnect(rtspUrl)}
                        disabled={!rtspUrl || isStreaming}
                        className="btn btn-primary w-full"
                    >
                        {isStreaming ? "Connected" : "Connect Stream"}
                    </button>
                </div>
            )}

            {/* File Upload */}
            {mode === "upload" && (
                <div className="space-y-3">
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="video/*"
                        onChange={handleFileChange}
                        className="hidden"
                    />
                    <button
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isStreaming}
                        className="w-full py-10 border-2 border-dashed border-white/10 rounded-2xl hover:border-blue-500/50 hover:bg-blue-500/5 transition-all group"
                    >
                        <div className="flex flex-col items-center gap-3">
                            <div className="w-14 h-14 rounded-2xl bg-white/5 group-hover:bg-blue-500/20 flex items-center justify-center transition-colors">
                                <svg className="w-7 h-7 text-gray-500 group-hover:text-blue-400 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                                </svg>
                            </div>
                            <div>
                                <span className="text-gray-400 group-hover:text-white font-medium transition-colors">Click to upload video</span>
                                <p className="text-xs text-gray-600 mt-1">MP4, AVI, MOV, MKV supported</p>
                            </div>
                        </div>
                    </button>
                </div>
            )}

            {/* Detection Models */}
            <div className="space-y-3 pt-3 border-t border-white/5">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">Detection Models</p>

                {/* Fire Detection Toggle */}
                <button
                    onClick={onToggleFire}
                    className={`w-full py-3 px-4 rounded-xl text-sm font-semibold transition-all flex items-center justify-between ${useFire
                        ? "bg-gradient-to-br from-red-500/20 to-orange-500/20 text-red-400 border border-red-500/30 shadow-lg shadow-red-500/10"
                        : "bg-white/5 text-gray-500 border border-transparent"
                        }`}
                >
                    <div className="flex items-center gap-3">
                        <span className="text-xl">🔥</span>
                        <span>Fire Detection</span>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded ${useFire ? "bg-red-500/30" : "bg-white/10"}`}>
                        {useFire ? "ON" : "OFF"}
                    </span>
                </button>

                {/* PPE Detection Toggle */}
                <button
                    onClick={onTogglePpe}
                    className={`w-full py-3 px-4 rounded-xl text-sm font-semibold transition-all flex items-center justify-between ${usePpe
                        ? "bg-gradient-to-br from-orange-500/20 to-yellow-500/20 text-orange-400 border border-orange-500/30 shadow-lg shadow-orange-500/10"
                        : "bg-white/5 text-gray-500 border border-transparent"
                        }`}
                >
                    <div className="flex items-center gap-3">
                        <span className="text-xl">🦺</span>
                        <span>PPE Detection</span>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded ${usePpe ? "bg-orange-500/30" : "bg-white/10"}`}>
                        {usePpe ? "ON" : "OFF"}
                    </span>
                </button>

                {/* PPE Model Version Selector - Only show if PPE is enabled */}
                {usePpe && (
                    <div className="ml-8 space-y-2">
                        <p className="text-xs text-gray-500">Choose PPE model version:</p>
                        <div className="flex gap-2">
                            <button
                                onClick={() => onChangePpeVersion("v8")}
                                className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition-all ${ppeVersion === "v8"
                                        ? "bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg"
                                        : "bg-white/5 text-gray-400 hover:bg-white/10"
                                    }`}
                            >
                                <div className="flex flex-col items-center gap-0.5">
                                    <span className="font-bold">YOLOv8</span>
                                    <span className="text-[10px] opacity-70">Standard</span>
                                </div>
                            </button>
                            <button
                                onClick={() => onChangePpeVersion("v12")}
                                className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition-all ${ppeVersion === "v12"
                                        ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg"
                                        : "bg-white/5 text-gray-400 hover:bg-white/10"
                                    }`}
                            >
                                <div className="flex flex-col items-center gap-0.5">
                                    <span className="font-bold">YOLOv12</span>
                                    <span className="text-[10px] opacity-70">PROMAX ✨</span>
                                </div>
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Stop Button */}
            {isStreaming && (
                <button onClick={onStop} className="btn btn-danger w-full flex items-center justify-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 10a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" />
                    </svg>
                    Stop Stream
                </button>
            )}
        </div>
    );
}
