"""Playwright'ın APIRequestContext'i üzerine ince bir sarmalayıcı.

Tarayıcı açmaz; sadece HTTP istekleri atar. Her istek loglanır ve
ApiResponse nesnesi olarak döner (gövde bir kez okunup saklanır).
"""
import json
import time
from dataclasses import dataclass, field
from typing import Any

from playwright.sync_api import APIRequestContext, Playwright, sync_playwright

from core.config import Config
from core.logger import get_logger

log = get_logger("api")


@dataclass
class ApiResponse:
    method: str
    url: str
    status: int
    elapsed_ms: int
    text: str
    headers: dict = field(default_factory=dict)

    @property
    def json(self) -> Any:
        if not self.text:
            return None
        return json.loads(self.text)


class ApiClient:
    def __init__(self, base_url: str = Config.API_BASE_URL, timeout_ms: int = Config.API_TIMEOUT_MS):
        self.base_url = base_url
        self.timeout_ms = timeout_ms
        self._playwright: Playwright | None = None
        self._context: APIRequestContext | None = None

    # --- yaşam döngüsü -------------------------------------------------
    def start(self) -> "ApiClient":
        self._playwright = sync_playwright().start()
        self._context = self._playwright.request.new_context(
            # base_url'in sonuna "/" eklenir ki "auth/login" gibi göreli yollar
            # /api/v1'in altına eklensin (yoksa /api/v1 kısmı ezilir)
            base_url=self.base_url + "/",
            timeout=self.timeout_ms,
            extra_http_headers={"Accept": "application/json"},
        )
        log.info("API istemcisi başlatıldı: %s", self.base_url)
        return self

    def stop(self) -> None:
        if self._context:
            self._context.dispose()
        if self._playwright:
            self._playwright.stop()
        log.info("API istemcisi kapatıldı")

    # --- istekler ------------------------------------------------------
    def request(
        self,
        method: str,
        path: str,
        *,
        token: str | None = None,
        json_body: Any = None,
        params: dict | None = None,
        multipart: dict | None = None,
    ) -> ApiResponse:
        if self._context is None:
            raise RuntimeError("ApiClient.start() çağrılmadan istek atılamaz")

        headers = {"Authorization": f"Bearer {token}"} if token else {}
        options: dict[str, Any] = {"method": method, "headers": headers}
        if json_body is not None:
            options["data"] = json_body
        if params:
            options["params"] = params
        if multipart:
            options["multipart"] = multipart

        started = time.perf_counter()
        resp = self._context.fetch(path.lstrip("/"), **options)
        elapsed_ms = int((time.perf_counter() - started) * 1000)

        result = ApiResponse(
            method=method,
            url=resp.url,
            status=resp.status,
            elapsed_ms=elapsed_ms,
            text=resp.text(),
            headers=resp.headers,
        )
        log.info("%s %s -> %s (%d ms)", method, resp.url, resp.status, elapsed_ms)
        if resp.status >= 400:
            log.info("Yanıt gövdesi: %s", result.text[:1000])
        return result

    def get(self, path: str, **kwargs) -> ApiResponse:
        return self.request("GET", path, **kwargs)

    def post(self, path: str, **kwargs) -> ApiResponse:
        return self.request("POST", path, **kwargs)

    def put(self, path: str, **kwargs) -> ApiResponse:
        return self.request("PUT", path, **kwargs)

    def patch(self, path: str, **kwargs) -> ApiResponse:
        return self.request("PATCH", path, **kwargs)

    def delete(self, path: str, **kwargs) -> ApiResponse:
        return self.request("DELETE", path, **kwargs)
