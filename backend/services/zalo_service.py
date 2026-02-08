import requests
import datetime
import threading
from pathlib import Path
from config import ZALO_BOT_TOKEN, ZALO_CHAT_ID, IMGBB_API_KEY, ALERT_COOLDOWN_SECONDS

class ZaloService:
    """Service for sending alerts to Zalo Bot"""
    
    def __init__(self):
        self.bot_token = ZALO_BOT_TOKEN
        self.chat_id = ZALO_CHAT_ID
        self.imgbb_key = IMGBB_API_KEY
        self.last_alert_time = None
        self._lock = threading.Lock()
    
    def upload_image_to_imgbb(self, image_path: str) -> str | None:
        """Upload image to ImgBB and return public URL"""
        try:
            with open(image_path, "rb") as f:
                response = requests.post(
                    "https://api.imgbb.com/1/upload",
                    params={"key": self.imgbb_key},
                    files={"image": f},
                    timeout=30
                )
            
            data = response.json()
            if data.get("success"):
                return data["data"]["url"]
            else:
                print(f"❌ ImgBB upload failed: {data}")
                return None
        except Exception as e:
            print(f"⚠️ Error uploading image: {e}")
            return None
    
    def can_send_alert(self) -> bool:
        """Check if enough time has passed since last alert"""
        with self._lock:
            if self.last_alert_time is None:
                return True
            elapsed = (datetime.datetime.now() - self.last_alert_time).total_seconds()
            return elapsed >= ALERT_COOLDOWN_SECONDS
    
    def send_alert(self, image_path: str, message: str, alert_type: str = "general") -> bool:
        """Send alert with image to Zalo Bot"""
        if not self.can_send_alert():
            print(f"⏳ Alert cooldown active, skipping...")
            return False
        
        try:
            # Upload image to get public URL
            photo_url = self.upload_image_to_imgbb(image_path)
            if not photo_url:
                print("❌ Cannot send alert: no image URL")
                return False
            
            # Send to Zalo Bot
            url = f"https://bot-api.zapps.me/bot{self.bot_token}/sendPhoto"
            now = datetime.datetime.now().strftime("%H:%M:%S %d/%m/%Y")
            
            # Emoji based on alert type
            emoji = "🔥" if alert_type == "fire" else "⚠️" if alert_type == "ppe" else "🚨"
            
            payload = {
                "chat_id": self.chat_id,
                "photo": photo_url,
                "caption": f"{emoji} {message}\n🕒 {now}"
            }
            
            response = requests.post(url, json=payload, timeout=30)
            
            if response.status_code == 200:
                with self._lock:
                    self.last_alert_time = datetime.datetime.now()
                print(f"✅ Alert sent to Zalo: {message}")
                return True
            else:
                print(f"⚠️ Zalo API error: {response.status_code} - {response.text}")
                return False
                
        except Exception as e:
            print(f"⚠️ Error sending Zalo alert: {e}")
            return False
    
    def send_alert_async(self, image_path: str, message: str, alert_type: str = "general"):
        """Send alert in background thread"""
        thread = threading.Thread(
            target=self.send_alert,
            args=(image_path, message, alert_type),
            daemon=True
        )
        thread.start()


# Singleton instance
zalo_service = ZaloService()
