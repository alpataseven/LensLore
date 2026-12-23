"""Gauge yaşam döngüsü kancaları.

- API istemcisi koşu başında bir kez açılır, sonda kapanır.
- Appium driver'ı sadece "mobile" etiketli senaryolarda açılır/kapanır,
  böylece API testleri emülatör olmadan da çalışır.
"""
import os

from getgauge.python import (
    after_scenario,
    after_suite,
    before_scenario,
    before_suite,
    custom_screenshot_writer,
    data_store,
)
from getgauge.registry import _take_screenshot, _unique_screenshot_file

from core import context
from core.api.api_client import ApiClient
from core.logger import get_logger
from core.mobile.driver_factory import create_driver

log = get_logger("hooks")


@before_suite
def start_api_client():
    data_store.suite[context.API_CLIENT] = ApiClient().start()


@after_suite
def stop_api_client():
    client = data_store.suite.get(context.API_CLIENT)
    if client:
        client.stop()


@before_scenario("<mobile>")
def start_driver(execution_context):
    log.info("Senaryo başlıyor: %s", execution_context.scenario.name)
    data_store.scenario[context.DRIVER] = create_driver()


@after_scenario("<mobile>")
def quit_driver(execution_context):
    driver = data_store.scenario.get(context.DRIVER)
    if driver:
        try:
            driver.quit()
        except Exception as err:  # oturum zaten düşmüş olabilir
            log.warning("Driver kapatılamadı: %s", err)
        data_store.scenario[context.DRIVER] = None


@custom_screenshot_writer
def take_screenshot():
    """Hata anında: mobil senaryoda cihaz ekranı, diğerlerinde masaüstü görüntüsü."""
    driver = data_store.scenario.get(context.DRIVER)
    if driver:
        path = _unique_screenshot_file()
        os.makedirs(os.path.dirname(path), exist_ok=True)
        driver.get_screenshot_as_file(path)
        return os.path.basename(path)
    return _take_screenshot()
