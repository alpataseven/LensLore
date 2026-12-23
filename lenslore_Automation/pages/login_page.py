"""app/login.tsx ekranı.

NOT: Ekranda henüz testID yok, bu yüzden elementler görünen yazı /
placeholder ile bulunuyor. Metinler değişirse testler kırılır; ileride
login.tsx'e testID eklenip by_test_id(...) kullanılması önerilir.
"""
from core.mobile.base_page import BasePage, by_text


class LoginPage(BasePage):
    TITLE = by_text("Tekrar Hoşgeldin!")
    USERNAME_INPUT = by_text("E-posta veya Kullanıcı Adı")
    PASSWORD_INPUT = by_text("Şifre")
    LOGIN_BUTTON = by_text("Giriş Yap")
    REGISTER_LINK = by_text("Hemen Kayıt Ol")

    def is_open(self) -> bool:
        return self.is_visible(self.TITLE, timeout=20)

    def login(self, username: str, password: str) -> None:
        self.type_text(self.USERNAME_INPUT, username)
        self.type_text(self.PASSWORD_INPUT, password)
        self.hide_keyboard()
        self.tap(self.LOGIN_BUTTON)

    def go_to_register(self) -> None:
        self.tap(self.REGISTER_LINK)
