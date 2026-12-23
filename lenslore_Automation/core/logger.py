"""Konsola ve logs/automation.log dosyasına yazan ortak logger."""
import logging

from core.config import Config

_FORMAT = "%(asctime)s | %(levelname)-7s | %(name)s | %(message)s"


def get_logger(name: str) -> logging.Logger:
    logger = logging.getLogger(name)
    if logger.handlers:
        return logger

    logger.setLevel(logging.INFO)
    Config.LOGS_DIR.mkdir(exist_ok=True)

    file_handler = logging.FileHandler(Config.LOGS_DIR / "automation.log", encoding="utf-8")
    file_handler.setFormatter(logging.Formatter(_FORMAT))
    logger.addHandler(file_handler)

    console_handler = logging.StreamHandler()
    console_handler.setFormatter(logging.Formatter(_FORMAT))
    logger.addHandler(console_handler)

    logger.propagate = False
    return logger
