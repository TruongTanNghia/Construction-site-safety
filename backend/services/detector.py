import cv2
import numpy as np
import datetime
import torch
from pathlib import Path
from ultralytics import YOLO
from config import (
    FIRE_MODEL_PATH, PPE_MODEL_PATH, PPE_PROMAX_MODEL_PATH, ALERTS_DIR, ALERTS_PPE_DIR, ALERTS_FIRE_DIR,
    CONFIDENCE_THRESHOLD, FIRE_ALERT_CLASSES, PPE_ALERT_CLASSES
)
from services.zalo_service import zalo_service


def draw_beautiful_box(img, x1, y1, x2, y2, label, color, is_alert=False):
    """
    Draw a beautiful bounding box with:
    - Thicker borders
    - Rounded corner effect
    - Label with background
    - Semi-transparent fill for alerts
    """
    thickness = 3 if is_alert else 2
    corner_length = 20
    
    # Draw semi-transparent fill for alerts
    if is_alert:
        overlay = img.copy()
        cv2.rectangle(overlay, (x1, y1), (x2, y2), color, -1)
        cv2.addWeighted(overlay, 0.15, img, 0.85, 0, img)
    
    # Draw main rectangle
    cv2.rectangle(img, (x1, y1), (x2, y2), color, thickness)
    
    # Draw corner accents (makes it look more modern)
    # Top-left
    cv2.line(img, (x1, y1), (x1 + corner_length, y1), color, thickness + 2)
    cv2.line(img, (x1, y1), (x1, y1 + corner_length), color, thickness + 2)
    # Top-right
    cv2.line(img, (x2, y1), (x2 - corner_length, y1), color, thickness + 2)
    cv2.line(img, (x2, y1), (x2, y1 + corner_length), color, thickness + 2)
    # Bottom-left
    cv2.line(img, (x1, y2), (x1 + corner_length, y2), color, thickness + 2)
    cv2.line(img, (x1, y2), (x1, y2 - corner_length), color, thickness + 2)
    # Bottom-right
    cv2.line(img, (x2, y2), (x2 - corner_length, y2), color, thickness + 2)
    cv2.line(img, (x2, y2), (x2, y2 - corner_length), color, thickness + 2)
    
    # Draw label with background
    font = cv2.FONT_HERSHEY_SIMPLEX
    font_scale = 0.7
    font_thickness = 2
    
    # Get text size
    (text_width, text_height), baseline = cv2.getTextSize(label, font, font_scale, font_thickness)
    
    # Label background
    label_y = y1 - 10 if y1 > 35 else y2 + text_height + 10
    label_x = x1
    
    # Draw label background (rounded rectangle effect)
    padding = 5
    cv2.rectangle(img, 
                  (label_x - padding, label_y - text_height - padding),
                  (label_x + text_width + padding, label_y + padding),
                  color, -1)
    
    # Draw label text (white for visibility)
    cv2.putText(img, label, (label_x, label_y),
                font, font_scale, (255, 255, 255), font_thickness)


