"""/weather adımları."""
from datetime import datetime, timedelta, timezone

from getgauge.python import step

from core import context
from services.weather_service import WeatherService


def _utc_date_after(days: int) -> str:
    # Backend tarih aralığını UTC'ye göre kontrol ediyor
    return (datetime.now(timezone.utc).date() + timedelta(days=days)).isoformat()


@step("<city> için <days> gün sonrasının hava durumu istenir")
def get_weather(city, days):
    response = WeatherService(context.api()).get_weather(city, _utc_date_after(int(days)), context.token())
    context.set_last_response(response)


@step("<city> için <days> gün sonrasının hava durumu token olmadan istenir")
def get_weather_without_token(city, days):
    response = WeatherService(context.api()).get_weather(city, _utc_date_after(int(days)), None)
    context.set_last_response(response)


@step("Şehir ve gün listesindeki her satır için hava durumu 200 dönmeli <table>")
def weather_for_each_row(table):
    service = WeatherService(context.api())
    errors = []
    headers = list(table.headers)
    for cells in table:
        row = dict(zip(headers, cells))
        city, days = row["şehir"], int(row["gün"])
        response = service.get_weather(city, _utc_date_after(days), context.token())
        if response.status != 200:
            errors.append(f"{city} (+{days} gün): {response.status} {response.text[:200]}")
    assert not errors, "Başarısız satırlar:\n" + "\n".join(errors)


@step("Yanıttaki tarih <days> gün sonrası olmalı")
def date_should_be(days):
    expected = _utc_date_after(int(days))
    actual = context.last_response().json.get("date")
    assert actual == expected, f"Beklenen tarih {expected}, gelen {actual}"
