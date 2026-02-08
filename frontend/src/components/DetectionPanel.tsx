"use client";

interface Detection {
    class: string;
    confidence: number;
    bbox: number[];
    model: string;
}

interface DetectionPanelProps {
    detections: Detection[];
    alertActive: boolean;
}

export default function DetectionPanel({ detections, alertActive }: DetectionPanelProps) {
    const fireDetections = detections.filter((d) => d.model === "fire");
    const ppeDetections = detections.filter((d) => d.model === "ppe");

    const isDangerous = (className: string) => {
        const lower = className.toLowerCase().replace(/-|_| /g, "");
        return (
            lower.includes("fire") ||
            lower.includes("smoke") ||
            lower.includes("flame") ||
            lower.includes("nohardhat") ||
            lower.includes("nosafetyvest") ||
            lower.includes("nohelmet") ||
            lower.includes("novest")
        );
    };

    return (
        <div className="space-y-5">
            {/* Alert Banner */}
            {alertActive && (
                <div className="card-solid bg-gradient-to-r from-red-500/20 to-orange-500/20 border border-red-500/30 pulse-danger">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-red-500/30 flex items-center justify-center">
                            <svg className="w-7 h-7 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                        </div>
                        <div>
                            <p className="font-bold text-red-400 text-lg">⚠️ ALERT TRIGGERED</p>
                            <p className="text-sm text-red-300/80">Safety violation detected - Notification sent</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Detection Stats */}
            <div className="grid grid-cols-2 gap-3">
                <div className="stat-card stat-card-danger p-4">
                    <div className="flex items-center gap-3 mb-2">
                        <span className="text-2xl">🔥</span>
                        <span className="text-xs font-bold text-gray-400 uppercase">Fire</span>
                    </div>
                    <p className="text-3xl font-bold text-red-400">{fireDetections.length}</p>
                </div>

                <div className="stat-card p-4" style={{ borderTop: "3px solid #f97316" }}>
                    <div className="flex items-center gap-3 mb-2">
                        <span className="text-2xl">🦺</span>
                        <span className="text-xs font-bold text-gray-400 uppercase">PPE</span>
                    </div>
                    <p className="text-3xl font-bold text-orange-400">{ppeDetections.length}</p>
                </div>
            </div>

            {/* Detection List */}
            <div className="card">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-sm text-gray-400 uppercase tracking-wide flex items-center gap-2">
                        <svg className="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                        Detections
                    </h3>
                    <span className="text-xs text-gray-500">{detections.length} total</span>
                </div>

                {detections.length === 0 ? (
                    <div className="text-center py-8">
                        <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mx-auto mb-4">
                            <svg className="w-8 h-8 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <p className="text-gray-500 font-medium">No detections yet</p>
                        <p className="text-xs text-gray-600 mt-1">Start streaming to see detections</p>
                    </div>
                ) : (
                    <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                        {detections.map((det, idx) => {
                            const dangerous = isDangerous(det.class);
                            return (
                                <div
                                    key={idx}
                                    className={`detection-item ${dangerous ? "detection-item-alert" : ""}`}
                                >
                                    <div className="flex items-center gap-3">
                                        <span className={`badge ${det.model === "fire" ? "badge-fire" : dangerous ? "badge-ppe" : "badge-safe"}`}>
                                            {det.model === "fire" ? "🔥" : "🦺"}
                                        </span>
                                        <div>
                                            <p className="font-medium text-sm">{det.class}</p>
                                            <p className="text-[10px] text-gray-500 uppercase">{det.model} detection</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className={`text-sm font-bold ${dangerous ? "text-red-400" : "text-green-400"}`}>
                                            {(det.confidence * 100).toFixed(0)}%
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
