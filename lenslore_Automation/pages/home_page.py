"""app/(tabs)/index.tsx ana sayfa."""
from core.mobile.base_page import BasePage, by_test_id


class HomePage(BasePage):
    TITLE = by_test_id("home-app-title")

    def is_open(self) -> bool:
        return self.is_visible(self.TITLE, timeout=20)

    def title_text(self) -> str:
        return self.text_of(self.TITLE)
