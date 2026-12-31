"""Tüm mobil ekranlarda kullanılabilen ortak adımlar.

Spec'te alan ve butonlar testID ile yazılır, ör:
    * "login-username-input" alanına "{TEST_USERNAME}" yazılır
Bu adımlar ekrandan bağımsız olduğu için register vb. spec'lerde de kullanılır.
"""
from getgauge.python import step

from core.context import page
from core.mobile.base_page import BasePage, by_test_id
from core.test_data import resolve


@step("<field> alanına <text> yazılır")
def enter_text(field, text):
    page(BasePage).type_text(by_test_id(field), resolve(text))


@step("<field> alanı boş bırakılır")
def leave_field_empty(field):
    page(BasePage).wait_visible(by_test_id(field)).clear()


@step("<button> butonuna tıklanır")
def click_button(button):
    screen = page(BasePage)
    screen.hide_keyboard()  # klavye butonu örtmesin
    screen.tap(by_test_id(button))


@step("<title> başlıklı uyarı görünmeli")
def check_alert_title(title):
    screen = page(BasePage)
    actual = screen.alert_title()
    assert actual == title, f"Beklenen uyarı başlığı '{title}', gelen '{actual}'"
    screen.close_alert()
