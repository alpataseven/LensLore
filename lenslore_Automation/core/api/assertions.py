"""API yanıtları için okunaklı hata mesajı veren kontroller."""
import json
from pathlib import Path

from core.api.api_client import ApiResponse
from core.config import Config


def assert_status(response: ApiResponse, expected: int) -> None:
    assert response.status == expected, (
        f"{response.method} {response.url} için beklenen durum kodu {expected}, "
        f"gelen {response.status}. Gövde: {response.text[:500]}"
    )


def assert_field_exists(response: ApiResponse, field: str) -> None:
    body = response.json
    assert isinstance(body, dict) and field in body, (
        f"Yanıtta '{field}' alanı yok. Gövde: {response.text[:500]}"
    )


def assert_field_not_empty(response: ApiResponse, field: str) -> None:
    assert_field_exists(response, field)
    value = response.json[field]
    assert value not in (None, "", [], {}), f"'{field}' alanı boş geldi"


def assert_field_equals(response: ApiResponse, field: str, expected) -> None:
    assert_field_exists(response, field)
    actual = response.json[field]
    assert str(actual) == str(expected), f"'{field}' beklenen: {expected!r}, gelen: {actual!r}"


def assert_response_time_under(response: ApiResponse, max_ms: int) -> None:
    assert response.elapsed_ms <= max_ms, (
        f"Yanıt süresi {response.elapsed_ms} ms, sınır {max_ms} ms"
    )


def assert_matches_schema(response: ApiResponse, schema_name: str) -> None:
    """test_data/schemas/<schema_name>.json dosyasındaki basit şemaya göre kontrol eder.

    Şema biçimi: {"required": {"alanAdi": "tip", ...}}
    Desteklenen tipler: string, number, integer, boolean, object, array, null
    """
    schema_path = Path(Config.TEST_DATA_DIR) / "schemas" / f"{schema_name}.json"
    schema = json.loads(schema_path.read_text(encoding="utf-8"))
    body = response.json

    type_map = {
        "string": str,
        "number": (int, float),
        "integer": int,
        "boolean": bool,
        "object": dict,
        "array": list,
        "null": type(None),
    }

    errors = []
    for field_name, type_names in schema["required"].items():
        if field_name not in body:
            errors.append(f"'{field_name}' alanı yok")
            continue
        allowed = type_names if isinstance(type_names, list) else [type_names]
        value = body[field_name]
        # bool, int'in alt sınıfı olduğu için sayı alanlarında ayrıca elenir
        ok = any(
            isinstance(value, type_map[t]) and not (t in ("number", "integer") and isinstance(value, bool))
            for t in allowed
        )
        if not ok:
            errors.append(f"'{field_name}' tipi {allowed} olmalı, gelen: {type(value).__name__}")

    assert not errors, f"Şema '{schema_name}' uyuşmuyor: " + "; ".join(errors)
