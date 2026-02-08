"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, ModelInfo, Alert } from "@/lib/api";

export default function HomePage() {
  const [models, setModels] = useState<ModelInfo | null>(null);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [modelsData, alertsData] = await Promise.all([
          api.getModels(),
          api.getAlerts()
        ]);
        setModels(modelsData);
        setAlerts(alertsData.alerts);
      } catch (err) {
        console.error("Failed to fetch data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const fireAlerts = alerts.filter(a => a.type === "fire").length;
  const ppeAlerts = alerts.filter(a => a.type === "ppe").length;
  const todayAlerts = alerts.filter(a => {
    const alertDate = new Date(a.timestamp * 1000);
    const today = new Date();
    return alertDate.toDateString() === today.toDateString();
  }).length;

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold mb-2">
            <span className="gradient-text">SafetyGuard</span>
            <span className="text-gray-400 font-normal"> Dashboard</span>
          </h1>
          <p className="text-gray-500">AI-powered real-time construction site safety monitoring</p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/monitor"
            className="btn btn-primary flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Start Monitoring
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Alerts Today */}
        <div className="stat-card stat-card-warning">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-gray-400 mb-1">Today&apos;s Alerts</p>
              <p className="text-4xl font-bold">{loading ? "—" : todayAlerts}</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-yellow-500/20 flex items-center justify-center">
              <svg className="w-6 h-6 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-3">Updated just now</p>
        </div>

        {/* Fire Alerts */}
        <div className="stat-card stat-card-danger">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-gray-400 mb-1">Fire Alerts</p>
              <p className="text-4xl font-bold text-red-400">{loading ? "—" : fireAlerts}</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-red-500/20 flex items-center justify-center">
              <span className="text-2xl">🔥</span>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-3">Total fire incidents detected</p>
        </div>

        {/* PPE Violations */}
        <div className="stat-card" style={{ borderTop: "3px solid #f97316" }}>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-gray-400 mb-1">PPE Violations</p>
              <p className="text-4xl font-bold text-orange-400">{loading ? "—" : ppeAlerts}</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-orange-500/20 flex items-center justify-center">
              <span className="text-2xl">🦺</span>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-3">Safety equipment violations</p>
        </div>

        {/* System Status */}
        <div className="stat-card stat-card-success">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-gray-400 mb-1">System Status</p>
              <p className="text-2xl font-bold text-green-400">
                {loading ? "Loading..." : (models?.fire.loaded && models?.ppe.loaded ? "Operational" : "Partial")}
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center">
              <svg className="w-6 h-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-3">
            {models?.fire.loaded ? "✓" : "✗"} Fire &nbsp;|&nbsp; {models?.ppe.loaded ? "✓" : "✗"} PPE
          </p>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <div className="lg:col-span-2 space-y-5">
          <h2 className="text-xl font-bold">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Link href="/monitor" className="card-interactive group">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/25 group-hover:shadow-blue-500/40 transition-shadow">
                  <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg group-hover:text-blue-400 transition-colors">Live Monitor</h3>
                  <p className="text-sm text-gray-500">Upload video or connect RTSP stream</p>
                </div>
                <svg className="w-5 h-5 text-gray-600 group-hover:text-blue-400 group-hover:translate-x-1 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </Link>

            <Link href="/alerts" className="card-interactive group">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-red-500 to-orange-600 flex items-center justify-center shadow-lg shadow-red-500/25 group-hover:shadow-red-500/40 transition-shadow">
                  <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                  </svg>
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg group-hover:text-red-400 transition-colors">Alert History</h3>
                  <p className="text-sm text-gray-500">View captured violations & incidents</p>
                </div>
                <svg className="w-5 h-5 text-gray-600 group-hover:text-red-400 group-hover:translate-x-1 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </Link>

            <Link href="/settings" className="card-interactive group">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/25 group-hover:shadow-cyan-500/40 transition-shadow">
                  <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg group-hover:text-cyan-400 transition-colors">Zalo Bot Settings</h3>
                  <p className="text-sm text-gray-500">Configure alert notifications</p>
                </div>
                <svg className="w-5 h-5 text-gray-600 group-hover:text-cyan-400 group-hover:translate-x-1 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </Link>

            <div className="card opacity-60">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-gray-600 to-gray-700 flex items-center justify-center">
                  <svg className="w-7 h-7 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg text-gray-400">Analytics</h3>
                  <p className="text-sm text-gray-600">Coming soon</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* AI Models Panel */}
        <div className="space-y-5">
          <h2 className="text-xl font-bold">AI Models</h2>
          <div className="card space-y-4">
            {/* Fire Model */}
            <div className="p-4 rounded-xl bg-gradient-to-r from-red-500/10 to-transparent border border-red-500/20">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">🔥</span>
                  <div>
                    <h4 className="font-semibold">Fire Detection</h4>
                    <p className="text-xs text-gray-500">InfernoGuard Model</p>
                  </div>
                </div>
                <span className={`badge ${models?.fire.loaded ? "badge-safe" : "bg-gray-700 text-gray-400"}`}>
                  {models?.fire.loaded ? "ACTIVE" : "OFFLINE"}
                </span>
              </div>
              {models?.fire.classes && Object.keys(models.fire.classes).length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {Object.values(models.fire.classes).slice(0, 5).map((cls, i) => (
                    <span key={i} className="px-2 py-0.5 text-[10px] rounded bg-red-500/20 text-red-400">{cls}</span>
                  ))}
                </div>
              )}
            </div>

            {/* PPE Model */}
            <div className="p-4 rounded-xl bg-gradient-to-r from-orange-500/10 to-transparent border border-orange-500/20">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">🦺</span>
                  <div>
                    <h4 className="font-semibold">PPE Detection</h4>
                    <p className="text-xs text-gray-500">Safety Equipment Model</p>
                  </div>
                </div>
                <span className={`badge ${models?.ppe.loaded ? "badge-safe" : "bg-gray-700 text-gray-400"}`}>
                  {models?.ppe.loaded ? "ACTIVE" : "OFFLINE"}
                </span>
              </div>
              {models?.ppe.classes && Object.keys(models.ppe.classes).length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {Object.values(models.ppe.classes).slice(0, 6).map((cls, i) => (
                    <span key={i} className="px-2 py-0.5 text-[10px] rounded bg-orange-500/20 text-orange-400">{cls}</span>
                  ))}
                </div>
              )}
            </div>

            {/* Zalo Bot */}
            <div className="p-4 rounded-xl bg-gradient-to-r from-blue-500/10 to-transparent border border-blue-500/20">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">📱</span>
                  <div>
                    <h4 className="font-semibold">Zalo Bot</h4>
                    <p className="text-xs text-gray-500">Real-time Notifications</p>
                  </div>
                </div>
                <span className="badge badge-safe">CONNECTED</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
