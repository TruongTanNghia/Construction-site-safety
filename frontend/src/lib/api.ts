const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
const WS_BASE_URL = process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:8000";

export interface ModelInfo {
    fire: {
        loaded: boolean;
        classes: Record<number, string>;
        path: string;
    };
    ppe: {
        loaded: boolean;
        classes: Record<number, string>;
        path: string;
        version: string;
    };
    ppe_promax: {
        loaded: boolean;
        classes: Record<number, string>;
        path: string;
        version: string;
    };
}

export interface StreamInfo {
    is_running: boolean;
    source: string | null;
    fps: number;
    width: number;
    height: number;
    queue_size: number;
}

export interface Alert {
    name: string;
    url: string;
    timestamp: number;
    type: "ppe" | "fire";
}

export interface UploadedFile {
    name: string;
    path: string;
    size: number;
}

// REST API
export const api = {
    // Get model info
    getModels: async (): Promise<ModelInfo> => {
        const res = await fetch(`${API_BASE_URL}/api/models`);
        return res.json();
    },

    // Get stream info
    getStreamInfo: async (): Promise<StreamInfo> => {
        const res = await fetch(`${API_BASE_URL}/api/stream/info`);
        return res.json();
    },

    // Start RTSP stream
    startStream: async (source: string): Promise<{ status: string; source: string }> => {
        const res = await fetch(`${API_BASE_URL}/api/stream/start?source=${encodeURIComponent(source)}`, {
            method: "POST",
        });
        if (!res.ok) throw new Error("Failed to start stream");
        return res.json();
    },

    // Stop stream
    stopStream: async (): Promise<{ status: string }> => {
        const res = await fetch(`${API_BASE_URL}/api/stream/stop`, { method: "POST" });
        return res.json();
    },

    // Upload video
    uploadVideo: async (file: File): Promise<{ status: string; filename: string; path: string }> => {
        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch(`${API_BASE_URL}/api/upload`, {
            method: "POST",
            body: formData,
        });

        if (!res.ok) throw new Error("Failed to upload video");
        return res.json();
    },

    // List uploads
    getUploads: async (): Promise<{ files: UploadedFile[] }> => {
        const res = await fetch(`${API_BASE_URL}/api/uploads`);
        return res.json();
    },

    // List alerts
    getAlerts: async (): Promise<{ alerts: Alert[] }> => {
        const res = await fetch(`${API_BASE_URL}/api/alerts`);
        return res.json();
    },

    // Delete alert (with type for new folder structure)
    deleteAlert: async (alertType: "ppe" | "fire", filename: string): Promise<void> => {
        await fetch(`${API_BASE_URL}/api/alerts/${alertType}/${filename}`, { method: "DELETE" });
    },

    // Get PPE alerts only
    getPpeAlerts: async (): Promise<{ alerts: Alert[] }> => {
        const res = await fetch(`${API_BASE_URL}/api/alerts/ppe`);
        return res.json();
    },

    // Get Fire alerts only
    getFireAlerts: async (): Promise<{ alerts: Alert[] }> => {
        const res = await fetch(`${API_BASE_URL}/api/alerts/fire`);
        return res.json();
    },

    // Get MJPEG stream URL
    getStreamUrl: (useFire: boolean = true, usePpe: boolean = true, ppeVersion: string = "v8"): string => {
        return `${API_BASE_URL}/api/stream/video?use_fire=${useFire}&use_ppe=${usePpe}&ppe_version=${ppeVersion}`;
    },
};

// WebSocket URLs
export const ws = {
    // Get WebSocket URL for live stream
    getStreamWsUrl: (useFire: boolean = true, usePpe: boolean = true): string => {
        return `${WS_BASE_URL}/ws/stream?use_fire=${useFire}&use_ppe=${usePpe}`;
    },

    // Get WebSocket URL for processing uploaded video
    getProcessVideoWsUrl: (): string => {
        return `${WS_BASE_URL}/ws/process-video`;
    },
};

export { API_BASE_URL, WS_BASE_URL };
