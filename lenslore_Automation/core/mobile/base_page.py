"""Tüm sayfa nesnelerinin ortak davranışları: bekleme, tıklama, yazma, kaydırma.

Locator'lar (By, değer) ikilisi olarak tutulur, ör:
    (AppiumBy.ACCESSIBILITY_ID, "login-button")
"""
from appium.webdriver.common.appiumby import AppiumBy
from selenium.common.exceptions import TimeoutException
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait

Locator = tuple[str, str]

DEFAULT_TIMEOUT = 15


def by_text(text: str) -> Locator:
    """Android'de ekranda görünen yazıya (veya boş input'un placeholder'ına) göre bulur."""
    return (AppiumBy.ANDROID_UIAUTOMATOR, f'new UiSelector().text("{text}")')


def by_text_contains(text: str) -> Locator:
    return (AppiumBy.ANDROID_UIAUTOMATOR, f'new UiSelector().textContains("{text}")')


def by_test_id(test_id: str) -> Locator:
    """React Native'deki testID değeri. Android'de resource-id, iOS'ta accessibility id olur."""
    return (AppiumBy.ACCESSIBILITY_ID, test_id)


class BasePage:
    def __init__(self, driver):
        self.driver = driver

    # --- bekleme -------------------------------------------------------
    def wait_visible(self, locator: Locator, timeout: int = DEFAULT_TIMEOUT):
        return WebDriverWait(self.driver, timeout).until(
            EC.visibility_of_element_located(locator),
            message=f"Element görünür olmadı: {locator}",
        )

    def wait_gone(self, locator: Locator, timeout: int = DEFAULT_TIMEOUT) -> None:
        WebDriverWait(self.driver, timeout).until(
            EC.invisibility_of_element_located(locator),
            message=f"Element kaybolmadı: {locator}",
        )

    def is_visible(self, locator: Locator, timeout: int = 3) -> bool:
        try:
            self.wait_visible(locator, timeout)
            return True
        except TimeoutException:
            return False

    # --- etkileşim -----------------------------------------------------
    def tap(self, locator: Locator, timeout: int = DEFAULT_TIMEOUT) -> None:
        WebDriverWait(self.driver, timeout).until(
            EC.element_to_be_clickable(locator),
            message=f"Element tıklanabilir olmadı: {locator}",
        ).click()

    def type_text(self, locator: Locator, text: str, clear: bool = True) -> None:
        element = self.wait_visible(locator)
        element.click()
        if clear:
            element.clear()
        element.send_keys(text)

    def text_of(self, locator: Locator) -> str:
        return self.wait_visible(locator).text

    def hide_keyboard(self) -> None:
        try:
            self.driver.hide_keyboard()
        except Exception:
            pass  # klavye zaten kapalıysa hata verir, önemsiz

    def scroll_to_text(self, text: str):
        """Android: kaydırılabilir alanda yazıyı bulana kadar kaydırır."""
        return self.driver.find_element(
            AppiumBy.ANDROID_UIAUTOMATOR,
            "new UiScrollable(new UiSelector().scrollable(true))"
            f'.scrollIntoView(new UiSelector().text("{text}"))',
        )

    # --- sistem diyalogları (React Native Alert) ------------------------
    # Kimlik "android:id/..." ya da "<paket>:id/..." olabildiği için ikisini de yakalar
    @staticmethod
    def _dialog(id_suffix: str) -> Locator:
        return (AppiumBy.ANDROID_UIAUTOMATOR, f'new UiSelector().resourceIdMatches(".*:id/{id_suffix}")')

    def alert_title(self) -> str:
        return self.text_of(self._dialog("alertTitle"))

    def alert_message(self) -> str:
        return self.text_of(self._dialog("message"))

    def close_alert(self) -> None:
        self.tap(self._dialog("button1"))
