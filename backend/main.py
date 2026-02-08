import cv2
import json
import asyncio
import base64
import time
from pathlib import Path
from typing import Optional
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, UploadFile, File, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, StreamingResponse
from fastapi.staticfiles import StaticFiles
import aiofiles
from concurrent.futures import ThreadPoolExecutor
import threading

from config import UPLOAD_DIR, ALERTS_DIR, ALERTS_PPE_DIR, ALERTS_FIRE_DIR
from services import detector_service, stream_manager

app = FastAPI(
    title="Construction Safety Monitoring API",
    description="Real-time safety monitoring with Fire and PPE detection",
    version="1.0.0"
)

# Thread pool for CPU-bound tasks (encoding)
executor = ThreadPoolExecutor(max_workers=4)

# CORS middleware for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static files for alerts (separate folders)
app.mount("/alerts/ppe", StaticFiles(directory=str(ALERTS_PPE_DIR)), name="alerts_ppe")
app.mount("/alerts/fire", StaticFiles(directory=str(ALERTS_FIRE_DIR)), name="alerts_fire")
app.mount("/alerts", StaticFiles(directory=str(ALERTS_DIR)), name="alerts")


# ============================================
# REST API Endpoints
# ============================================

@app.get("/")
async def root():
    return {"message": "Construction Safety Monitoring API", "status": "running"}


@app.get("/api/models")
async def get_models_info():
    """Get information about loaded detection models"""
    return detector_service.get_model_info()


@app.get("/api/stream/info")
async def get_stream_info():
    """Get current stream status"""
    return stream_manager.get_info()


@app.post("/api/stream/start")
async def start_stream(source: str = Query(..., description="RTSP URL or video file path")):
    """Start a video stream from RTSP URL or file"""
    success = stream_manager.start_stream(source)
    if success:
        return {"status": "started", "source": source}
    else:
        raise HTTPException(status_code=400, detail="Failed to start stream")


@app.post("/api/stream/stop")
async def stop_stream():
    """Stop current video stream"""
    stream_manager.stop_stream()
    return {"status": "stopped"}


@app.post("/api/upload")
async def upload_video(file: UploadFile = File(...)):
    """Upload a video file for processing"""
    allowed_extensions = {".mp4", ".avi", ".mov", ".mkv", ".webm"}
    file_ext = Path(file.filename).suffix.lower()
    
    if file_ext not in allowed_extensions:
        raise HTTPException(
            status_code=400, 
            detail=f"Invalid file type. Allowed: {allowed_extensions}"
        )
    
    file_path = UPLOAD_DIR / file.filename
    async with aiofiles.open(file_path, "wb") as f:
        content = await file.read()
        await f.write(content)
    
    return {
        "status": "uploaded",
        "filename": file.filename,
        "path": str(file_path),
        "size": len(content)
    }


@app.get("/api/uploads")
async def list_uploads():
    """List uploaded video files"""
    files = []
    for f in UPLOAD_DIR.glob("*"):
        if f.is_file() and f.suffix.lower() in {".mp4", ".avi", ".mov", ".mkv", ".webm"}:
            files.append({"name": f.name, "path": str(f), "size": f.stat().st_size})
    return {"files": files}


@app.get("/api/alerts")
async def list_alerts():
    """List alert images from both PPE and Fire folders"""
    alerts = []
    
    # Get PPE alerts
    for f in sorted(ALERTS_PPE_DIR.glob("*.jpg"), reverse=True):
        alerts.append({
            "name": f.name,
            "url": f"/alerts/ppe/{f.name}",
            "timestamp": f.stat().st_mtime,
            "type": "ppe"
        })
    
    # Get Fire alerts
    for f in sorted(ALERTS_FIRE_DIR.glob("*.jpg"), reverse=True):
        alerts.append({
            "name": f.name,
            "url": f"/alerts/fire/{f.name}",
            "timestamp": f.stat().st_mtime,
            "type": "fire"
        })
    
    # Sort by timestamp (newest first)
    alerts.sort(key=lambda x: x["timestamp"], reverse=True)
    return {"alerts": alerts[:100]}


