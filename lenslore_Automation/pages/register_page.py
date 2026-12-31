"""app/register.tsx ekranı."""
from core.mobile.base_page import BasePage, by_test_id


class RegisterPage(BasePage):
    TITLE = by_test_id("register-title")

    def is_open(self) -> bool:
        return self.is_visible(self.TITLE, timeout=20)
