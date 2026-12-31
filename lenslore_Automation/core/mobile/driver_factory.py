"""Appium driver'ını platforma göre oluşturur.

Sabit capability'ler core/mobile/capabilities/<platform>.json içindedir;
cihaz adı, uygulama yolu gibi değişkenler Config'ten eklenir.
"""
import json
from pathlib import Path

from appium import webdriver
from appium.options.android import UiAutomator2Options
from appium.options.ios import XCUITestOptions

from core.config import Config
from core.logger import get_logger

log = get_logger("driver")


def _load_caps(platform: str) -> dict:
    path = Path(Config.CAPABILITIES_DIR) / f"{platform}.json"
    return json.loads(path.read_text(encoding="utf-8"))


def _android_options() -> UiAutomator2Options:
    caps = _load_caps("android")
    caps["appium:deviceName"] = Config.ANDROID_DEVICE_NAME
    if Config.ANDROID_UDID:
        # deviceName Android'de cihazı seçmez; birden fazla cihaz/bağlantı varsa seçimi udid yapar
        caps["appium:udid"] = Config.ANDROID_UDID

    if Config.APP_PATH:
        app_path = Path(Config.APP_PATH)
        if not app_path.is_absolute():
            app_path = Config.ROOT_DIR / app_path
        caps["appium:app"] = str(app_path)
    else:
        caps["appium:appPackage"] = Config.APP_PACKAGE
        caps["appium:appActivity"] = Config.APP_ACTIVITY

    return UiAutomator2Options().load_capabilities(caps)


def _ios_options() -> XCUITestOptions:
    # iOS testi için macOS + Xcode gerekir; Windows'ta çalışmaz.
    caps = _load_caps("ios")
    if Config.APP_PATH:
        caps["appium:app"] = Config.APP_PATH
    return XCUITestOptions().load_capabilities(caps)


def create_driver():
    if Config.PLATFORM == "android":
        options = _android_options()
    elif Config.PLATFORM == "ios":
        options = _ios_options()
    else:
        raise ValueError(f"Desteklenmeyen platform: {Config.PLATFORM}")

    log.info("Appium oturumu açılıyor: %s (%s)", Config.APPIUM_SERVER_URL, Config.PLATFORM)
    driver = webdriver.Remote(Config.APPIUM_SERVER_URL, options=options)
    driver.implicitly_wait(0)  # beklemeler BasePage'de açıkça yapılır
    return driver
