"""Rejects very common or trivially guessable passwords (OWASP ASVS 2.1.7).

The list holds widely published top passwords that meet the 8-character minimum,
plus local favourites. Checks are case-insensitive.
"""

import re

_COMMON = {
    "password", "password1", "password12", "password123", "password1234", "passw0rd", "p@ssw0rd", "p@ssword",
    "12345678", "123456789", "1234567890", "12341234", "11111111", "00000000", "87654321", "123123123",
    "qwertyui", "qwerty123", "qwerty12", "qwertyuiop", "1q2w3e4r", "1qaz2wsx", "zaq12wsx", "asdfghjk",
    "asdf1234", "abcd1234", "abc12345", "abcdefgh", "iloveyou", "iloveyou1", "sunshine", "princess",
    "football", "baseball", "superman", "batman123", "trustno1", "welcome1", "welcome123", "letmein1",
    "admin123", "administrator", "changeme", "computer", "internet", "starwars", "whatever", "dragon123",
    "monkey123", "michael1", "jennifer", "corvette", "mercedes", "pakistan", "pakistan1", "pakistan123",
    "pakistan786", "allah786", "bismillah", "bismillah786", "786786786", "lahore123", "karachi123",
    "islamabad", "hatroom1", "hatroom123", "student1", "student123", "qadam123", "test1234", "testtest",
    "default1", "secret12", "secret123", "master12", "master123", "shadow12", "football1", "cricket1",
    "cricket123", "babygirl", "lovelove", "loveyou1", "chocolate", "pokemon1", "samsung1", "nokia123",
}

_SEQUENCES = ("0123456789", "9876543210", "abcdefghijklmnopqrstuvwxyz", "qwertyuiopasdfghjklzxcvbnm")


def is_common_password(password: str) -> bool:
    p = password.lower()
    if p in _COMMON:
        return True
    if len(set(p)) <= 2:  # aaaaaaaa, abababab
        return True
    if any(p in seq for seq in _SEQUENCES):  # 12345678, abcdefgh
        return True
    return bool(re.fullmatch(r"(.{1,4})\1+", p))  # 12341234, abcabcab


def check_password(password: str) -> str:
    """Pydantic validator body: returns the password or raises ValueError."""
    if is_common_password(password):
        raise ValueError("This password is too common. Choose one that is harder to guess.")
    return password
