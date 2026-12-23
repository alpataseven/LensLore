"""/weather endpointi."""
from core.api.api_client import ApiClient, ApiResponse


class WeatherService:
    def __init__(self, client: ApiClient):
        self.client = client

    def get_weather(self, city_name: str, date: str, token: str | None) -> ApiResponse:
        """date: yyyy-MM-dd, bugün ile 15 gün sonrası arasında olmalı (UTC)."""
        return self.client.get(
            "weather",
            params={"cityName": city_name, "date": date},
            token=token,
        )
