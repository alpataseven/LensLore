"""Tüm ayarların tek okunduğu yer.

Öncelik sırası:
  1. Gauge ortam dosyaları (env/<ortam>/*.properties) -> ortam değişkeni olarak gelir
  2. lenslore_Automation/.env dosyası (gizli bilgiler: kullanıcı adı, şifre vb.)
  3. Buradaki varsayılanlar
"""
import os
from pathlib import Path

from dotenv import load_dotenv

ROOT_DIR = Path(__file__).resolve().parent.parent

# override=False: Gauge'nin verdiği değerler .env'deki değerlerden önceliklidir
load_dotenv(ROOT_DIR / ".env", override=False)


def _get(key: str, default: str = "") -> str:
    return os.getenv(key, default).strip()


class Config:
    # API
    API_BASE_URL = _get("API_BASE_URL", "http://localhost:5000/api/v1").rstrip("/")
    API_TIMEOUT_MS = int(_get("API_TIMEOUT_MS", "15000"))

    # Mobil
    APPIUM_SERVER_URL = _get("APPIUM_SERVER_URL", "http://127.0.0.1:4723")
    PLATFORM = _get("PLATFORM", "android").lower()
    ANDROID_DEVICE_NAME = _get("ANDROID_DEVICE_NAME", "Android")
    # "adb devices" çıktısındaki ad (ör. 192.168.1.35:5555). Doluysa test kesin bu cihazda koşar.
    ANDROID_UDID = _get("ANDROID_UDID")
    APP_PATH = _get("APP_PATH")
    APP_PACKAGE = _get("APP_PACKAGE", "com.lenslore.app")
    APP_ACTIVITY = _get("APP_ACTIVITY", ".MainActivity")

    # Test kullanıcısı
    TEST_USERNAME = _get("TEST_USERNAME")
    TEST_PASSWORD = _get("TEST_PASSWORD")

    # Klasörler
    TEST_DATA_DIR = ROOT_DIR / "test_data"
    CAPABILITIES_DIR = ROOT_DIR / "core" / "mobile" / "capabilities"
    LOGS_DIR = ROOT_DIR / "logs"
