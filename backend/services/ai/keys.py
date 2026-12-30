import base64
import os

from cryptography.exceptions import InvalidTag
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

from core.config import get_settings
from core.errors import AppError


def cipher():
    try:
        return AESGCM(base64.b64decode(get_settings().ai_master_key, validate=True))
    except ValueError:
        raise AppError(503, "ai_config", "Configure the backend AI encryption key.") from None


def encrypt(value: str) -> str:
    nonce = os.urandom(12)
    return base64.b64encode(nonce + cipher().encrypt(nonce, value.encode(), None)).decode()


def decrypt(value: str) -> str:
    try:
        raw = base64.b64decode(value, validate=True)
        return cipher().decrypt(raw[:12], raw[12:], None).decode()
    except (ValueError, InvalidTag):
        raise AppError(503, "ai_config", "AI credentials need administrator attention.") from None
