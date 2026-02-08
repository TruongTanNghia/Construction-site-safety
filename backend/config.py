import os
from pathlib import Path

# Base paths
BASE_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = BASE_DIR.parent
MODELS_DIR = PROJECT_ROOT / "Models"

# Model paths
FIRE_MODEL_PATH = MODELS_DIR / "Fire" / "infernoguard_best.pt"
PPE_MODEL_PATH = MODELS_DIR / "PPE" / "best.pt"
PPE_PROMAX_MODEL_PATH = MODELS_DIR / "PPE_PROMAX" / "best.pt"  # YOLOv12 model

# Upload settings
UPLOAD_DIR = BASE_DIR / "uploads"
ALERTS_DIR = BASE_DIR / "alerts"
ALERTS_PPE_DIR = ALERTS_DIR / "ppe"
ALERTS_FIRE_DIR = ALERTS_DIR / "fire"

# Create directories
UPLOAD_DIR.mkdir(exist_ok=True)
ALERTS_DIR.mkdir(exist_ok=True)
ALERTS_PPE_DIR.mkdir(exist_ok=True)
ALERTS_FIRE_DIR.mkdir(exist_ok=True)

# Zalo Bot Configuration
ZALO_BOT_TOKEN = os.getenv(
    "ZALO_BOT_TOKEN",
    "3538497130715568071:dmfLXnDlIJAMXzrMjQXmRhFEXoCQmPyuHNloEcVLzekkFuADefjwHBaGZmOPWkwS"
)
ZALO_CHAT_ID = os.getenv("ZALO_CHAT_ID", "a32f49a30cfee5a0bcef")

# ImgBB API Key (for image hosting)
IMGBB_API_KEY = os.getenv("IMGBB_API_KEY", "3637d51e3ab8c8400be8e33599ccc0c4")

# Detection settings
CONFIDENCE_THRESHOLD = 0.5
ALERT_COOLDOWN_SECONDS = 15  # Minimum time between alerts

# Dangerous classes that trigger alerts
FIRE_ALERT_CLASSES = ["fire", "smoke", "flame"]
PPE_ALERT_CLASSES = ["NO-Hardhat", "NO-Safety Vest", "no-hardhat", "no-safety vest", "No-Hardhat", "No-Safety Vest"]
