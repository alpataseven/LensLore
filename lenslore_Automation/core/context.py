"""Adımlar arasında paylaşılan nesnelere tek yerden erişim.

Gauge'nin data store'ları:
  - suite_store    : tüm koşu boyunca yaşar (API istemcisi burada)
  - scenario_store : her senaryo başında temizlenir (driver, son yanıt, token)
"""
from getgauge.python import data_store

from core.api.api_client import ApiClient

API_CLIENT = "api_client"
DRIVER = "driver"
LAST_RESPONSE = "last_response"
TOKEN = "token"


def api() -> ApiClient:
    return data_store.suite[API_CLIENT]


def driver():
    drv = data_store.scenario.get(DRIVER)
    if drv is None:
        raise RuntimeError("Appium driver yok. Senaryo 'mobile' etiketiyle işaretli mi?")
    return drv


def set_last_response(response) -> None:
    data_store.scenario[LAST_RESPONSE] = response


def last_response():
    return data_store.scenario[LAST_RESPONSE]


def set_token(token: str) -> None:
    data_store.scenario[TOKEN] = token


def token() -> str:
    tok = data_store.scenario.get(TOKEN)
    if not tok:
        raise RuntimeError("Token yok. Önce giriş adımı çalıştırılmalı.")
    return tok