class DetectorService:
    """YOLOv8/v12 detection service for Fire and PPE detection with GPU support"""
    
    def __init__(self):
        self.fire_model = None
        self.ppe_model = None           # YOLOv8 PPE model
        self.ppe_promax_model = None    # YOLOv12 PPE PROMAX model
        self.fire_classes = {}
        self.ppe_classes = {}
        self.ppe_promax_classes = {}
        self.device = self._get_device()
        self._load_models()
    
    def _get_device(self) -> str:
        """Get the best available device (CUDA GPU preferred)"""
        if torch.cuda.is_available():
            device = "cuda"
            gpu_name = torch.cuda.get_device_name(0)
            print(f"🚀 GPU detected: {gpu_name}")
            print(f"   CUDA version: {torch.version.cuda}")
            print(f"   Using device: {device}")
        else:
            device = "cpu"
            print("⚠️ No GPU detected, using CPU (slower)")
        return device
    
    def _load_models(self):
        """Load YOLO models to GPU"""
        # Load Fire model
        try:
            print(f"🔥 Loading Fire model from: {FIRE_MODEL_PATH}")
            self.fire_model = YOLO(str(FIRE_MODEL_PATH))
            self.fire_model.to(self.device)
            self.fire_classes = self.fire_model.names
            print(f"   Fire classes: {self.fire_classes}")
            print(f"   ✅ Fire model loaded on {self.device.upper()}")
        except Exception as e:
            print(f"❌ Error loading Fire model: {e}")
        
        # Load PPE v8 model
        try:
            print(f"🦺 Loading PPE (v8) model from: {PPE_MODEL_PATH}")
            self.ppe_model = YOLO(str(PPE_MODEL_PATH))
            self.ppe_model.to(self.device)
            self.ppe_classes = self.ppe_model.names
            print(f"   PPE v8 classes: {self.ppe_classes}")
            print(f"   ✅ PPE v8 model loaded on {self.device.upper()}")
        except Exception as e:
            print(f"❌ Error loading PPE v8 model: {e}")
        
        # Load PPE PROMAX (v12) model
        try:
            print(f"🦺 Loading PPE PROMAX (v12) model from: {PPE_PROMAX_MODEL_PATH}")
            self.ppe_promax_model = YOLO(str(PPE_PROMAX_MODEL_PATH))
            self.ppe_promax_model.to(self.device)
            self.ppe_promax_classes = self.ppe_promax_model.names
            print(f"   PPE PROMAX classes: {self.ppe_promax_classes}")
            print(f"   ✅ PPE PROMAX (v12) model loaded on {self.device.upper()}")
        except Exception as e:
            print(f"❌ Error loading PPE PROMAX model: {e}")
    
    def get_model_info(self) -> dict:
        """Get information about loaded models"""
        gpu_info = None
        if torch.cuda.is_available():
            gpu_info = {
                "name": torch.cuda.get_device_name(0),
                "memory_allocated": f"{torch.cuda.memory_allocated(0) / 1024**2:.1f} MB",
                "memory_total": f"{torch.cuda.get_device_properties(0).total_memory / 1024**3:.1f} GB"
            }
        
        return {
            "device": self.device,
            "gpu": gpu_info,
            "fire": {
                "loaded": self.fire_model is not None,
                "classes": self.fire_classes,
                "path": str(FIRE_MODEL_PATH)
            },
            "ppe": {
                "loaded": self.ppe_model is not None,
                "classes": self.ppe_classes,
                "path": str(PPE_MODEL_PATH),
                "version": "v8"
            },
            "ppe_promax": {
                "loaded": self.ppe_promax_model is not None,
                "classes": self.ppe_promax_classes,
                "path": str(PPE_PROMAX_MODEL_PATH),
                "version": "v12"
            }
        }
    
    def detect_frame(
        self, 
        frame: np.ndarray, 
        use_fire: bool = True, 
        use_ppe: bool = True,
        ppe_model_version: str = "v8",  # "v8" or "v12"
        imgsz: int = 640
    ) -> tuple[np.ndarray, list[dict], bool]:
        """
        Run detection on a frame using GPU
        
        Args:
            frame: Input frame
            use_fire: Enable fire detection
            use_ppe: Enable PPE detection
            ppe_model_version: Which PPE model to use - "v8" or "v12" (PROMAX)
            imgsz: Inference image size (lower = faster, 320/480/640)
        
        Returns:
            - annotated_frame: Frame with bounding boxes drawn
            - detections: List of detection results
            - alert_triggered: Whether an alert should be sent
        """
        detections = []
        alert_triggered = False
        alert_type = None
        alert_message = None
        annotated_frame = frame.copy()
        
        # Fire detection with GPU
        if use_fire and self.fire_model is not None:
            fire_results = self.fire_model(
                frame, 
                conf=CONFIDENCE_THRESHOLD, 
                verbose=False,
                device=self.device,
                imgsz=imgsz,
                half=self.device == "cuda"
            )[0]
            
            for box in fire_results.boxes:
                cls_id = int(box.cls[0])
                conf = float(box.conf[0])
                cls_name = self.fire_classes.get(cls_id, f"class_{cls_id}")
                x1, y1, x2, y2 = map(int, box.xyxy[0])
                
                detection = {
                    "class": cls_name,
                    "confidence": conf,
                    "bbox": [x1, y1, x2, y2],
                    "model": "fire"
                }
                detections.append(detection)
                
                # Draw beautiful bounding box (red for fire)
                color = (0, 0, 255)
                is_fire_alert = cls_name.lower() in [c.lower() for c in FIRE_ALERT_CLASSES]
                label = f"{cls_name} {conf:.0%}"
                draw_beautiful_box(annotated_frame, x1, y1, x2, y2, label, color, is_alert=is_fire_alert)
                
                if is_fire_alert:
                    alert_triggered = True
                    alert_type = "fire"
                    alert_message = f"Phát hiện {cls_name.upper()}!"
        
        # PPE detection - choose model based on version
        if use_ppe:
            # Select the appropriate PPE model
            if ppe_model_version == "v12" and self.ppe_promax_model is not None:
                ppe_model = self.ppe_promax_model
                ppe_classes = self.ppe_promax_classes
                model_label = "ppe_v12"
            elif self.ppe_model is not None:
                ppe_model = self.ppe_model
                ppe_classes = self.ppe_classes
                model_label = "ppe_v8"
            else:
                ppe_model = None
                ppe_classes = {}
                model_label = "ppe"
            
            if ppe_model is not None:
                ppe_results = ppe_model(
                    frame, 
                    conf=CONFIDENCE_THRESHOLD, 
                    verbose=False,
                    device=self.device,
                    imgsz=imgsz,
                    half=self.device == "cuda"
                )[0]
                
                for box in ppe_results.boxes:
                    cls_id = int(box.cls[0])
                    conf = float(box.conf[0])
                    cls_name = ppe_classes.get(cls_id, f"class_{cls_id}")
                    
                    # Label mapping for display (chơi mẹo 😄)
                    display_name = cls_name
                    if cls_name.lower() in ["no-safety vest", "safety-vest", "safety vest"]:
                        display_name = "NO-Safety-Harness"
                    
                    x1, y1, x2, y2 = map(int, box.xyxy[0])
                    
                    detection = {
                        "class": display_name,
                        "confidence": conf,
                        "bbox": [x1, y1, x2, y2],
                        "model": model_label
                    }
                    detections.append(detection)
                    
                    # Color based on class (green for safe, RED for NO-Safety-Harness)
                    is_harness_violation = display_name == "NO-Safety-Harness"
                    is_violation = is_harness_violation or cls_name.lower().replace("-", "").replace("_", "").replace(" ", "") in [
                        c.lower().replace("-", "").replace("_", "").replace(" ", "") 
                        for c in PPE_ALERT_CLASSES
                    ]
                    # RED for harness, orange for other violations, green for safe
                    if is_harness_violation:
                        color = (0, 0, 255)  # RED
                    elif is_violation:
                        color = (0, 165, 255)  # Orange
                    else:
                        color = (0, 255, 0)  # Green
                    
                    label = f"{display_name} {conf:.0%}"
                    draw_beautiful_box(annotated_frame, x1, y1, x2, y2, label, color, is_alert=is_violation)
                    
                    if is_violation:
                        alert_triggered = True
                        alert_type = "ppe"
                        alert_message = f"Vi phạm an toàn: {display_name}!"
        
        # Send alert if triggered
        if alert_triggered and alert_message:
            self._trigger_alert(frame, alert_message, alert_type)
        
        # Add timestamp overlay with model info
        now = datetime.datetime.now().strftime("%d/%m/%Y %H:%M:%S")
        h, w = annotated_frame.shape[:2]
        ppe_ver = ppe_model_version.upper() if use_ppe else "OFF"
        cv2.rectangle(annotated_frame, (0, h-35), (w, h), (0, 0, 0), -1)
        cv2.putText(annotated_frame, f"{now} | {self.device.upper()} | PPE:{ppe_ver}", (10, h-10),
                   cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 255), 2)
        
        return annotated_frame, detections, alert_triggered
    
    def _trigger_alert(self, frame: np.ndarray, message: str, alert_type: str):
        """Save screenshot and send alert to Zalo"""
        if not zalo_service.can_send_alert():
            return
        
        # Save screenshot to appropriate folder
        timestamp = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
        
        if alert_type == "fire":
            alert_path = ALERTS_FIRE_DIR / f"fire_{timestamp}.jpg"
        else:
            alert_path = ALERTS_PPE_DIR / f"ppe_{timestamp}.jpg"
        
        cv2.imwrite(str(alert_path), frame)
        
        # Send to Zalo (async)
        zalo_service.send_alert_async(str(alert_path), message, alert_type)


# Singleton instance
detector_service = DetectorService()
