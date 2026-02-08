# zalo_utils.py
import requests
import datetime

# 🔑 Token Bot của bạn
# BOT_TOKEN = "3538497130715568071:wnotWnMnkAuRRMcFTkAWqhEDdambZnpjtqKWWayqkURMdONzfYpyLYbiAVSuSkoP"
BOT_TOKEN = "2956692017867766964:nILmHdbYtNPUpTScWniVkucjFIDXgwbeJvipkAZIVYyqyCwFqxbdxFFgMtrkrBTT"

# ⚙️ Chat ID thật (bạn lấy bằng get_chat_id.py)
CHAT_ID = "08572331f6641f3a4675"

# 🔑 API key lấy tại https://api.imgbb.com/
IMGBB_KEY = "3637d51e3ab8c8400be8e33599ccc0c4"   # <-- nhớ thay

def upload_img(image_path):
    """Upload ảnh lên imgbb để lấy URL public"""
    try:
        with open(image_path, "rb") as f:
            res = requests.post(
                "https://api.imgbb.com/1/upload",
                params={"key": IMGBB_KEY},
                files={"image": f}
            )
        data = res.json()
        if data.get("success"):
            return data["data"]["url"]
        else:
            print("❌ Upload imgbb thất bại:", data)
            return None
    except Exception as e:
        print("⚠️ Lỗi upload ảnh:", e)
        return None


def send_zalo(photo_path="alert.png", message="🚨 Phát hiện xâm nhập!"):
    try:
        # 1️⃣ Upload ảnh để có link public
        photo_url = upload_img(photo_path)
        if not photo_url:
            print("❌ Không có URL ảnh để gửi.")
            return

        # 2️⃣ Gửi qua Zapps Bot API
        url = f"https://bot-api.zapps.me/bot{BOT_TOKEN}/sendPhoto"
        now = datetime.datetime.now().strftime("%H:%M:%S %d/%m/%Y")

        payload = {
            "chat_id": CHAT_ID,
            "photo": photo_url,     # ✅ URL ảnh công khai
            "caption": f"{message}\n🕒 {now}"
        }

        res = requests.post(url, json=payload)
        print("📩 Trạng thái API:", res.status_code, res.text)

        if res.status_code == 200:
            print("✅ Đã gửi ảnh cảnh báo qua ZaloBot!")
        else:
            print("⚠️ Gửi thất bại:", res.text)

    except Exception as e:
        print("⚠️ Lỗi gửi ZaloBot:", e)
