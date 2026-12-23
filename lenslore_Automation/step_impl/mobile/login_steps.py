"""Mobil giriş ekranı adımları (Appium)."""
from getgauge.python import step

from core import context
from core.config import Config
from pages.login_page import LoginPage
from pages.tabs_page import TabsPage


@step("Giriş ekranı açık olmalı")
def login_screen_should_be_open():
    assert LoginPage(context.driver()).is_open(), "Giriş ekranı açılmadı"


@step("Test kullanıcısı ile mobil uygulamaya giriş yapılır")
def login_with_test_user():
    if not Config.TEST_USERNAME or not Config.TEST_PASSWORD:
        raise RuntimeError("lenslore_Automation/.env içinde TEST_USERNAME ve TEST_PASSWORD tanımlı olmalı")
    LoginPage(context.driver()).login(Config.TEST_USERNAME, Config.TEST_PASSWORD)


@step("Mobil uygulamaya <username> ve <password> bilgileriyle giriş yapılır")
def login_with(username, password):
    LoginPage(context.driver()).login(username, password)


@step("Giriş butonuna boş alanlarla basılır")
def tap_login_with_empty_fields():
    page = LoginPage(context.driver())
    page.tap(page.LOGIN_BUTTON)


@step("Ana sayfa sekmeleri görünmeli")
def tabs_should_be_visible():
    assert TabsPage(context.driver()).is_open(), "Giriş sonrası sekme çubuğu görünmedi"


@step("<title> başlıklı uyarı görünmeli")
def alert_should_be_visible(title):
    page = LoginPage(context.driver())
    actual = page.alert_title()
    assert actual == title, f"Beklenen uyarı başlığı '{title}', gelen '{actual}'"
    page.close_alert()


@step("<tab> sekmesine geçilir")
def open_tab(tab):
    TabsPage(context.driver()).open_tab(tab)
