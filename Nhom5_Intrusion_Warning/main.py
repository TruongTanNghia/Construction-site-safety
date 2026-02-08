import cv2
import numpy as np
import csv, os, datetime
from yolodetect import YoloDetect

# ==============================
# ⚙️ CONFIG
# ==============================
points = []
is_closed = False
detect = False
blink_state = False
blink_counter = 0

model = YoloDetect(detect_class="person")

# Tạo thư mục lưu log + ảnh
os.makedirs("alerts", exist_ok=True)
LOG_FILE = "alert_log.csv"

# ==============================
# 🖱️ MOUSE EVENT
# ==============================
def click_event(event, x, y, flags, param):
    global is_closed, detect
    if event == cv2.EVENT_LBUTTONDOWN:
        if is_closed:
            points.clear()
            is_closed = False
            detect = False
        points.append((x, y))
    elif event == cv2.EVENT_RBUTTONDOWN:
        if len(points) >= 3:
            points.append(points[0])
            is_closed = True
            print("✅ Vùng giám sát đã đóng.")

# ==============================
# ✏️ VẼ POLYGON + HIỆU ỨNG NHẤP NHÁY
# ==============================
def draw_polygon(frame, alert=False):
    global blink_state, blink_counter

    # blink hiệu ứng
    if alert:
        blink_counter += 1
        if blink_counter % 10 == 0:
            blink_state = not blink_state
        color = (0, 0, 255) if blink_state else (255, 255, 255)
        thickness = 3
    else:
        color = (0, 255, 0)
        thickness = 2

    # vẽ điểm
    for p in points:
        cv2.circle(frame, p, 5, color, -1)

    # vẽ đường
    if len(points) > 1:
        cv2.polylines(frame, [np.array(points, np.int32)], is_closed, color, thickness)

# ==============================
# 📝 GHI LOG CSV
# ==============================
def save_alert_log(snapshot_path):
    with open(LOG_FILE, "a", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow([datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S"), snapshot_path])

# ==============================
# 🎨 UI OVERLAY CHUYÊN NGHIỆP
# ==============================
def ui_overlay(frame, status="IDLE"):
    h, w = frame.shape[:2]

    # Thanh trên
    cv2.rectangle(frame, (0, 0), (w, 50), (0, 0, 0, 50), -1)
    cv2.putText(frame, f"Intrusion Detection | Status: {status}", 
                (20, 35), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0,255,255), 2)

    # Thanh dưới
    now = datetime.datetime.now().strftime("%d/%m/%Y %H:%M:%S")
    cv2.rectangle(frame, (0, h-40), (w, h), (0, 0, 0, 50), -1)
    cv2.putText(frame, f"{now}", 
                (20, h-10), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255,255,255), 2)

    return frame

# ==============================
# 🚀 CAMERA
# ==============================
cap = cv2.VideoCapture(0)
cv2.namedWindow("Intrusion Detection", cv2.WINDOW_NORMAL)
cv2.resizeWindow("Intrusion Detection", 1280, 1020)
cv2.setMouseCallback("Intrusion Detection", click_event)

print("👆 Click-trai: thêm điểm, click-phải: đóng vùng")
print("▶️ Nhấn S để start, Q để quit")

while True:
    ret, frame = cap.read()
    if not ret:
        continue

    frame = cv2.flip(frame, 1)

    # trạng thái
    status = "DETECTING" if detect else "IDLE"

    # detect
    alert_triggered = False
    if detect and is_closed:
        result_frame = model.detect(frame.copy(), points)
        if model.alert_triggered:         # thêm biến báo động
            alert_triggered = True

            # lưu snapshot
            snap_name = f"alerts/alert_{datetime.datetime.now().strftime('%H%M%S')}.jpg"
            cv2.imwrite(snap_name, frame)
            save_alert_log(snap_name)

        frame = result_frame

    # vẽ polygon + hiệu ứng nhấp nháy
    draw_polygon(frame, alert_triggered)

    # overlay UI
    frame = ui_overlay(frame, status)

    cv2.imshow("Intrusion Detection", frame)
    key = cv2.waitKey(1)

    if key == ord('q'):
        break
    if key == ord('s') and is_closed:
        detect = True
        print("🚀 Bắt đầu phát hiện…")

cap.release()
cv2.destroyAllWindows()
