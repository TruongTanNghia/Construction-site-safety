# Construction Safety Monitoring System - Backend

FastAPI backend for real-time safety monitoring with YOLOv8 detection.

## Setup

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

## API Endpoints

- `POST /api/upload` - Upload video for detection
- `GET /api/stream/start` - Start RTSP stream
- `WS /ws/stream` - WebSocket for real-time video
- `GET /api/alerts` - Get alert history
