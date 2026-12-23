"""Giriş sonrası açılan alt sekme çubuğu: app/(tabs)/_layout.tsx."""
from core.mobile.base_page import BasePage, by_text


class TabsPage(BasePage):
    TABS = {
        "Keşfet": by_text("Keşfet"),
        "Kaydedilenler": by_text("Kaydedilenler"),
        "Paylaş": by_text("Paylaş"),
        "Harita": by_text("Harita"),
        "Hesabım": by_text("Hesabım"),
    }

    def is_open(self) -> bool:
        return self.is_visible(self.TABS["Keşfet"], timeout=20)

    def open_tab(self, name: str) -> None:
        if name not in self.TABS:
            raise ValueError(f"Bilinmeyen sekme: {name}. Geçerli: {', '.join(self.TABS)}")
        self.tap(self.TABS[name])
