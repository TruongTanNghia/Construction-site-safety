"use client";

import { useState, useRef } from "react";
import SourceSelector from "@/components/SourceSelector";
import DetectionPanel from "@/components/DetectionPanel";
import { api, ws } from "@/lib/api";

interface Detection {
    class: string;
    confidence: number;
    bbox: number[];
    model: string;
}

export default function MonitorPage() {
    const [isStreaming, setIsStreaming] = useState(false);
    const [streamUrl, setStreamUrl] = useState<string | undefined>();
    const [detections, setDetections] = useState<Detection[]>([]);
    const [alertActive, setAlertActive] = useState(false);
    const [useFire, setUseFire] = useState(true);
    const [usePpe, setUsePpe] = useState(true);
    const [ppeVersion, setPpeVersion] = useState<"v8" | "v12">("v8");
    const [status, setStatus] = useState<string>("Ready");
    const [uploadProgress, setUploadProgress] = useState<number | null>(null);
    const wsRef = useRef<WebSocket | null>(null);

    const fireCount = detections.filter(d => d.model === "fire").length;
    const ppeCount = detections.filter(d => d.model === "ppe_v8" || d.model === "ppe_v12" || d.model === "ppe").length;

    const handleRtspConnect = async (url: string) => {
        try {
            setStatus("Connecting...");
            if (!url.startsWith("rtsp://") && !url.startsWith("http://") && !url.startsWith("https://")) {
                setStatus("Invalid URL format");
                return;
            }
            await api.startStream(url);
            await new Promise(resolve => setTimeout(resolve, 500));
            setStreamUrl(`${api.getStreamUrl(useFire, usePpe, ppeVersion)}&t=${Date.now()}`);
            setIsStreaming(true);
            setStatus("Live");
        } catch (err: unknown) {
            setStatus("Connection failed");
            console.error(err);
        }
    };

    const handleVideoUpload = async (file: File) => {
        try {
            setStatus("Uploading...");
            setUploadProgress(0);
            const result = await api.uploadVideo(file);
            setUploadProgress(100);
            setStatus("Processing...");

            const wsUrl = ws.getProcessVideoWsUrl();
            const websocket = new WebSocket(wsUrl);
            wsRef.current = websocket;

            websocket.onopen = () => {
                websocket.send(JSON.stringify({
                    video_path: result.path,
                    use_fire: useFire,
                    use_ppe: usePpe,
                    ppe_version: ppeVersion,  // Send PPE version to backend
                }));
                setIsStreaming(true);
                setStatus("Processing");
            };

            websocket.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    if (data.frame) {
                        const img = document.getElementById("video-frame") as HTMLImageElement;
                        if (img) img.src = `data:image/jpeg;base64,${data.frame}`;
                    }
                    if (data.detections) setDetections(data.detections);
                    if (data.alert !== undefined) setAlertActive(data.alert);
                    if (data.status === "completed") {
                        setIsStreaming(false);
                        setStatus("Complete");
                    }
                    if (data.error) {
                        setStatus("Error");
                        setIsStreaming(false);
                    }
                } catch (e) {
                    console.error(e);
                }
            };

            websocket.onerror = () => {
                setStatus("Connection Error");
                setIsStreaming(false);
            };
            websocket.onclose = () => setIsStreaming(false);
        } catch (err) {
            setStatus("Upload failed");
            console.error(err);
        } finally {
            setUploadProgress(null);
        }
    };

    const handleStop = async () => {
        if (wsRef.current) {
            try { wsRef.current.close(); } catch (e) { console.error(e); }
            wsRef.current = null;
        }
        try { await api.stopStream(); } catch (err) { console.error(err); }
        setIsStreaming(false);
        setStreamUrl(undefined);
        setDetections([]);
        setAlertActive(false);
        setUploadProgress(null);
        setStatus("Ready");
        const img = document.getElementById("video-frame") as HTMLImageElement;
        if (img) img.src = "";
    };

    return (
        <div className="p-6 h-full flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold">
                        <span className="gradient-text">Live</span> Monitor
                    </h1>
                    <p className="text-sm text-gray-500">Real-time AI-powered safety detection</p>
                </div>
                <div className="flex items-center gap-3">
                    {/* PPE Version Indicator */}
                    {usePpe && (
                        <div className={`px-3 py-1.5 rounded-lg text-xs font-bold ${ppeVersion === "v12"
                                ? "bg-purple-500/20 text-purple-400 border border-purple-500/30"
                                : "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                            }`}>
                            PPE: YOLO{ppeVersion.toUpperCase()}
                        </div>
                    )}
                    {/* Alert Indicator */}
                    {alertActive && (
                        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/20 border border-red-500/30 animate-pulse">
                            <span className="text-red-400 font-bold">⚠️ ALERT ACTIVE</span>
                        </div>
                    )}
                    {/* Status Badge */}
                    <div className={`px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 ${isStreaming
                        ? "bg-green-500/20 text-green-400 border border-green-500/30"
                        : status === "Ready"
                            ? "bg-gray-500/20 text-gray-400 border border-gray-500/30"
                            : "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                        }`}>
                        {isStreaming && <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>}
                        {status}
                    </div>
                </div>
            </div>

            {/* Main Grid */}
            <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-6 min-h-0">
                {/* Video Container - Takes 3 columns */}
                <div className="lg:col-span-3 flex flex-col min-h-0">
                    <div className="card flex-1 flex flex-col p-0 overflow-hidden">
                        {/* Video Area */}
                        <div className="flex-1 relative bg-black min-h-[400px]">
                            {streamUrl ? (
                                <>
                                    <img
                                        src={streamUrl}
                                        alt="Video Stream"
                                        className="w-full h-full object-contain"
                                    />
                                    <div className="video-overlay"></div>
                                    <div className="live-indicator">
                                        <span className="text-xs font-bold">LIVE</span>
                                    </div>
                                </>
                            ) : isStreaming ? (
                                <>
                                    <img
                                        id="video-frame"
                                        alt="Video Stream"
                                        className="w-full h-full object-contain"
                                    />
                                    <div className="video-overlay"></div>
                                    <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/90 shadow-lg shadow-blue-500/30">
                                        <span className="w-2 h-2 bg-white rounded-full animate-pulse"></span>
                                        <span className="text-xs font-bold text-white">PROCESSING</span>
                                    </div>
                                </>
                            ) : (
                                <div className="w-full h-full flex flex-col items-center justify-center">
                                    <div className="w-24 h-24 rounded-3xl bg-white/5 flex items-center justify-center mb-6">
                                        <svg className="w-12 h-12 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                        </svg>
                                    </div>
                                    <p className="text-gray-400 font-medium mb-2">No Active Stream</p>
                                    <p className="text-sm text-gray-600">Upload a video or connect RTSP to start monitoring</p>
                                </div>
                            )}

                            {/* Detection Stats Overlay */}
                            {isStreaming && (
                                <div className="absolute bottom-4 left-4 right-4 flex gap-3">
                                    <div className="px-4 py-2 rounded-xl bg-black/70 backdrop-blur-sm border border-white/10 flex items-center gap-3">
                                        <span className="text-2xl">🔥</span>
                                        <div>
                                            <p className="text-[10px] text-gray-400 uppercase font-bold">Fire</p>
                                            <p className="text-xl font-bold text-red-400">{fireCount}</p>
                                        </div>
                                    </div>
                                    <div className="px-4 py-2 rounded-xl bg-black/70 backdrop-blur-sm border border-white/10 flex items-center gap-3">
                                        <span className="text-2xl">🦺</span>
                                        <div>
                                            <p className="text-[10px] text-gray-400 uppercase font-bold">PPE</p>
                                            <p className="text-xl font-bold text-orange-400">{ppeCount}</p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Progress Bar */}
                        {uploadProgress !== null && (
                            <div className="p-4 border-t border-white/5">
                                <div className="flex justify-between text-sm mb-2">
                                    <span className="text-gray-400 font-medium">Uploading video...</span>
                                    <span className="text-blue-400 font-bold">{uploadProgress}%</span>
                                </div>
                                <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 transition-all duration-300"
                                        style={{ width: `${uploadProgress}%` }}
                                    ></div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Panel - Takes 1 column */}
                <div className="space-y-5 overflow-y-auto">
                    <SourceSelector
                        onRtspConnect={handleRtspConnect}
                        onVideoUpload={handleVideoUpload}
                        onStop={handleStop}
                        isStreaming={isStreaming}
                        useFire={useFire}
                        usePpe={usePpe}
                        ppeVersion={ppeVersion}
                        onToggleFire={() => setUseFire(!useFire)}
                        onTogglePpe={() => setUsePpe(!usePpe)}
                        onChangePpeVersion={setPpeVersion}
                    />
                    <DetectionPanel
                        detections={detections}
                        alertActive={alertActive}
                    />
                </div>
            </div>
        </div>
    );
}
