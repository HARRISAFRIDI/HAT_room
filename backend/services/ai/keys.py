import base64
import hashlib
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


# Each encrypted value is base64. A dot separates entries without changing
# existing single-key installations or the environment bootstrap format.
def entries(ciphertext: str | None) -> list[str]:
    return ciphertext.split(".") if ciphertext else []


def identifier(entry: str) -> str:
    return hashlib.sha256(entry.encode()).hexdigest()[:24]


def try_decrypt(entry: str) -> str | None:
    # Let admins add a replacement after a master key change.
    try:
        return decrypt(entry)
    except AppError:
        return None
