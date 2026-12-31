"""Giriş ekranı ve oradan açılan ekranların kontrolleri.

Alana yazma, butona tıklama, uyarı kontrolü gibi ortak adımlar common_steps.py içinde.
"""
from getgauge.python import step

from core.context import page
from pages.home_page import HomePage
from pages.login_page import LoginPage
from pages.register_page import RegisterPage


@step("Giriş ekranı açılır")
def open_login_screen():
    page(LoginPage).go_to_login_screen()


@step("Ana sayfa açılmalı")
def home_page_should_be_open():
    assert page(HomePage).is_open(), "Giriş sonrası ana sayfa açılmadı"


@step("Kayıt ekranı açılmalı")
def register_page_should_be_open():
    assert page(RegisterPage).is_open(), "Kayıt ekranı açılmadı"