@app.get("/api/alerts/ppe")
async def list_ppe_alerts():
    """List PPE violation alerts only"""
    alerts = []
    for f in sorted(ALERTS_PPE_DIR.glob("*.jpg"), reverse=True):
        alerts.append({
            "name": f.name,
            "url": f"/alerts/ppe/{f.name}",
            "timestamp": f.stat().st_mtime,
            "type": "ppe"
        })
    return {"alerts": alerts[:50]}


@app.get("/api/alerts/fire")
async def list_fire_alerts():
    """List Fire alerts only"""
    alerts = []
    for f in sorted(ALERTS_FIRE_DIR.glob("*.jpg"), reverse=True):
        alerts.append({
            "name": f.name,
            "url": f"/alerts/fire/{f.name}",
            "timestamp": f.stat().st_mtime,
            "type": "fire"
        })
    return {"alerts": alerts[:50]}


@app.delete("/api/alerts/{alert_type}/{filename}")
async def delete_alert(alert_type: str, filename: str):
    """Delete an alert image"""
    if alert_type == "ppe":
        file_path = ALERTS_PPE_DIR / filename
    elif alert_type == "fire":
        file_path = ALERTS_FIRE_DIR / filename
    else:
        raise HTTPException(status_code=400, detail="Invalid alert type")
    
    if file_path.exists():
        file_path.unlink()
        return {"status": "deleted", "filename": filename, "type": alert_type}
    raise HTTPException(status_code=404, detail="Alert not found")


# ============================================
# MJPEG Stream - Optimized
# ============================================

def generate_mjpeg_stream(use_fire: bool = True, use_ppe: bool = True, imgsz: int = 640, ppe_version: str = "v8"):
    """Generate MJPEG video stream with GPU-accelerated detection"""
    for frame in stream_manager.get_frames():
        annotated_frame, _, _ = detector_service.detect_frame(
            frame, use_fire=use_fire, use_ppe=use_ppe, imgsz=imgsz, ppe_model_version=ppe_version
        )
        _, buffer = cv2.imencode(".jpg", annotated_frame, [cv2.IMWRITE_JPEG_QUALITY, 60])
        yield b"--frame\r\nContent-Type: image/jpeg\r\n\r\n" + buffer.tobytes() + b"\r\n"


@app.get("/api/stream/video")
async def video_stream(
    use_fire: bool = Query(True),
    use_ppe: bool = Query(True),
    imgsz: int = Query(640, description="Inference size: 320=fast, 480=balanced, 640=accurate"),
    ppe_version: str = Query("v8", description="PPE model version: v8 or v12")
):
    """Get MJPEG video stream"""
    if not stream_manager.is_running:
        raise HTTPException(status_code=400, detail="No active stream")
    return StreamingResponse(
        generate_mjpeg_stream(use_fire, use_ppe, imgsz, ppe_version),
        media_type="multipart/x-mixed-replace; boundary=frame"
    )


# ============================================
# Process Video - ULTRA OPTIMIZED
# ============================================

def encode_frame_fast(frame, quality=50):
    """Fast JPEG encoding with lower quality"""
    # Resize to smaller resolution for sending (keep aspect ratio)
    h, w = frame.shape[:2]
    if w > 1280:
        scale = 1280 / w
        new_w, new_h = 1280, int(h * scale)
        frame = cv2.resize(frame, (new_w, new_h), interpolation=cv2.INTER_LINEAR)
    
    _, buffer = cv2.imencode(".jpg", frame, [cv2.IMWRITE_JPEG_QUALITY, quality])
    return base64.b64encode(buffer).decode("utf-8")


