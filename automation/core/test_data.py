"""test_data klasöründeki dosyaları okumak ve benzersiz veri üretmek için yardımcılar."""
import json
import uuid
from functools import lru_cache

from core.config import Config


@lru_cache
def users() -> dict:
    return json.loads((Config.TEST_DATA_DIR / "users.json").read_text(encoding="utf-8"))


def payload(name: str, **values) -> dict:
    """test_data/payloads/<name>.json dosyasını okur, {{anahtar}} yerlerini doldurur."""
    text = (Config.TEST_DATA_DIR / "payloads" / f"{name}.json").read_text(encoding="utf-8")
    for key, value in values.items():
        text = text.replace("{{" + key + "}}", str(value))
    return json.loads(text)


def unique_username(prefix: str = "auto") -> str:
    """Her çalıştırmada çakışmayan kullanıcı adı (backend: 3-50 karakter, @ içermez)."""
    return f"{prefix}_{uuid.uuid4().hex[:10]}"
