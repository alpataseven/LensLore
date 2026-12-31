"""Adımlar arasında paylaşılan nesnelere tek yerden erişim.

Gauge'nin data store'ları:
  - suite_store    : tüm koşu boyunca yaşar (API istemcisi burada)
  - scenario_store : her senaryo başında temizlenir (driver, son yanıt, token)
"""
from typing import TypeVar

from getgauge.python import data_store

from core.api.api_client import ApiClient

API_CLIENT = "api_client"
DRIVER = "driver"
LAST_RESPONSE = "last_response"
TOKEN = "token"

P = TypeVar("P")


def api() -> ApiClient:
    return data_store.suite[API_CLIENT]


def driver():
    drv = data_store.scenario.get(DRIVER)
    if drv is None:
        raise RuntimeError("Appium driver yok. Senaryo 'mobile' etiketiyle işaretli mi?")
    return drv


def page(page_class: type[P]) -> P:
    """Aktif senaryonun driver'ıyla bir sayfa nesnesi döner.

    Kullanım:  page(LoginPage).tap_button("Giriş Yap")

    Nesne senaryo boyunca saklanır ve aynı senaryoda tekrar kullanılır.
    Driver her senaryoda yeniden açıldığı için global bir değişkende
    tutulmaz; senaryo bitince data_store ile birlikte temizlenir.
    """
    key = f"page:{page_class.__name__}"
    instance = data_store.scenario.get(key)
    if instance is None:
        instance = page_class(driver())
        data_store.scenario[key] = instance
    return instance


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
