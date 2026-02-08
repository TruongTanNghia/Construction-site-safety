"use client";

import { useEffect, useRef, useState } from "react";

interface Detection {
    class: string;
    confidence: number;
    bbox: number[];
    model: string;
}

interface VideoPlayerProps {
    wsUrl?: string;
    streamUrl?: string;
    onDetections?: (detections: Detection[]) => void;
    onAlert?: (triggered: boolean) => void;
}

export default function VideoPlayer({
    wsUrl,
    streamUrl,
    onDetections,
    onAlert,
}: VideoPlayerProps) {
    const imgRef = useRef<HTMLImageElement>(null);
    const [isConnected, setIsConnected] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const wsRef = useRef<WebSocket | null>(null);

    useEffect(() => {
        if (wsUrl) {
            // WebSocket mode
            const ws = new WebSocket(wsUrl);
            wsRef.current = ws;

            ws.onopen = () => {
                setIsConnected(true);
                setError(null);
                console.log("WebSocket connected");
            };

            ws.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);

                    if (data.frame && imgRef.current) {
                        imgRef.current.src = `data:image/jpeg;base64,${data.frame}`;
                    }

                    if (data.detections && onDetections) {
                        onDetections(data.detections);
                    }

                    if (data.alert !== undefined && onAlert) {
                        onAlert(data.alert);
                    }

                    if (data.error) {
                        setError(data.error);
                    }

                    if (data.status === "completed") {
                        setIsConnected(false);
                    }
                } catch (e) {
                    console.error("Error parsing WebSocket message:", e);
                }
            };

            ws.onerror = (e) => {
                console.error("WebSocket error:", e);
                setError("Connection error");
            };

            ws.onclose = () => {
                setIsConnected(false);
                console.log("WebSocket closed");
            };

            return () => {
                ws.close();
            };
        }
    }, [wsUrl, onDetections, onAlert]);

    // For MJPEG stream mode
    if (streamUrl && !wsUrl) {
        return (
            <div className="relative w-full aspect-video bg-black rounded-xl overflow-hidden">
                <img
                    src={streamUrl}
                    alt="Video Stream"
                    className="w-full h-full object-contain"
                    onError={() => setError("Stream error")}
                />
                {error && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/80">
                        <p className="text-red-400">{error}</p>
                    </div>
                )}
            </div>
        );
    }

    return (
        <div className="relative w-full aspect-video bg-black rounded-xl overflow-hidden">
            {/* Video frame display */}
            <img
                ref={imgRef}
                alt="Detection Stream"
                className="w-full h-full object-contain"
            />

            {/* Connection status overlay */}
            {!isConnected && !error && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80">
                    <svg className="w-16 h-16 text-gray-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    <p className="text-gray-500">Waiting for stream...</p>
                    <p className="text-xs text-gray-600 mt-2">Select a video source to begin</p>
                </div>
            )}

            {/* Error overlay */}
            {error && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80">
                    <svg className="w-16 h-16 text-red-500 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    <p className="text-red-400">{error}</p>
                </div>
            )}

            {/* Connection indicator */}
            {isConnected && (
                <div className="absolute top-4 left-4 flex items-center gap-2 bg-black/60 px-3 py-1.5 rounded-full">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-xs text-green-400 font-medium">LIVE</span>
                </div>
            )}
        </div>
    );
}
