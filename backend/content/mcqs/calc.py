"""Helpers for calculation questions: the code works out the answer and the usual mistakes."""

from fractions import Fraction

from content.mcqs import Mcq


def d(x, places: int = 4) -> str:
    """A number with thousands commas and no trailing zeros. Fails if it would hide a rounding."""
    r = round(float(x), places)
    assert abs(float(x) - r) < 1e-9, f"not exact: {x}"
    s = f"{r:,.{places}f}"
    return s.rstrip("0").rstrip(".") if "." in s else s


def r2(x) -> str:
    """Rounded to two decimals, for answers that are meant to be rounded."""
    s = f"{float(x):,.2f}"
    return s.rstrip("0").rstrip(".") if "." in s else s


def fr(x) -> str:
    return str(Fraction(x))


def unit(u: str, f=d):
    return lambda x: f"{f(x)} {u}"


class Calc:
    def __init__(self):
        self.out: list[Mcq] = []

    def ask(self, topic, level, stem, right, wrong, *lines, fmt=d, neg=False):
        """`wrong` lists likely mistakes, best first; unusable ones are replaced by near values."""
        ans, picked = fmt(right), []
        f = float(right)
        near = [right * 2, right / 2, right + 1, right - 1, right + 2, right * 3, right + 5, right - 2]
        if isinstance(right, Fraction):
            near = [right / 2, right * 2, 1 - right, right / 3, (right + 1) / 2, right * 3 / 2]
            near = [w for w in near if 0 < w < 1]
        elif f == 0:
            near = [1, 2, -1, 3]
        for w in [*wrong, *near]:
            if w is None or (float(w) <= 0 and not neg):
                continue
            try:
                t = fmt(w)
            except (AssertionError, ZeroDivisionError):
                continue
            if t != ans and t not in picked:
                picked.append(t)
            if len(picked) == 3:
                break
        self.out.append(Mcq(topic, level, stem, ans, picked, list(lines)))

    def pick(self, topic, level, stem, right, wrong, *lines):
        self.out.append(Mcq(topic, level, stem, right, list(wrong), list(lines)))
