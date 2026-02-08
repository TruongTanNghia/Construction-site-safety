"use client";

import { useState } from "react";

export default function SettingsPage() {
    const [zaloToken, setZaloToken] = useState(
        "3538497130715568071:dmfLXnDlIJAMXzrMjQXmRhFEXoCQmPyuHNloEcVLzekkFuADefjwHBaGZmOPWkwS"
    );
    const [chatId, setChatId] = useState("a32f49a30cfee5a0bcef");
    const [imgbbKey, setImgbbKey] = useState("3637d51e3ab8c8400be8e33599ccc0c4");
    const [alertCooldown, setAlertCooldown] = useState(15);
    const [confidenceThreshold, setConfidenceThreshold] = useState(0.5);
    const [saved, setSaved] = useState(false);
    const [testStatus, setTestStatus] = useState<"idle" | "testing" | "success" | "error">("idle");

    const handleSave = () => {
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
    };

    const handleTestAlert = async () => {
        setTestStatus("testing");
        try {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 2000));
            setTestStatus("success");
            setTimeout(() => setTestStatus("idle"), 3000);
        } catch {
            setTestStatus("error");
            setTimeout(() => setTestStatus("idle"), 3000);
        }
    };

    return (
        <div className="p-8 max-w-4xl">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold mb-2">
                    <span className="gradient-text">Settings</span>
                </h1>
                <p className="text-gray-500">Configure system parameters and integrations</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Settings - 2 columns */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Zalo Bot Settings */}
                    <div className="card">
                        <div className="flex items-center gap-4 mb-6">
                            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-blue-500/25">
                                <span className="text-2xl">📱</span>
                            </div>
                            <div>
                                <h2 className="text-lg font-bold">Zalo Bot Configuration</h2>
                                <p className="text-xs text-gray-500">Real-time notification settings</p>
                            </div>
                        </div>

                        <div className="space-y-5">
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-2">Bot Token</label>
                                <input
                                    type="password"
                                    value={zaloToken}
                                    onChange={(e) => setZaloToken(e.target.value)}
                                    className="input font-mono text-sm"
                                    placeholder="Enter your Zalo Bot token"
                                />
                                <p className="text-xs text-gray-600 mt-2">Get from Zalo Developer Console</p>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-2">Chat ID</label>
                                    <input
                                        type="text"
                                        value={chatId}
                                        onChange={(e) => setChatId(e.target.value)}
                                        className="input font-mono text-sm"
                                        placeholder="Enter chat ID"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-2">ImgBB API Key</label>
                                    <input
                                        type="password"
                                        value={imgbbKey}
                                        onChange={(e) => setImgbbKey(e.target.value)}
                                        className="input font-mono text-sm"
                                        placeholder="Enter ImgBB key"
                                    />
                                </div>
                            </div>

                            <button
                                onClick={handleTestAlert}
                                disabled={testStatus === "testing"}
                                className="btn btn-ghost flex items-center gap-2"
                            >
                                {testStatus === "testing" ? (
                                    <>
                                        <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Sending test...
                                    </>
                                ) : testStatus === "success" ? (
                                    <>
                                        <svg className="w-4 h-4 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                        </svg>
                                        <span className="text-green-400">Test sent!</span>
                                    </>
                                ) : (
                                    <>
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                        </svg>
                                        Send Test Alert
                                    </>
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Detection Settings */}
                    <div className="card">
                        <div className="flex items-center gap-4 mb-6">
                            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-purple-500/25">
                                <span className="text-2xl">🎯</span>
                            </div>
                            <div>
                                <h2 className="text-lg font-bold">Detection Settings</h2>
                                <p className="text-xs text-gray-500">AI model parameters</p>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <div>
                                <div className="flex items-center justify-between mb-3">
                                    <label className="text-sm font-medium text-gray-400">Alert Cooldown</label>
                                    <span className="text-lg font-bold text-white">{alertCooldown}s</span>
                                </div>
                                <input
                                    type="range"
                                    value={alertCooldown}
                                    onChange={(e) => setAlertCooldown(parseInt(e.target.value))}
                                    className="w-full h-2 bg-white/10 rounded-full appearance-none cursor-pointer accent-purple-500"
                                    min={5}
                                    max={60}
                                    step={5}
                                />
                                <div className="flex justify-between text-xs text-gray-600 mt-2">
                                    <span>5s (Frequent)</span>
                                    <span>60s (Less spam)</span>
                                </div>
                            </div>

                            <div>
                                <div className="flex items-center justify-between mb-3">
                                    <label className="text-sm font-medium text-gray-400">Confidence Threshold</label>
                                    <span className="text-lg font-bold text-white">{(confidenceThreshold * 100).toFixed(0)}%</span>
                                </div>
                                <input
                                    type="range"
                                    value={confidenceThreshold}
                                    onChange={(e) => setConfidenceThreshold(parseFloat(e.target.value))}
                                    className="w-full h-2 bg-white/10 rounded-full appearance-none cursor-pointer accent-purple-500"
                                    min={0.1}
                                    max={0.95}
                                    step={0.05}
                                />
                                <div className="flex justify-between text-xs text-gray-600 mt-2">
                                    <span>More detections</span>
                                    <span>More accurate</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sidebar - 1 column */}
                <div className="space-y-6">
                    {/* Alert Triggers */}
                    <div className="card">
                        <h3 className="font-bold text-sm text-gray-400 uppercase tracking-wide mb-4">Alert Triggers</h3>

                        <div className="space-y-4">
                            <div>
                                <div className="flex items-center gap-2 mb-2">
                                    <span>🔥</span>
                                    <span className="text-sm font-medium">Fire Classes</span>
                                </div>
                                <div className="flex flex-wrap gap-1.5">
                                    {["fire", "smoke", "flame"].map((cls) => (
                                        <span key={cls} className="badge badge-fire text-[10px]">{cls}</span>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <div className="flex items-center gap-2 mb-2">
                                    <span>🦺</span>
                                    <span className="text-sm font-medium">PPE Violations</span>
                                </div>
                                <div className="flex flex-wrap gap-1.5">
                                    {["NO-Hardhat", "NO-Safety Vest"].map((cls) => (
                                        <span key={cls} className="badge badge-ppe text-[10px]">{cls}</span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Save Button */}
                    <button
                        onClick={handleSave}
                        className="btn btn-primary w-full flex items-center justify-center gap-2"
                    >
                        {saved ? (
                            <>
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                                Saved!
                            </>
                        ) : (
                            <>
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                                </svg>
                                Save Settings
                            </>
                        )}
                    </button>

                    {/* Info Card */}
                    <div className="card bg-gradient-to-br from-blue-500/10 to-purple-500/10 border-blue-500/20">
                        <div className="flex gap-3">
                            <svg className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <div>
                                <p className="text-sm text-blue-300 font-medium mb-1">Pro Tip</p>
                                <p className="text-xs text-gray-400">
                                    For advanced config, edit <code className="text-blue-400 bg-blue-500/20 px-1 py-0.5 rounded">config.py</code> directly.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
