"""Past papers are papers from earlier years: never this year or later.

HAT and USAT run several times a year, so a past paper is dated to a year that is
already over (2024, 2023, 2022 ...). Applies to new imports and to edits.
"""

import re
from datetime import UTC, date, datetime

from core.errors import bad_request

_YEAR = re.compile(r"\b(19|20)\d{2}\b")


def check(title: str | None, year: int | None, held_on: date | None) -> None:
    this_year = datetime.now(UTC).year
    msg = f"A past paper must be from an earlier year (before {this_year}), for example {this_year - 2}."
    if year is not None and year >= this_year:
        raise bad_request(msg)
    if held_on is not None and held_on.year >= this_year:
        raise bad_request(msg)
    if title and any(int(m.group(0)) >= this_year for m in _YEAR.finditer(title)):
        raise bad_request(f"The title names {this_year} or later. {msg}")
