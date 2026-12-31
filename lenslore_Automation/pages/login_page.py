"""app/login.tsx ekranı."""
from core.mobile.base_page import BasePage, by_test_id


class LoginPage(BasePage):
    TITLE = by_test_id("login-title")

    def is_open(self) -> bool:
        return self.is_visible(self.TITLE, timeout=20)

    def go_to_login_screen(self) -> None:
        """Uygulama her senaryoda sıfırdan açılıp login ekranına gelir; burada açıldığı doğrulanır."""
        assert self.is_open(), "Giriş ekranı açılmadı"
