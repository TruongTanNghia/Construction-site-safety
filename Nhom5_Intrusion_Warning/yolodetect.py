from shapely.geometry import Point, Polygon
from ultralytics import YOLO
import cv2
import numpy as np
import datetime
import threading
from zalo_utils import send_zalo

def isInside(points, centroid):
    polygon = Polygon(points)
    return polygon.contains(Point(centroid))

class YoloDetect:
    def __init__(self, detect_class="person"):
        self.model = YOLO("yolov11n.pt")
        self.detect_class = detect_class
        self.classes = self.model.names
        self.conf_threshold = 0.5
        self.last_alert = None
        self.alert_each = 15

        # 🔥 trạng thái báo động
        self.alert_triggered = False

    def draw_prediction(self, img, cls_name, conf, box, points):
        x1, y1, x2, y2 = map(int, box)
        cv2.rectangle(img, (x1, y1), (x2, y2), (0,255,0), 2)
        cv2.putText(img, f"{cls_name} {conf:.2f}", (x1, y1-10),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0,255,0), 2)

        centroid = ((x1+x2)//2, (y1+y2)//2)
        cv2.circle(img, centroid, 5, (255,0,0), -1)

        if isInside(points, centroid):
            img = self.alert(img)
            self.alert_triggered = True     # 🔥 thông báo main.py biết

        return img

    def alert(self, img):
        cv2.putText(img, "🚨 ALARM !!!", (20,60),
                    cv2.FONT_HERSHEY_SIMPLEX, 1.2, (0,0,255), 3)

        now = datetime.datetime.utcnow()
        if (self.last_alert is None) or ((now - self.last_alert).total_seconds() > self.alert_each):
            self.last_alert = now
            snapshot_path = f"alert_{now.strftime('%H%M%S')}.jpg"
            cv2.imwrite(snapshot_path, img)

            threading.Thread(
                target=send_zalo,
                args=(snapshot_path, "🚨 Phát hiện xâm nhập!"),
                daemon=True
            ).start()

        return img

    def detect(self, frame, points):
        # reset trạng thái cảnh báo mỗi frame 🔥
        self.alert_triggered = False

        results = self.model(frame, conf=self.conf_threshold, verbose=False)[0]
        for box in results.boxes:
            cls_id = int(box.cls[0])
            conf = float(box.conf[0])
            cls_name = self.classes[cls_id]

            if cls_name == self.detect_class:
                frame = self.draw_prediction(frame, cls_name, conf, box.xyxy[0], points)

        return frame