@app.websocket("/ws/process-video")
async def websocket_process_video(websocket: WebSocket):
    """WebSocket for processing uploaded videos - SMOOTH PLAYBACK"""
    await websocket.accept()
    print("🎬 WebSocket connected for video processing")
    
    cap = None
    try:
        # Get config from client
        data = await websocket.receive_json()
        video_path = data.get("video_path", "")
        use_fire = data.get("use_fire", True)
        use_ppe = data.get("use_ppe", True)
        ppe_version = data.get("ppe_version", "v8")  # v8 or v12
        
        if not video_path or not Path(video_path).exists():
            await websocket.send_json({"error": "Video file not found"})
            return
        
        cap = cv2.VideoCapture(video_path)
        fps = cap.get(cv2.CAP_PROP_FPS) or 30
        total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        
        # ============================================
        # OPTIMIZATION: Pre-buffer frames + batch process
        # ============================================
        
        # Calculate skip factor: aim for ~20fps output for smooth playback
        target_output_fps = 20
        skip = max(1, int(fps / target_output_fps))
        
        # Use 640 inference size for accurate detection
        imgsz = 640
        
        print(f"📹 Video: {total_frames} frames @ {fps:.1f}fps")
        print(f"   Output: ~{target_output_fps}fps (skip every {skip} frames)")
        print(f"   Inference size: {imgsz}px")
        
        frame_count = 0
        start_time = time.time()
        processed = 0
        
        while cap.isOpened():
            ret, frame = cap.read()
            if not ret:
                break
            
            frame_count += 1
            
            # Skip frames for smooth playback
            if frame_count % skip != 0:
                continue
            
            # Detect with minimal inference size
            annotated_frame, detections, alert = detector_service.detect_frame(
                frame, 
                use_fire=use_fire, 
                use_ppe=use_ppe, 
                ppe_model_version=ppe_version,
                imgsz=imgsz
            )
            
            # Calculate FPS
            processed += 1
            elapsed = time.time() - start_time
            current_fps = processed / elapsed if elapsed > 0 else 0
            
            # Add FPS to frame
            cv2.putText(annotated_frame, f"FPS: {current_fps:.1f}", (10, 30),
                       cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 255, 0), 2)
            
            # Fast encode (resize + low quality)
            frame_b64 = encode_frame_fast(annotated_frame, quality=50)
            
            # Send to client
            try:
                await websocket.send_json({
                    "frame": frame_b64,
                    "detections": detections,
                    "alert": alert,
                    "progress": (frame_count / total_frames) * 100,
                    "fps": round(current_fps, 1)
                })
            except Exception:
                break
            
            # Tiny delay to prevent buffer overflow
            await asyncio.sleep(0.001)
        
        # Send completion
        try:
            await websocket.send_json({"status": "completed"})
        except Exception:
            pass
        
    except WebSocketDisconnect:
        print("🔌 Client disconnected")
    except Exception as e:
        print(f"⚠️ Error: {e}")
        try:
            await websocket.send_json({"error": str(e)})
        except Exception:
            pass
    finally:
        if cap:
            cap.release()


# ============================================
# WebSocket for live stream
# ============================================

@app.websocket("/ws/stream")
async def websocket_stream(websocket: WebSocket, use_fire: bool = True, use_ppe: bool = True):
    """WebSocket for real-time stream"""
    await websocket.accept()
    print("🔌 Live stream WebSocket connected")
    
    try:
        while stream_manager.is_running:
            frame = stream_manager.get_frame()
            if frame is None:
                await asyncio.sleep(0.01)
                continue
            
            annotated_frame, detections, alert = detector_service.detect_frame(
                frame, use_fire=use_fire, use_ppe=use_ppe, imgsz=640
            )
            
            frame_b64 = encode_frame_fast(annotated_frame, quality=55)
            
            try:
                await websocket.send_json({
                    "frame": frame_b64,
                    "detections": detections,
                    "alert": alert
                })
            except Exception:
                break
            
            await asyncio.sleep(1.0 / 20)
            
    except WebSocketDisconnect:
        print("🔌 Client disconnected")
    except Exception as e:
        print(f"⚠️ Error: {e}")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)
