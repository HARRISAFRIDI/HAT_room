"""Mathematics questions; every answer is computed here, and wrong options are the usual mistakes."""

import re
from fractions import Fraction as Fr
from math import comb, factorial, gcd, isqrt, perm

from content.mcqs.calc import Calc, d, fr

ALG, FUN, TRI, CO, CAL, MAT, SEQ, PC = (
    "Algebra", "Functions and Graphs", "Trigonometry", "Coordinate Geometry", "Calculus",
    "Matrices and Determinants", "Sequences and Series", "Permutations and Combinations",
)


def sg(n, var="", first=False):
    """A signed term: + 3x, - x, + 5."""
    if n == 0:
        return ""
    body = (str(abs(n)) if abs(n) != 1 or not var else "") + var
    if first:
        return ("-" if n < 0 else "") + body
    return (" - " if n < 0 else " + ") + body


def quad(a, b, c0):
    return sg(a, "x²", True) + sg(b, "x") + sg(c0)


def cx(a, b):
    return f"{a}{' + ' if b >= 0 else ' - '}{abs(b) if abs(b) != 1 else ''}i"


def pi(f):
    f = Fr(f)
    top = "π" if f.numerator == 1 else f"{f.numerator}π"
    return top if f.denominator == 1 else f"{top}/{f.denominator}"


def times(s):
    return re.sub(r"(?<=[\d)°!|IA²]) x (?=-?[\d(\[√πtcArI])", " × ", s)


def three(right, *wrong):
    out = [w for w in dict.fromkeys(wrong) if w != right]
    assert len(out) >= 3, (right, wrong)
    return out[:3]


def algebra(c):
    q, p = c.ask, c.pick
    for a, b, x in ((3, 7, 5), (5, -4, 6), (7, 12, 4), (4, -9, 8), (6, 11, 9), (9, -5, 3)):
        t = a * x + b
        q(ALG, "e", f"If {a}x{sg(b)} = {t}, what is the value of x?", x, [Fr(t + b, a) if (t + b) % a == 0 else x + 1, x + 2, t - b, x - 1], f"Move the constant to the other side: {a}x = {t}{sg(-b)} = {t - b}.", f"Divide both sides by {a}: x = {t - b} / {a} = {x}.", f"Check: {a} x {x}{sg(b)} = {t}. A common mistake is not changing the sign of {abs(b)} when it is moved.")
    for a, b, k in ((2, -10, 7), (3, 12, 5), (4, -20, 9), (5, 15, -8), (1, -11, 24), (6, -18, 4)):
        q(ALG, "m", f"What is the sum of the roots of {quad(a, b, k)} = 0?", Fr(-b, a), [Fr(b, a), Fr(k, a), -b if a > 1 else k + 1, -Fr(k, a)], "For ax² + bx + c = 0, the sum of the roots is -b/a.", f"Here a = {a} and b = {b}, so the sum = -({b})/{a} = {fr(Fr(-b, a))}.", "The product of the roots is a different formula, c/a. Forgetting the minus sign is the usual mistake.", fmt=fr, neg=True)
    for a, b, k in ((2, 9, 14), (3, -7, 21), (4, 5, -12), (5, 8, 30), (1, 6, -16), (2, -3, 18)):
        q(ALG, "m", f"What is the product of the roots of {quad(a, b, k)} = 0?", Fr(k, a), [Fr(-b, a), Fr(b, a), -Fr(k, a), k if a > 1 else k + 2], "For ax² + bx + c = 0, the product of the roots is c/a.", f"Here c = {k} and a = {a}, so the product = {k}/{a} = {fr(Fr(k, a))}.", f"The sum of the roots would be -b/a = {fr(Fr(-b, a))}. Do not mix the two formulas.", fmt=fr, neg=True)
    for r, s in ((2, 5), (3, 7), (4, 9), (1, 8), (6, 11), (5, 12), (3, 10)):
        right = f"{r} and {s}"
        p(ALG, "medium", f"The roots of the equation x² - {r + s}x + {r * s} = 0 are:", right, [f"-{r} and -{s}", f"{r} and -{s}", f"1 and {r * s}" if r != 1 else f"2 and {s - 1}"], f"Find two numbers whose product is {r * s} and whose sum is {r + s}: they are {r} and {s}.", f"So the equation is (x - {r})(x - {s}) = 0.", f"Hence x = {r} or x = {s}. The signs change when the brackets are set equal to zero.")
    for a, b, k in ((1, 4, 7), (2, 3, 5), (1, -6, 9), (4, 20, 25), (1, -9, 13), (2, -10, 3), (3, 8, 2)):
        D = b * b - 4 * a * k
        right = "complex and unequal" if D < 0 else "real and equal" if D == 0 else "real, irrational and unequal" if isqrt(D) ** 2 != D else "real, rational and unequal"
        p(ALG, "medium", f"The roots of {quad(a, b, k)} = 0 are:", right, three(right, "complex and unequal", "real and equal", "real, irrational and unequal", "real, rational and unequal"), f"Discriminant = b² - 4ac = ({b})² - 4 x {a} x {k} = {b * b} - {4 * a * k} = {D}.", "It is negative, so the roots are complex." if D < 0 else "It is zero, so the roots are real and equal." if D == 0 else "It is positive, so the roots are real and different. It is not a perfect square, so they are irrational.", "Rule: positive gives two real roots, zero gives equal roots, and negative gives complex roots.")
    for a, b, k, m in ((1, 2, 5, 3), (2, -3, 4, 2), (3, 1, -6, 2), (1, -7, 8, 5), (4, 0, -9, 3), (2, 5, 1, 4)):
        v = a * m * m + b * m + k
        q(ALG, "m", f"What is the remainder when {quad(a, b, k)} is divided by x - {m}?", v, [a * m * m - b * m + k, k, a + b + k, v + m], f"By the remainder theorem, the remainder on dividing f(x) by x - {m} is f({m}).", f"f({m}) = {a} x {m * m}{sg(b * m)}{sg(k)} = {v}.", "No long division is needed. If the remainder were 0, the divisor would be a factor.", neg=True)
    for b, n in ((2, 7), (3, 4), (5, 3), (4, 5), (2, 9), (6, 3)):
        q(ALG, "e", f"If {b} to the power x is {d(b**n)}, what is x?", n, [n + 1, n - 1, b**n // b, 2 * n], f"Write {d(b**n)} as a power of {b}: {' x '.join([str(b)] * n)} = {d(b**n)}.", f"So {d(b**n)} is {b} to the power {n}, and therefore x = {n}.", "When the bases are equal, the powers must be equal.")
    for b, n in ((2, 5), (3, 3), (10, 4), (5, 2), (7, 2), (2, 8), (4, 3)):
        q(ALG, "m", f"The value of log {d(b**n)} to the base {b} is:", n, [b**n // b, n + 1, b, n * b], "log of N to the base b is the power to which b must be raised to get N.", f"{b} to the power {n} = {d(b**n)}, so the logarithm is {n}.", "Dividing the number by the base is a common mistake; a logarithm is a power, not a quotient.")
    for a, b, m in ((3, 4, 5), (5, 12, 13), (8, 15, 17), (6, 8, 10), (7, 24, 25), (9, 12, 15), (20, 21, 29)):
        q(ALG, "m", f"The modulus of the complex number {a} + {b}i is:", m, [a + b, m * m, b - a, a * b], "The modulus of a + bi is √(a² + b²).", f"= √({a * a} + {b * b}) = √{m * m} = {m}.", f"It is the distance of the point ({a}, {b}) from the origin. Adding {a} and {b} directly is wrong.")
    for a, b, e, f in ((2, 3, 1, 4), (3, 1, 2, 5), (4, 2, 3, 1), (1, 6, 2, 2), (5, 2, 1, 3)):
        re, im = a * e - b * f, a * f + b * e
        right = cx(re, im)
        p(ALG, "hard", f"The product of the complex numbers {cx(a, b)} and {cx(e, f)} is:", right, three(right, cx(a * e, b * f), cx(a * e + b * f, im), cx(re, a * f - b * e), cx(im, re)), f"Multiply every term: {a * e} + {a * f}i + {b * e}i + {b * f}i².", f"Since i² = -1, the last term becomes -{b * f}.", f"Real part = {a * e} - {b * f} = {re}, and imaginary part = {a * f} + {b * e} = {im}. The answer is {right}.")
    for n in (15, 26, 33, 48, 59, 102):
        val = ("1", "i", "-1", "-i")[n % 4]
        p(ALG, "medium", f"The value of i raised to the power {n}, where i² = -1, is:", val, three(val, "1", "i", "-1", "-i"), "The powers of i repeat after every four: i, -1, -i, 1.", f"Divide {n} by 4: the remainder is {n % 4}.", f"So the value is the same as i to the power {n % 4}, which is {val}. A remainder of 0 always gives 1.")
    for s, t in ((17, 5), (24, 8), (31, 9), (40, 14), (53, 21)):
        q(ALG, "e", f"If x + y = {s} and x - y = {t}, what is the value of xy?", (s + t) // 2 * ((s - t) // 2), [s * t, (s + t) * (s - t), (s + t) // 2, (s * s + t * t) // 4], f"Add the equations: 2x = {s + t}, so x = {(s + t) // 2}.", f"Subtract them: 2y = {s - t}, so y = {(s - t) // 2}.", f"xy = {(s + t) // 2} x {(s - t) // 2} = {(s + t) // 2 * ((s - t) // 2)}. A shortcut is xy = [(x + y)² - (x - y)²] / 4.")
    for n in (3, 4, 5, 6, 7):
        q(ALG, "e", f"How many subsets does a set with {n} elements have?", 2**n, [2 * n, n * n, 2**n - 1, factorial(n)], "Each element is either taken or left, so there are 2 choices for each of them.", f"Number of subsets = 2 to the power {n} = {2**n}.", f"This includes the empty set and the set itself. The number of proper subsets is {2**n - 1}.")
    for a, b, k in ((25, 18, 7), (40, 35, 12), (60, 45, 20), (32, 28, 15), (50, 30, 10)):
        q(ALG, "m", f"Set A has {a} elements, set B has {b} elements, and {k} elements are in both. How many elements are in A ∪ B?", a + b - k, [a + b, a + b + k, a + b - 2 * k, a - k], "n(A ∪ B) = n(A) + n(B) - n(A ∩ B).", f"= {a} + {b} - {k} = {a + b - k}.", f"The {k} common elements are counted twice in {a} + {b}, so they must be subtracted once.")


def functions(c):
    q, p = c.ask, c.pick
    for a, b, k, x in ((2, -3, 5, 4), (1, 6, -7, 3), (3, -2, 1, 5), (4, 1, -10, 2), (1, -9, 20, 6), (5, 3, -8, 2)):
        v = a * x * x + b * x + k
        q(FUN, "e", f"If f(x) = {quad(a, b, k)}, then f({x}) is:", v, [(a * x) ** 2 + b * x + k, a * x * x - b * x + k, a * 2 * x + b * x + k, v + x], f"Put x = {x} in the rule: f({x}) = {a} x {x}²{sg(b)} x {x}{sg(k)}.", f"= {a * x * x}{sg(b * x)}{sg(k)} = {v}.", f"Square {x} before multiplying by {a}; working out ({a} x {x})² is the usual mistake." if a > 1 else "Take care with the minus signs, and work out the square first.", neg=True)
    for a, b, k, x in ((2, 3, 5, 4), (3, -1, 2, 5), (4, 5, 1, 3), (5, -2, 3, 2), (2, 7, 4, 6), (6, 1, 2, 3)):
        g = x + k
        v = a * g + b
        q(FUN, "m", f"If f(x) = {a}x{sg(b)} and g(x) = x + {k}, what is f(g({x}))?", v, [a * x + b + k, (a * x + b) * g, a * x + b, v + a], f"Work from the inside: g({x}) = {x} + {k} = {g}.", f"Then f({g}) = {a} x {g}{sg(b)} = {v}.", f"The other order, g(f({x})), gives {a * x + b + k}, which is usually different.")
    for a, b, y in ((3, 4, 19), (5, -7, 23), (2, 9, 25), (4, -3, 29), (7, 5, 40), (6, -11, 31)):
        q(FUN, "m", f"If f(x) = {a}x{sg(b)}, the value of the inverse function at {y}, f⁻¹({y}), is:", Fr(y - b, a), [a * y + b, Fr(y + b, a), Fr(1, a * y + b), y - b], f"Let y = {a}x{sg(b)}. Solving for x gives x = (y{sg(-b)}) / {a}.", f"So f⁻¹({y}) = ({y}{sg(-b)}) / {a} = {(y - b) // a}.", f"Check: f({(y - b) // a}) = {y}. The inverse is not the same as 1/f(x).", fmt=fr)
    for a, b in ((1, 5), (2, 6), (3, 12), (4, 20), (5, 35)):
        r = b // a
        p(FUN, "medium", f"For which value of x is the function f(x) = 7 / ({sg(a, 'x', True)} - {b}) not defined?", str(r), three(str(r), "0", str(-r), str(b) if b != r else str(b + 7), "7"), "A fraction is not defined when its denominator is zero.", f"Set {sg(a, 'x', True)} - {b} = 0, which gives x = {r}.", f"So the domain is all real numbers except {r}. At x = 0 the function has the ordinary value -7/{b}.")
    for a, b, k in ((1, -6, 11), (2, -8, 3), (1, -10, 30), (3, -12, 17), (1, -4, 9), (2, -20, 7)):
        h = Fr(-b, 2 * a)
        v = a * h * h + b * h + k
        q(FUN, "h", f"The least value of f(x) = {quad(a, b, k)} is:", v, [h, k, a + b + k, v + 2], f"The graph opens upwards, so the lowest point is at x = -b/(2a) = {-b}/{2 * a} = {h}.", f"f({h}) = {a * h * h}{sg(b * h)}{sg(k)} = {v}.", f"The value x = {h} is where the least value occurs; the least value itself is {v}.", neg=True)
    for a, b, k in ((1, 8, 3), (2, -12, 9), (3, 18, -4), (1, -14, 6), (4, -8, 13)):
        q(FUN, "m", f"The axis of symmetry of the parabola y = {quad(a, b, k)} is the line x = m. The value of m is:", Fr(-b, 2 * a), [Fr(b, 2 * a), Fr(-b, a), k, Fr(b, a)], "The axis of symmetry of y = ax² + bx + c is x = -b/(2a).", f"= -({b}) / (2 x {a}) = {Fr(-b, 2 * a)}.", "The vertex of the parabola lies on this line. Leaving out the 2 in the denominator is a common mistake.", fmt=fr, neg=True)
    for f, kind, why in (
        ("x⁴ + 3x²", "even", "f(-x) = x⁴ + 3x², which is the same as f(x)."),
        ("x³ - 5x", "odd", "f(-x) = -x³ + 5x, which is -f(x)."),
        ("x² + 2x", "neither even nor odd", "f(-x) = x² - 2x, which is neither f(x) nor -f(x)."),
        ("cos x", "even", "cos(-x) = cos x, so the graph is the same on both sides of the y-axis."),
        ("sin x", "odd", "sin(-x) = -sin x, so the graph has symmetry about the origin."),
        ("|x| + 4", "even", "|-x| = |x|, so f(-x) = f(x)."),
        ("x⁵ + 1", "neither even nor odd", "f(-x) = -x⁵ + 1, which is neither f(x) nor -f(x)."),
        ("x sin x", "even", "(-x) sin(-x) = (-x)(-sin x) = x sin x, so f(-x) = f(x)."),
    ):
        p(FUN, "medium", f"The function f(x) = {f} is:", kind, three(kind, "even", "odd", "neither even nor odd", "both even and odd"), "Replace x by -x and compare the result with f(x).", why, f"So the function is {kind}. Rule: f(-x) = f(x) means even, and f(-x) = -f(x) means odd.")
    for a, b in ((1, 9), (2, 14), (3, 27), (1, 16), (4, 36)):
        r = b // a
        right = f"x ≥ {r}"
        p(FUN, "medium", f"The domain of the real function f(x) = √({sg(a, 'x', True)} - {b}) is:", right, [f"x ≤ {r}", "all real numbers", f"x ≥ -{r}"], "The square root of a negative number is not real, so the inside must be zero or more.", f"{sg(a, 'x', True)} - {b} ≥ 0 gives x ≥ {r}.", f"At x = {r} the value is 0, which is allowed, so {r} is included in the domain.")
    for a, b, k, e in ((6, 1, 2, 5), (8, 3, 4, 7), (10, 7, 5, 2), (9, 4, 3, 11), (12, 5, 2, 9)):
        q(FUN, "h", f"The horizontal asymptote of y = ({a}x + {b}) / ({k}x + {e}) is y = m. The value of m is:", Fr(a, k), [Fr(b, e), Fr(a + b, k + e), Fr(k, a), 0], "For very large x the constants hardly matter, so compare the coefficients of x.", f"y approaches {a}x / {k}x = {fr(Fr(a, k))}.", f"The curve comes closer and closer to the line y = {fr(Fr(a, k))}. The ratio {b}/{e} is only the value at x = 0.", fmt=fr)
    for a, k in ((3, 5), (2, 7), (4, 1), (6, 8), (5, 9)):
        p(FUN, "easy", f"The graph of y = (x - {a})² + {k} is obtained by moving the graph of y = x²:", f"{a} units right and {k} units up", [f"{a} units left and {k} units up", f"{a} units right and {k} units down", f"{k} units right and {a} units up"], f"The vertex of y = x² is (0, 0), and the vertex of the new graph is ({a}, {k}).", f"x - {a} inside the bracket moves the graph {a} units to the right, and + {k} moves it {k} units up.", "The horizontal move is opposite to the sign inside the bracket, which is often forgotten.")


def trig(c):
    q, p = c.ask, c.pick
    vals = {
        ("sin", 30): "1/2", ("sin", 45): "1/√2", ("sin", 60): "√3/2", ("cos", 60): "1/2", ("cos", 45): "1/√2", ("cos", 30): "√3/2",
        ("tan", 30): "1/√3", ("tan", 45): "1", ("tan", 60): "√3", ("sin", 120): "√3/2", ("cos", 120): "-1/2", ("tan", 135): "-1",
        ("sin", 150): "1/2", ("cos", 150): "-√3/2", ("sin", 210): "-1/2", ("cos", 180): "-1", ("sin", 270): "-1", ("tan", 225): "1",
    }
    for (fn, a), v in vals.items():
        ref = a if a <= 90 else abs(180 - a) if a < 270 else 90
        quadrant = "" if a <= 90 else f"The angle is related to {ref}°, whose {fn} is " + {("sin", 90): "1", ("cos", 0): "1"}.get((fn, ref), vals.get((fn, ref), v)) + "."
        sign = {120: "second", 135: "second", 150: "second", 210: "third", 225: "third"}.get(a)
        lines = [f"{fn} {a}° = {v}."]
        if a <= 90:
            lines += ["It comes from the special triangles: 45° has sides 1, 1, √2, and 30°-60° has sides 1, √3, 2.", {"sin": "Sine = Perpendicular / Hypotenuse.", "cos": "Cosine = Base / Hypotenuse.", "tan": "Tangent = Perpendicular / Base."}[fn]]
        elif sign:
            lines += [quadrant, f"In the {sign} quadrant only {'sine is' if sign == 'second' else 'tangent is'} positive among sine, cosine and tangent, which decides the sign."]
        else:
            lines += [f"On the unit circle, the point at {a}° is {'(-1, 0)' if a == 180 else '(0, -1)'}.", "Cosine is the x-coordinate of this point and sine is its y-coordinate."]
        p(TRI, "easy" if a <= 90 else "medium", f"The exact value of {fn} {a}° is:", v, three(v, *{"1/2": ("√3/2", "1/√2", "-1/2"), "√3/2": ("1/2", "1/√2", "-√3/2"), "1/√2": ("1/2", "√3/2", "√2"), "1": ("0", "√3", "-1"), "-1": ("1", "0", "-1/2"), "√3": ("1/√3", "1", "√3/2"), "1/√3": ("√3", "1", "1/2"), "-1/2": ("1/2", "-√3/2", "√3/2"), "-√3/2": ("√3/2", "-1/2", "1/2")}[v]), *lines)
    for deg in (60, 45, 120, 150, 210, 270, 36, 75):
        v = pi(Fr(deg, 180))
        p(TRI, "easy", f"An angle of {deg}° in radians is:", v, three(v, pi(Fr(deg, 360)), pi(Fr(deg, 90)), pi(Fr(180, deg)), pi(Fr(deg + 30, 180))), "180° is equal to π radians, so multiply the degrees by π/180.", f"{deg} x π/180 = {v}.", "To go back from radians to degrees, multiply by 180/π.")
    for n, m in ((2, 5), (3, 4), (5, 6), (7, 12), (4, 9), (3, 10)):
        q(TRI, "e", f"An angle of {pi(Fr(n, m))} radians in degrees is:", 180 * n // m, [90 * n // m, 360 * n // m, 180 * m // n if 180 * m % n == 0 else 200, 180 * n // m + 15], "π radians = 180°, so put 180 in place of π.", f"{n} x 180 / {m} = {180 * n // m}°.", "Using 360° in place of 180° gives double the correct answer, which is a common mistake.", fmt=lambda v: d(v) + "°")
    for r, t in ((7, 2), (10, 3), (12, 0.5), (15, 1.2), (8, 2.5), (20, 0.75)):
        q(TRI, "m", f"The length of an arc that makes an angle of {t} radians at the centre of a circle of radius {r} cm is:", r * t, [r * r * t / 2, r * t / 2, r + t, r / t], "Arc length = Radius × Angle in radians (s = rθ).", f"= {r} x {t} = {d(r * t)} cm.", f"The formula ½r²θ gives the area of the sector, which is {d(r * r * t / 2)} square cm here. The angle must be in radians.", fmt=lambda v: d(v) + " cm")
    for a, b, h in ((3, 4, 5), (5, 12, 13), (8, 15, 17), (7, 24, 25), (20, 21, 29), (9, 40, 41)):
        q(TRI, "m", f"If θ is an acute angle and sin θ = {a}/{h}, then cos θ is:", Fr(b, h), [Fr(a, b), Fr(h - a, h), Fr(h, b) if False else Fr(a, h) / 2, Fr(b, a + b)], f"Base = √({h}² - {a}²) = √{b * b} = {b}.", f"cos θ = Base / Hypotenuse = {b}/{h}.", f"The same answer comes from sin²θ + cos²θ = 1. Note that 1 - {a}/{h} is not cos θ.", fmt=fr)
        q(TRI, "h", f"If θ is acute and tan θ = {a}/{b}, then sin 2θ is:", Fr(2 * a * b, h * h), [Fr(2 * a, h) if 2 * a < h else Fr(a, h), Fr(a * b, h * h), Fr(b * b - a * a, h * h), Fr(b, h)], f"Hypotenuse = √({a}² + {b}²) = {h}, so sin θ = {a}/{h} and cos θ = {b}/{h}.", "sin 2θ = 2 sin θ cos θ.", f"= 2 x {a}/{h} x {b}/{h} = {2 * a * b}/{h * h}. Doubling sin θ alone is wrong.", fmt=fr)
    for k in (2, 3, 4, 5, 6, 8):
        v = pi(Fr(2, k))
        p(TRI, "medium", f"The period of the function y = sin {k}x is:", v, three(v, pi(2 * k), pi(Fr(1, k)), pi(2), pi(k)), "The period of sin x is 2π.", f"For sin kx the period is 2π/k = 2π/{k} = {v}.", f"The curve repeats {k} times between 0 and 2π. For tan kx the period would be π/k.")
    for a, k in ((3, 2), (5, 4), (7, 3), (4, 6), (9, 5)):
        q(TRI, "e", f"The greatest value of y = {a} cos {k}x is:", a, [k, a * k, 1 if a != 1 else 2, a + k], "The cosine of any angle lies between -1 and 1.", f"So {a} cos {k}x lies between -{a} and {a}, and the greatest value is {a}.", f"The number {k} changes the period of the curve and not its height.")
    for a, b, m in ((3, 4, 5), (6, 8, 10), (5, 12, 13), (8, 15, 17), (12, 16, 20)):
        q(TRI, "h", f"The maximum value of {a} sin x + {b} cos x is:", m, [a + b, b, m * m, b - a], "The maximum value of a sin x + b cos x is √(a² + b²).", f"= √({a * a} + {b * b}) = √{m * m} = {m}.", f"The value {a + b} is never reached, because sin x and cos x are never both equal to 1 for the same x.")
    for base, ang, f in ((40, 45, 1), (25, 45, 1), (60, 45, 1), (18, 45, 1)):
        q(TRI, "m", f"From a point {base} m from the foot of a tower, the angle of elevation of its top is {ang}°. The height of the tower is:", base * f, [base * 2, base / 2, base + 10, base * 1.5], "tan(angle of elevation) = Height / Distance from the foot.", f"tan {ang}° = 1, so Height = {base} x 1 = {base} m.", "At 45° the height and the distance are always equal, because the triangle has two equal angles.", fmt=lambda v: d(v) + " m")
    for n in (10, 14, 20, 36, 50):
        q(TRI, "m", f"A ladder {n} m long leans against a wall and makes an angle of 30° with the ground. How high on the wall does it reach?", n / 2, [n, n / 4, n * 2, n / 2 + 3], "The ladder is the hypotenuse, and the height is opposite to the angle of 30°.", "sin 30° = Height / Length = 1/2.", f"Height = {n} x 1/2 = {n // 2} m. Using cos 30° would give the distance of its foot from the wall.", fmt=lambda v: d(v) + " m")
    for expr, v, why in (
        ("sin² 25° + cos² 25°", "1", "sin²θ + cos²θ = 1 for every angle θ."),
        ("sec² 40° - tan² 40°", "1", "1 + tan²θ = sec²θ, so sec²θ - tan²θ = 1 for every angle."),
        ("tan 20° x tan 70°", "1", "tan 70° = cot 20°, and tan 20° x cot 20° = 1."),
        ("sin 35° / cos 55°", "1", "cos 55° = sin (90° - 55°) = sin 35°, so the numerator and the denominator are equal."),
        ("sin 50° cos 40° + cos 50° sin 40°", "1", "This is sin(A + B) with A = 50° and B = 40°, so it is sin 90°, which is 1."),
        ("cos 80° cos 20° + sin 80° sin 20°", "1/2", "This is cos(A - B) with A = 80° and B = 20°, so it is cos 60°, which is 1/2."),
        ("2 sin 15° cos 15°", "1/2", "This is sin 2θ with θ = 15°, so it is sin 30°, which is 1/2."),
    ):
        p(TRI, "hard" if "x" not in expr and len(expr) > 16 else "medium", f"The value of {expr} is:", v, three(v, "0", "1", "1/2", "√3/2", "2"), "Use an identity here; the separate values of the angles are not needed.", why, f"So the value of the expression is {v}, without using a calculator.")


def coordinate(c):
    q, p = c.ask, c.pick
    for x, y, a, b, h in ((1, 2, 3, 4, 5), (-2, 1, 5, 12, 13), (3, -4, 6, 8, 10), (0, 5, 8, 15, 17), (-1, -3, 9, 12, 15), (4, 7, 7, 24, 25), (2, -6, 12, 16, 20)):
        q(CO, "m", f"The distance between the points ({x}, {y}) and ({x + a}, {y + b}) is:", h, [a + b, h * h, b - a, h + 2], "Distance = √[(x₂ - x₁)² + (y₂ - y₁)²].", f"The differences are {a} and {b}, so distance = √({a * a} + {b * b}) = √{h * h} = {h}.", f"Adding {a} and {b} without squaring gives {a + b}, which is not the straight distance.")
    for x, y, u, v in ((2, 3, 8, 9), (-4, 6, 10, 2), (1, -5, 7, 11), (-3, -7, 5, 1), (0, 4, 12, -8), (6, 10, -2, 4)):
        mx, my = (x + u) // 2, (y + v) // 2
        right = f"({mx}, {my})"
        p(CO, "easy", f"The midpoint of the line segment joining ({x}, {y}) and ({u}, {v}) is:", right, three(right, f"({x + u}, {y + v})", f"({(u - x) // 2}, {(v - y) // 2})", f"({my}, {mx})", f"({mx + 1}, {my - 1})"), "Midpoint = ((x₁ + x₂)/2, (y₁ + y₂)/2).", f"x = ({x} + {u})/2 = {mx}, and y = ({y} + {v})/2 = {my}.".replace("+ -", "- "), "It is the average of the two points. Subtracting in place of adding is a common mistake.")
    for x, y, u, v in ((1, 2, 4, 11), (2, 5, 6, 3), (-1, 4, 3, 12), (0, 7, 5, 4), (3, 1, 9, 5), (-2, -3, 4, 9), (5, 8, 1, 6)):
        m = Fr(v - y, u - x)
        q(CO, "e", f"The slope of the line through ({x}, {y}) and ({u}, {v}) is:", m, [1 / m, -m, -1 / m, Fr(v + y, u + x) if u + x else m + 1], "Slope = (y₂ - y₁) / (x₂ - x₁).", f"= ({v} - {y}) / ({u} - {x}) = {v - y}/{u - x} = {fr(m)}.".replace("- -", "+ "), "The change in y is always on top. Turning the fraction upside down is the usual mistake.", fmt=fr, neg=True)
    for a, b, k in ((3, 4, 12), (2, 5, 20), (6, -2, 14), (5, 3, -9), (4, -1, 7), (1, 2, 10)):
        m = Fr(-a, b)
        line = f"{sg(a, 'x', True)}{sg(b, 'y')} = {k}"
        q(CO, "m", f"The slope of a line perpendicular to {line} is:", -1 / m, [m, 1 / m, -m, m * 2], f"Write the line as y = mx + c: its slope is -({a})/({b}) = {fr(m)}.", f"The product of the slopes of perpendicular lines is -1, so the required slope is {fr(-1 / m)}.", f"A parallel line would have the same slope, {fr(m)}.", fmt=fr, neg=True)
    for a, b, k in ((2, 3, 18), (5, 4, 40), (7, 2, 28), (3, 8, 24), (4, 9, 72)):
        q(CO, "e", f"The line {a}x + {b}y = {k} cuts the y-axis at the point (0, t). The value of t is:", Fr(k, b), [Fr(k, a), k, Fr(a, b), Fr(k, a + b)], "On the y-axis x is zero.", f"Put x = 0: {b}y = {k}, so y = {fr(Fr(k, b))}.", f"The line cuts the x-axis where y = 0, at x = {fr(Fr(k, a))}. Do not mix the two intercepts.", fmt=fr)
    for h, k, r in ((3, 4, 6), (2, -5, 7), (-1, 6, 4), (5, 2, 9), (-4, -3, 8), (7, -1, 5)):
        eq = f"x² + y²{sg(-2 * h, 'x')}{sg(-2 * k, 'y')}{sg(h * h + k * k - r * r)} = 0"
        q(CO, "h", f"The radius of the circle {eq} is:", r, [r * r, abs(h) + abs(k) + r, abs(h * h + k * k - r * r) or 3, 2 * r], "For x² + y² + 2gx + 2fy + c = 0, the centre is (-g, -f) and the radius is √(g² + f² - c).", f"Here g = {-h}, f = {-k} and c = {h * h + k * k - r * r}.", f"Radius = √({h * h} + {k * k} - ({h * h + k * k - r * r})) = √{r * r} = {r}.")
        right = f"({h}, {k})"
        p(CO, "medium", f"The centre of the circle (x{sg(-h)})² + (y{sg(-k)})² = {r * r + 1} is:", right, three(right, f"({-h}, {-k})", f"({k}, {h})", f"({h}, {-k})", f"({-h}, {k})"), "The circle (x - h)² + (y - k)² = r² has its centre at (h, k).", f"Comparing, h = {h} and k = {k}, so the centre is {right}.", "The signs inside the brackets are opposite to the coordinates of the centre.")
    for a, b, h, x, y, k in ((3, 4, 5, 2, 1, 10), (5, 12, 13, 1, 2, 10), (8, 6, 10, 3, 1, 20), (3, 4, 5, 5, 5, -5), (6, 8, 10, 2, 6, 0), (12, 5, 13, 4, 2, 7)):
        n = a * x + b * y + k
        q(CO, "h", f"The distance of the point ({x}, {y}) from the line {a}x + {b}y{sg(k)} = 0 is:", Fr(n, h), [n, Fr(n, a + b), Fr(n, h * h), Fr(abs(k), h) if k else n * 2], "Distance = |ax₁ + by₁ + c| / √(a² + b²).", f"Top = |{a * x} + {b * y}{sg(k)}| = {n}, and bottom = √({a * a} + {b * b}) = {h}.", f"Distance = {n}/{h} = {fr(Fr(n, h))}. It is measured along the perpendicular to the line.", fmt=fr)
    for x, y, u, v, s, t in ((0, 0, 6, 0, 0, 8), (1, 1, 7, 1, 1, 9), (2, 3, 8, 3, 5, 11), (0, 0, 4, 2, 2, 7), (-1, 2, 5, 2, 3, 12)):
        ar = Fr(abs(x * (v - t) + u * (t - y) + s * (y - v)), 2)
        q(CO, "h", f"The area of the triangle with vertices ({x}, {y}), ({u}, {v}) and ({s}, {t}) is:", ar, [ar * 2, ar / 2, ar + 6, ar + 2], "Area = ½ |x₁(y₂ - y₃) + x₂(y₃ - y₁) + x₃(y₁ - y₂)|.", f"The value inside is {ar * 2}, so the area = {ar * 2}/2 = {ar} square units.", "Forgetting the ½ gives double the area. If the result were zero, the three points would lie on one line.")
    for a in (2, 3, 5, 6, 7):
        right = f"({a}, 0)"
        p(CO, "medium", f"The focus of the parabola y² = {4 * a}x is:", right, [f"(0, {a})", f"({4 * a}, 0)", f"(-{a}, 0)"], "The parabola y² = 4ax has its focus at (a, 0).", f"Here 4a = {4 * a}, so a = {a} and the focus is {right}.", f"It opens to the right, and its directrix is the line x = -{a}.")
    for a, b, e in ((5, 4, 3), (5, 3, 4), (13, 12, 5), (10, 8, 6), (13, 5, 12)):
        q(CO, "h", f"The eccentricity of the ellipse x²/{a * a} + y²/{b * b} = 1 is:", Fr(e, a), [Fr(b, a), Fr(e, b) if e < b else Fr(b, a + b), Fr(e * e, a * a), Fr(a - b, a)], f"Here a = {a} and b = {b}, and c² = a² - b² = {a * a} - {b * b} = {e * e}, so c = {e}.", f"Eccentricity = c/a = {fr(Fr(e, a))}.", "For an ellipse it is always between 0 and 1; for a circle it is 0 and for a parabola it is 1.", fmt=fr)


def calculus(c):
    q, p = c.ask, c.pick
    for a, n, x in ((3, 2, 4), (2, 3, 2), (5, 2, 3), (1, 4, 2), (4, 3, 1), (6, 2, 5), (1, 5, 3), (7, 3, 2)):
        v = a * n * x ** (n - 1)
        up = {2: "²", 3: "³", 4: "⁴", 5: "⁵"}
        q(CAL, "m", f"If y = {sg(a, 'x', True)}{up[n]}, the value of dy/dx at x = {x} is:", v, [a * x**n, a * x ** (n - 1), a * n * x**n, a * n], "Power rule: the derivative of xⁿ is n times x to the power n - 1.", f"dy/dx = {a * n}x{up.get(n - 1, '')}.", f"At x = {x} it is {a * n} x {x ** (n - 1)} = {v}. The value of y itself at this point is {a * x**n}.")
    for f, right, wrong, why in (
        ("sin x", "cos x", ["-cos x", "-sin x", "tan x"], "The slope of sin x at 0 is 1, and cos 0 = 1, which agrees."),
        ("cos x", "-sin x", ["sin x", "-cos x", "sec x"], "The minus sign shows that cos x falls just after x = 0."),
        ("tan x", "sec² x", ["cot x", "sec x tan x", "-sec² x"], "It is found by the quotient rule on sin x / cos x, using sin²x + cos²x = 1."),
        ("ln x", "1/x", ["eˣ", "x", "-1/x²"], "The function is defined for x > 0, and its slope becomes smaller as x grows."),
        ("eˣ", "eˣ", ["x eˣ⁻¹", "ln x", "1/eˣ"], "This is the only basic function that is equal to its own derivative."),
        ("√x", "1/(2√x)", ["2√x", "1/√x", "-1/(2√x)"], "Write √x as x to the power 1/2 and use the power rule."),
        ("1/x", "-1/x²", ["1/x²", "ln x", "-1/x"], "Write 1/x as x to the power -1 and use the power rule."),
        ("sin 5x", "5 cos 5x", ["cos 5x", "-5 cos 5x", "5 sin 5x"], "By the chain rule, multiply by the derivative of the inside, which is 5."),
        ("e³ˣ", "3e³ˣ", ["e³ˣ", "3x e³ˣ", "e³ˣ/3"], "By the chain rule, multiply by the derivative of the power 3x, which is 3."),
    ):
        p(CAL, "medium", f"The derivative of {f} with respect to x is:" if f != "e³ˣ" else "If y = e³ˣ, then dy/dx is equal to:", right, wrong, f"d/dx ({f}) = {right}.", why, "Learn the basic derivatives by heart, because longer questions are made from them.")
    for a in (3, 4, 6, 7, 9, 10):
        q(CAL, "m", f"The limit of (x² - {a * a}) / (x - {a}) as x approaches {a} is:", 2 * a, [0, a, a * a, a + 2], f"Putting x = {a} directly gives 0/0, which has no fixed value, so simplify first.", f"x² - {a * a} = (x - {a})(x + {a}), so the fraction becomes x + {a}.", f"Now put x = {a}: the limit is {a} + {a} = {2 * a}.")
    for a, b in ((3, 1), (5, 2), (7, 4), (4, 3), (9, 5)):
        q(CAL, "m", f"The limit of sin {a}x / {b if b > 1 else ''}x as x approaches 0 is:", Fr(a, b), [1 if a != b else 0, Fr(b, a), 0, a * b if b > 1 else 2], "The basic limit is sin θ / θ = 1 as θ approaches 0 (θ in radians).", f"Write sin {a}x / {b if b > 1 else ''}x as (sin {a}x / {a}x) x {a}/{b}.", f"The first part tends to 1, so the limit is {fr(Fr(a, b))}.", fmt=fr, neg=False)
    for a, b, k, e in ((6, 5, 3, 1), (4, 7, 2, 9), (5, 2, 8, 3), (9, 1, 6, 4), (7, 3, 14, 5)):
        q(CAL, "m", f"The limit of ({a}x² + {b}) / ({k}x² + {e}) as x approaches infinity is:", Fr(a, k), [Fr(b, e), Fr(a + b, k + e), 0, Fr(k, a)], "Divide the top and the bottom by the highest power, x².", f"The terms {b}/x² and {e}/x² tend to 0, so only {a}/{k} remains.", f"The limit is {fr(Fr(a, k))}. When the highest powers are equal, take the ratio of their coefficients.", fmt=fr)
    for a, n, lo, hi in ((3, 2, 0, 2), (2, 1, 1, 4), (4, 3, 0, 2), (6, 2, 1, 3), (5, 4, 0, 1), (6, 1, 2, 5), (9, 2, 0, 3), (8, 3, 1, 2)):
        sup = {1: "", 2: "²", 3: "³", 4: "⁴"}[n]
        v = Fr(a, n + 1) * (hi ** (n + 1) - lo ** (n + 1))
        q(CAL, "h", f"The definite integral of {a}x{sup} from x = {lo} to x = {hi} is:", v, [a * (hi**n - lo**n), a * (hi ** (n + 1) - lo ** (n + 1)), v / 2, a * n * hi ** (n - 1)], f"Add 1 to the power and divide by the new power: the integral is {sg(a // (n + 1), "x", True)} to the power {n + 1}.", f"Upper limit: {fr(Fr(a, n + 1) * hi ** (n + 1))}. Lower limit: {fr(Fr(a, n + 1) * lo ** (n + 1))}.", f"Value = {fr(Fr(a, n + 1) * hi ** (n + 1))} - {fr(Fr(a, n + 1) * lo ** (n + 1))} = {fr(v)}. It is also the area under the curve.", fmt=fr)
    for a, b, k, x in ((1, 3, 2, 4), (2, -5, 1, 3), (3, 4, -7, 1), (1, -8, 6, 6), (4, 1, 9, 2)):
        v = 2 * a * x + b
        q(CAL, "m", f"The slope of the tangent to the curve y = {quad(a, b, k)} at x = {x} is:", v, [a * x * x + b * x + k, 2 * a * x, a * x + b, v + 3], "The slope of the tangent is the value of dy/dx at the point.", f"dy/dx = {2 * a}x{sg(b)}.", f"At x = {x}: {2 * a} x {x}{sg(b)} = {v}. The constant {k} disappears when we differentiate.", neg=True)
    for a, b, k in ((1, 6, 0), (1, 10, 3), (2, 12, 5), (1, 8, 7), (3, 18, 1)):
        x = b // (2 * a)
        v = -a * x * x + b * x + k
        q(CAL, "h", f"The maximum value of f(x) = {quad(-a, b, k)} is:", v, [x, k if k else 2 * x, b, v + a], f"f'(x) = -{2 * a}x + {b}, which is zero at x = {x}.", f"f''(x) = -{2 * a} is negative, so this point is a maximum.", f"f({x}) = {-a * x * x} + {b * x}{sg(k)} = {v}. The number {x} is only the place where it occurs.")
    for a, b, t in ((2, 3, 4), (3, 5, 2), (4, 1, 3), (5, 2, 6), (1, 9, 5)):
        q(CAL, "m", f"The distance of a body in metres after t seconds is s = {sg(a, 't²', True)} + {b}t. Its velocity at t = {t} s is:", 2 * a * t + b, [a * t * t + b * t, 2 * a, a * t + b, 2 * a * t], "Velocity is the derivative of distance with respect to time.", f"v = ds/dt = {2 * a}t + {b}.", f"At t = {t}: v = {2 * a * t} + {b} = {2 * a * t + b} m/s. The value {a * t * t + b * t} m is the distance covered.", fmt=lambda v: d(v) + " m/s")
    for a, b, t in ((1, 4, 3), (2, 6, 1), (3, 2, 2), (4, 5, 2), (1, 7, 5)):
        q(CAL, "h", f"A body moves so that s = {sg(a, 't³', True)} + {b}t metres. Its acceleration at t = {t} s is:", 6 * a * t, [3 * a * t * t + b, 3 * a * t, 6 * a, a * t**3 + b * t], "Acceleration is the second derivative of distance.", f"v = {3 * a}t² + {b}, and a = dv/dt = {6 * a}t.", f"At t = {t}: a = {6 * a} x {t} = {6 * a * t} m/s². The first derivative, {3 * a * t * t + b} m/s, is the velocity.", fmt=lambda v: d(v) + " m/s²")
    for f, right, wrong, why in (
        ("cos x", "sin x + C", ["-sin x + C", "cos x + C", "tan x + C"], "The derivative of sin x is cos x, so integration goes the other way."),
        ("sin x", "-cos x + C", ["cos x + C", "-sin x + C", "sec x + C"], "The derivative of -cos x is sin x, which explains the minus sign."),
        ("1/x (x > 0)", "ln x + C", ["-1/x² + C", "eˣ + C", "x + C"], "The power rule cannot be used for the power -1, because it would mean division by zero."),
        ("sec² x", "tan x + C", ["cot x + C", "sec x + C", "2 sec x + C"], "The derivative of tan x is sec² x."),
        ("e²ˣ", "e²ˣ/2 + C", ["2e²ˣ + C", "e²ˣ + C", "e²ˣ⁺¹ + C"], "Divide by the derivative of the power 2x, which is 2."),
        ("6x²", "2x³ + C", ["12x + C", "6x³ + C", "3x³ + C"], "Add 1 to the power and divide by the new power: 6x³/3 = 2x³."),
    ):
        p(CAL, "medium", f"The indefinite integral of {f} with respect to x is:", right, wrong, f"∫ {f} dx = {right}.", why, "C is the constant of integration. Check any integral by differentiating the answer.")


def m2(a, b, e, f):
    return f"[{a} {b}; {e} {f}]"


def matrices(c):
    q, p = c.ask, c.pick
    note = "(rows are separated by a semicolon)"
    for a, b, e, f in ((3, 2, 4, 5), (6, 1, 2, 4), (7, 3, 5, 2), (2, -1, 3, 4), (8, 5, 3, 2), (1, 6, -2, 3), (9, 4, 2, 1), (5, -3, 2, 6)):
        v = a * f - b * e
        q(MAT, "e", f"The determinant of the matrix {m2(a, b, e, f)} {note} is:", v, [a * f + b * e, b * e - a * f, a * b - e * f, a + f], "For [a b; c d] the determinant is ad - bc.", f"= ({a} x {f}) - ({b} x {e}) = {a * f} - ({b * e}) = {v}.", "Take the product of the main diagonal first and then subtract the other product. Adding them is a common mistake.", neg=True)
    for a, b, e, k in ((3, 6, 4, 8), (2, 5, 4, 10), (6, 9, 2, 3), (4, 7, 8, 14), (5, 10, 3, 6), (12, 8, 3, 2)):
        q(MAT, "m", f"For which value of x is the matrix {m2(a, b, e, 'x')} {note} singular?", k, [-k, a * b // e if a * b % e == 0 else k + 3, k + 1, a + e], "A matrix is singular when its determinant is zero.", f"{a}x - {b} x {e} = 0, so {a}x = {b * e}.", f"x = {b * e} / {a} = {k}. A singular matrix has no inverse. Here one row is a multiple of the other.")
    for m, n, r in ((2, 3, 4), (3, 2, 5), (4, 3, 1), (1, 4, 3), (5, 2, 2), (3, 4, 6)):
        right = f"{m} x {r}"
        p(MAT, "easy", f"Matrix A has order {m} x {n} and matrix B has order {n} x {r}. The order of AB is:", right, three(right, f"{n} x {n}", f"{r} x {m}", f"{m} x {n}", f"{n} x {r}", "AB is not possible"), f"AB is possible, because the number of columns of A ({n}) is equal to the number of rows of B ({n}).", f"The product has the rows of A and the columns of B, so its order is {right}.", "The inner numbers must match, and the outer numbers give the order of the product.")
    for (a, b, e, f), (g, h, i, j) in (((1, 2, 3, 4), (5, 6, 7, 8)), ((2, 1, 0, 3), (4, 5, 6, 1)), ((3, 2, 1, 5), (2, 4, 3, 1)), ((4, 1, 2, 2), (1, 3, 5, 2)), ((6, 2, 3, 1), (2, 1, 4, 3))):
        v = a * g + b * i
        q(MAT, "m", f"If A = {m2(a, b, e, f)} and B = {m2(g, h, i, j)} {note}, the entry in the first row and first column of AB is:", v, [a * g, a * g + b * h, a + g, (a + b) * (g + i)], "Multiply the first row of A by the first column of B, entry by entry, and add.", f"= {a} x {g} + {b} x {i} = {a * g} + {b * i} = {v}.", f"Multiplying only the matching entries ({a} x {g} = {a * g}) is not matrix multiplication.")
    for k, n, det in ((2, 2, 5), (3, 2, 4), (2, 3, 7), (5, 2, 3), (3, 3, 2), (4, 2, 6)):
        q(MAT, "h", f"A is a square matrix of order {n} with determinant {det}. The determinant of {k}A is:", k**n * det, [k * det, k + det, det**k if k**n * det != det**k else 1, k * n * det], "When a matrix of order n is multiplied by k, every row is multiplied by k, so |kA| = kⁿ|A|.", f"= {k} to the power {n} x {det} = {k**n} x {det} = {k**n * det}.", f"Multiplying the determinant by {k} only once gives {k * det}, which is the usual mistake.")
    for a, b in ((3, 5), (4, -2), (6, 7), (-3, 8), (9, 2)):
        q(MAT, "m", f"A and B are square matrices of the same order with |A| = {a} and |B| = {b}. The value of |AB| is:", a * b, [a + b, a - b, -a * b, a * b * 2], "The determinant of a product is the product of the determinants.", f"|AB| = |A| x |B| = {a} x {b} = {a * b}.".replace("x -", "x -"), f"There is no such rule for a sum: |A + B| is generally not equal to |A| + |B| = {a + b}.", neg=True)
    for a, b, e in ((2, 3, 5), (4, 1, 6), (3, 7, 2), (5, 4, 3), (8, 2, 5)):
        q(MAT, "e", f"The determinant of a diagonal matrix of order 3 with diagonal entries {a}, {b} and {e} is:", a * b * e, [a + b + e, a * b + e, a * b, 3 * (a + b + e)], "In a diagonal matrix all entries outside the main diagonal are zero.", f"The determinant is the product of the diagonal entries: {a} x {b} x {e} = {a * b * e}.", f"Their sum, {a + b + e}, is called the trace of the matrix and is a different thing.")
    for a, b, e, f in ((3, 5, 1, 2), (7, 4, 5, 3), (2, 3, 1, 2), (4, 7, 1, 2), (5, 8, 3, 5)):
        assert a * f - b * e == 1
        right = m2(f, -b, -e, a)
        p(MAT, "hard", f"The inverse of the matrix {m2(a, b, e, f)} {note} is:", right, three(right, m2(f, b, e, a), m2(-a, b, e, -f), m2(a, -b, -e, f), m2(a, e, b, f)), f"Determinant = {a} x {f} - {b} x {e} = 1, so the inverse exists.", "For [a b; c d], exchange a and d, change the signs of b and c, and divide by the determinant.", f"This gives {right}. Multiplying it by the given matrix gives the identity matrix.")
    for a, b, e, f in ((1, 4, 6, 9), (2, 7, 3, 8), (5, 0, 1, 4), (6, 2, 9, 3)):
        right = m2(a, e, b, f)
        p(MAT, "easy", f"The transpose of the matrix {m2(a, b, e, f)} {note} is:", right, [m2(f, b, e, a), m2(e, f, a, b), m2(b, a, f, e)], "In the transpose, rows are written as columns.", f"The first row ({a}, {b}) becomes the first column, and the second row ({e}, {f}) becomes the second column.", f"The result is {right}. The main diagonal does not change.")
    for text, right, wrong, *why in (
        ("A square matrix A is symmetric if:", "its transpose is equal to A", ["its transpose is equal to -A", "its determinant is zero", "all its entries are equal"], "In a symmetric matrix the entry in row i, column j equals the entry in row j, column i.", "So the two sides of the main diagonal are mirror images.", "If the transpose is equal to -A, the matrix is called skew-symmetric."),
        ("What are the diagonal entries of a skew-symmetric matrix?", "All zero", ["All one", "All equal but not zero", "Any numbers"], "In a skew-symmetric matrix every entry satisfies a(ij) = -a(ji).", "On the diagonal i = j, so a = -a, which gives 2a = 0.", "Hence every diagonal entry must be zero."),
        ("If two rows of a determinant are identical, its value is:", "0", ["1", "-1", "twice the value of a row"], "Exchanging two rows changes the sign of a determinant.", "If the two rows are the same, the exchange changes nothing, so D = -D.", "This is possible only when D = 0."),
        ("If two rows of a determinant are exchanged, its value:", "changes its sign", ["becomes zero", "is doubled", "does not change"], "Each exchange of two rows (or two columns) multiplies the determinant by -1.", "For example, |1 2; 3 4| = -2, while |3 4; 1 2| = 2.", "The size stays the same and only the sign changes."),
        ("Which statement about matrix multiplication is generally true?", "AB is not always equal to BA", ["AB is always equal to BA", "AB is defined for any two matrices", "AB = 0 means that A or B is zero"], "Matrix multiplication is generally not commutative.", "It is associative, so (AB)C = A(BC), and it is distributive over addition.", "Two matrices that are not zero can also have a zero product, unlike ordinary numbers."),
        ("The product of a matrix with its inverse is:", "the identity matrix", ["the zero matrix", "the same matrix", "its transpose"], "By definition A × A⁻¹ = A⁻¹ × A = I.", "The identity matrix has 1 on the main diagonal and 0 elsewhere.", "Only a square matrix with a determinant that is not zero has an inverse."),
        ("When does a system of linear equations AX = B have a unique solution for square A?", "When |A| is not zero", ["When |A| is zero", "When B is zero", "Always"], "If |A| is not zero, A⁻¹ exists and X = A⁻¹B.", "If |A| = 0, the system has either no solution or infinitely many.", "Cramer's rule also needs |A| to be different from zero, because it divides by it."),
        ("(AB)ᵗ, the transpose of a product, is equal to:", "BᵗAᵗ", ["AᵗBᵗ", "AB", "(BA)ᵗ"], "The transpose of a product is the product of the transposes in reverse order.", "The same reversal happens with inverses: (AB)⁻¹ = B⁻¹A⁻¹.", "Keeping the original order is the common mistake, and the orders of the matrices may not even fit."),
    ):
        p(MAT, "medium", text, right, wrong, *why)


def sequences(c):
    q = c.ask
    for a, df, n in ((3, 4, 10), (5, 6, 12), (7, 3, 20), (2, 9, 15), (20, -2, 8), (11, 5, 25), (50, -3, 11), (1, 7, 18)):
        v = a + (n - 1) * df
        q(SEQ, "e", f"The {n}th term of the arithmetic sequence {a}, {a + df}, {a + 2 * df}, ... is:", v, [a + n * df, n * df, a + (n - 2) * df, v + 1], f"First term a = {a}, and common difference d = {a + df} - {a} = {df}.", f"nth term = a + (n - 1)d = {a} + {n - 1} x ({df}).", f"= {a}{sg((n - 1) * df)} = {v}. Using n in place of n - 1 gives {a + n * df}, which is the next term.", neg=True)
    for a, df, n in ((2, 3, 10), (5, 5, 12), (1, 4, 20), (8, 2, 15), (3, 7, 8), (10, 6, 9), (4, 9, 14)):
        v = n * (2 * a + (n - 1) * df) // 2
        q(SEQ, "m", f"The sum of the first {n} terms of the arithmetic series {a} + {a + df} + {a + 2 * df} + ... is:", v, [2 * v, a + (n - 1) * df, v + a, n * (a + df)], "Sum = n/2 x [2a + (n - 1)d].", f"= {n}/2 x [{2 * a} + {n - 1} x {df}] = {n}/2 x {2 * a + (n - 1) * df}.", f"= {d(v)}. The last term is {a + (n - 1) * df}, so the sum is also n × (first + last) / 2.")
    for a, r, n in ((2, 3, 5), (5, 2, 7), (3, 4, 4), (7, 2, 6), (1, 5, 5), (4, 3, 6), (6, 2, 8)):
        v = a * r ** (n - 1)
        q(SEQ, "m", f"The {n}th term of the geometric sequence {a}, {a * r}, {a * r * r}, ... is:", v, [a * r**n, a + (n - 1) * r, a * r * (n - 1), a * r ** (n - 2)], f"First term a = {a}, and common ratio r = {a * r}/{a} = {r}.", "nth term = a × r to the power n - 1.", f"= {a} x {r} to the power {n - 1} = {a} x {d(r ** (n - 1))} = {d(v)}. The power is {n - 1}, not {n}.")
    for a, r, n in ((1, 2, 8), (3, 2, 6), (2, 3, 5), (5, 2, 5), (1, 4, 5), (4, 3, 4)):
        v = a * (r**n - 1) // (r - 1)
        q(SEQ, "h", f"The sum of the first {n} terms of the geometric series {a} + {a * r} + {a * r * r} + ... is:", v, [a * r ** (n - 1), a * r**n, v + 1, a * (r**n - 1) if r > 2 else v - 1], "Sum = a(rⁿ - 1) / (r - 1), when r is more than 1.", f"a = {a}, r = {r}, and r to the power {n} = {d(r**n)}.", f"Sum = {a} x ({d(r**n)} - 1) / {r - 1} = {d(v)}. The {n}th term alone is {d(a * r ** (n - 1))}.")
    for a, r in ((8, Fr(1, 2)), (9, Fr(1, 3)), (12, Fr(1, 4)), (6, Fr(2, 3)), (20, Fr(1, 5)), (10, Fr(3, 5)), (15, Fr(1, 6))):
        v = a / (1 - r)
        q(SEQ, "m", f"The sum of the infinite geometric series with first term {a} and common ratio {r} is:", v, [a / (1 + r), a * r / (1 - r), a * (1 - r), a / r], "When the ratio is between -1 and 1, the sum to infinity is a / (1 - r).", f"1 - r = 1 - {r} = {1 - r}.", f"Sum = {a} ÷ {1 - r} = {fr(v)}. If the ratio were 1 or more, the sum would have no limit.", fmt=fr)
    for a, b in ((12, 20), (7, 31), (15, 45), (18, 50), (9, 27)):
        q(SEQ, "e", f"The arithmetic mean between {a} and {b} is:", (a + b) // 2, [a + b, b - a, (b - a) // 2, (a + b) // 2 + 2], "The arithmetic mean of two numbers is half of their sum.", f"= ({a} + {b}) / 2 = {a + b} / 2 = {(a + b) // 2}.", f"The three numbers {a}, {(a + b) // 2}, {b} then form an arithmetic sequence with equal steps.")
    for a, b in ((4, 9), (2, 32), (3, 27), (5, 45), (8, 18), (6, 24)):
        g = isqrt(a * b)
        q(SEQ, "m", f"The positive geometric mean between {a} and {b} is:", g, [Fr(a + b, 2) if (a + b) % 2 == 0 else a + b, a * b, b - a, g + 2], "The geometric mean of two numbers is the square root of their product.", f"= √({a} x {b}) = √{a * b} = {g}.", f"Then {a}, {g}, {b} form a geometric sequence. The arithmetic mean, {d((a + b) / 2)}, is always at least as large.")
    for a, b, h in ((3, 6, 4), (6, 12, 8), (10, 15, 12), (20, 30, 24), (4, 12, 6)):
        q(SEQ, "h", f"The harmonic mean between {a} and {b} is:", h, [(a + b) / 2, h + 1, a * b / 2 if a * b / 2 != h else h + 3, h - 1], "Harmonic mean = 2ab / (a + b).", f"= 2 x {a} x {b} / ({a} + {b}) = {2 * a * b} / {a + b} = {h}.", f"The reciprocals of {a}, {h} and {b} form an arithmetic sequence. The harmonic mean is never more than the arithmetic mean, {d((a + b) / 2)}.")
    for a, df, n in ((4, 3, 17), (6, 5, 13), (9, 7, 21), (2, 8, 11), (15, 4, 26), (100, -6, 12)):
        v = a + (n - 1) * df
        q(SEQ, "m", f"Which term of the sequence {a}, {a + df}, {a + 2 * df}, ... is {v}?", n, [n - 1, n + 1, abs(v) // abs(df), n + 3], f"It is arithmetic with a = {a} and d = {df}.", f"{a} + (n - 1) x ({df}) = {v}, so (n - 1) = ({v} - {a}) / ({df}) = {n - 1}.", f"n = {n}. Forgetting to add 1 at the end gives {n - 1}.", fmt=lambda v: f"Term number {d(v)}")
    for n in (20, 30, 50, 100, 45):
        q(SEQ, "e", f"The sum of the first {n} natural numbers, 1 + 2 + 3 + ... + {n}, is:", n * (n + 1) // 2, [n * (n + 1), n * n // 2, n * (n - 1) // 2, n * n], "Sum of the first n natural numbers = n(n + 1)/2.", f"= {n} x {n + 1} / 2 = {d(n * (n + 1) // 2)}.", f"The idea is to pair the first and the last numbers: each pair adds up to {n + 1}.")
    for n in (5, 6, 8, 10, 12):
        v = n * (n + 1) * (2 * n + 1) // 6
        q(SEQ, "m", f"The sum of the squares of the first {n} natural numbers is:", v, [(n * (n + 1) // 2) ** 2, n * (n + 1) // 2, n * n, v + n], "Sum of squares = n(n + 1)(2n + 1)/6.", f"= {n} x {n + 1} x {2 * n + 1} / 6 = {d(n * (n + 1) * (2 * n + 1))} / 6 = {d(v)}.", f"The square of the sum, {d((n * (n + 1) // 2) ** 2)}, is a different quantity; it equals the sum of the cubes.")
    for n in (7, 9, 15, 25, 40):
        q(SEQ, "m", f"The sum of the first {n} odd numbers, 1 + 3 + 5 + ..., is:", n * n, [n * (n + 1), 2 * n - 1, n * (n + 1) // 2, n * n - 1], "The sum of the first n odd numbers is always n².", f"= {n}² = {d(n * n)}.", f"The last of these numbers is 2 x {n} - 1 = {2 * n - 1}, and {n} x (1 + {2 * n - 1}) / 2 also gives {d(n * n)}.")


def counting(c):
    q = c.ask
    for n, r in ((5, 2), (6, 3), (7, 2), (8, 3), (9, 2), (10, 3), (6, 4)):
        q(PC, "e", f"The value of {n}P{r} (permutations of {n} things taken {r} at a time) is:", perm(n, r), [comb(n, r), n * r, n**r, factorial(n)], "nPr = n! / (n - r)!, where the order of the things matters.", f"= {' x '.join(str(n - i) for i in range(r))} = {perm(n, r)}.", f"If the order did not matter, we would divide by {r}! and get {comb(n, r)}, which is the number of combinations.")
        q(PC, "e", f"The value of {n}C{r} (combinations of {n} things taken {r} at a time) is:", comb(n, r), [perm(n, r), n * r, comb(n, r) + n, n + r], "nCr = n! / [r!(n - r)!], where the order does not matter.", f"= ({' x '.join(str(n - i) for i in range(r))}) / ({' x '.join(str(i) for i in range(r, 0, -1))}) = {perm(n, r)} / {factorial(r)}.", f"= {comb(n, r)}. Without the division by {r}! we would get the number of permutations.")
    for w in ("PEN", "LAHORE", "TIGER", "BOOK", "PAPER", "LEVEL", "BANANA", "SUCCESS", "KARACHI", "MULTAN"):
        n = len(w)
        reps = {ch: w.count(ch) for ch in dict.fromkeys(w) if w.count(ch) > 1}
        v = factorial(n)
        for k in reps.values():
            v //= factorial(k)
        if reps:
            lines = [f"The word has {n} letters, but some are repeated: " + ", ".join(f"{ch} comes {k} times" for ch, k in reps.items()) + ".", f"Arrangements = {n}! / ({' x '.join(f'{k}!' for k in reps.values())}) = {d(factorial(n))} / {factorial(n) // v}.", f"= {d(v)}. We divide because exchanging equal letters does not give a new word."]
        else:
            lines = [f"The word has {n} different letters.", f"They can be arranged in {n}! = {' x '.join(str(i) for i in range(n, 0, -1))} = {d(v)} ways.", "The first place can be filled in as many ways as there are letters, the next in one way less, and so on."]
        q(PC, "h" if reps else "m", f"In how many different ways can the letters of the word {w} be arranged?", v, [factorial(n) if reps else factorial(n - 1), n * n, factorial(n) // 2 if v != factorial(n) // 2 else v // 2, 2**n], *lines)
    for m, w, a, b in ((5, 4, 2, 2), (6, 3, 3, 1), (7, 5, 2, 1), (4, 6, 2, 3), (8, 2, 3, 1), (5, 5, 3, 2)):
        v = comb(m, a) * comb(w, b)
        q(PC, "h", f"In how many ways can a committee of {a} men and {b} {'woman' if b == 1 else 'women'} be chosen from {m} men and {w} women?", v, [comb(m, a) + comb(w, b), comb(m + w, a + b), perm(m, a) * perm(w, b), v * 2], f"The men can be chosen in {m}C{a} = {comb(m, a)} ways, and the women in {w}C{b} = {comb(w, b)} ways.", f"Both choices are made together, so multiply: {comb(m, a)} x {comb(w, b)} = {v}.", "The order in a committee does not matter, so combinations are used. Adding the two numbers is a mistake.")
    for n in (8, 10, 12, 15, 20):
        q(PC, "m", f"Each of {n} people in a room shakes hands once with every other person. The number of handshakes is:", comb(n, 2), [n * (n - 1), n * n, n, n - 1], "Each handshake needs a group of two people, and the order does not matter.", f"Number = {n}C2 = {n} x {n - 1} / 2 = {comb(n, 2)}.", f"Without dividing by 2 we would count every handshake twice, which gives {n * (n - 1)}.")
    for n in (6, 7, 8, 9, 10, 12):
        v = n * (n - 3) // 2
        q(PC, "m", f"How many diagonals does a polygon with {n} sides have?", v, [comb(n, 2), n * (n - 3), n, v + 2], f"Lines joining any two of the {n} corners = {n}C2 = {comb(n, 2)}.", f"Of these, {n} are the sides of the polygon, so the diagonals are {comb(n, 2)} - {n} = {v}.", "The same result comes from the formula n(n - 3)/2.")
    for n in (4, 5, 6, 7, 8):
        q(PC, "m", f"In how many ways can {n} people be seated around a round table?", factorial(n - 1), [factorial(n), n * n, factorial(n - 1) // 2, n * (n - 1)], "Around a circle only the positions relative to each other matter.", f"So one person is fixed, and the other {n - 1} are arranged in {n - 1}! ways.", f"= {d(factorial(n - 1))}. In a straight row the answer would be {n}! = {d(factorial(n))}.")
    for digs, k in ((5, 3), (6, 2), (7, 3), (4, 3), (9, 2)):
        q(PC, "m", f"How many {k}-digit numbers can be formed from the digits 1 to {digs}, if no digit is repeated?", perm(digs, k), [digs**k, comb(digs, k), digs * k, perm(digs, k) + digs], f"The first place can be filled in {digs} ways, the next in {digs - 1} ways, and so on.", f"Numbers = {' x '.join(str(digs - i) for i in range(k))} = {perm(digs, k)}.", f"If digits could be repeated, the answer would be {digs} to the power {k} = {digs**k}.")
    for n, k in ((4, 2), (5, 3), (6, 2), (3, 2), (5, 1), (6, 3)):
        q(PC, "h", f"A fair coin is tossed {n} times. The probability of getting exactly {k} head{'s' if k > 1 else ''} is:", Fr(comb(n, k), 2**n), [Fr(k, n), Fr(1, 2**n), Fr(1, 2), Fr(comb(n, k), 2 ** (n + 1))], f"There are 2 to the power {n} = {2**n} equally likely results.", f"The {k} head{'s' if k > 1 else ''} can fall in any of the {n} tosses, which gives {n}C{k} = {comb(n, k)} ways.", f"Probability = {comb(n, k)}/{2**n} = {fr(Fr(comb(n, k), 2**n))}.", fmt=fr)
    for s in (7, 8, 5, 10, 4, 11):
        k = 6 - abs(7 - s)
        q(PC, "m", f"Two fair dice are thrown together. The probability that the total is {s} is:", Fr(k, 36), [Fr(s, 36), Fr(1, 11), Fr(1, 36), Fr(k + 1, 36)], "Two dice give 6 x 6 = 36 equally likely results.", f"A total of {s} comes in {k} ways: " + ", ".join(f"({i}, {s - i})" for i in range(1, 7) if 1 <= s - i <= 6) + ".", f"Probability = {k}/36" + (f" = {fr(Fr(k, 36))}." if gcd(k, 36) > 1 else "."), fmt=fr)
    for n, r in ((5, 2), (6, 3), (7, 2), (8, 4), (10, 3), (9, 2)):
        q(PC, "h", f"The coefficient of x to the power {r} in the expansion of (1 + x) to the power {n} is:", comb(n, r), [perm(n, r), n * r, comb(n, r - 1), n + r], "In the binomial expansion of (1 + x)ⁿ the coefficient of xʳ is nCr.", f"= {n}C{r} = {comb(n, r)}.", f"The whole expansion has {n + 1} terms, and the sum of all its coefficients is 2 to the power {n} = {d(2**n)}.")
    for a, b in ((3, 7), (4, 9), (5, 8), (2, 11), (6, 10)):
        q(PC, "m", f"If nC{a} = nC{b}, where n is a whole number, then n is:", a + b, [a * b, b - a, a + b + 1, b], "nCr = nC(n - r), because choosing r things is the same as leaving n - r things.", f"Since {a} and {b} are different, we must have n - {a} = {b}.", f"So n = {a} + {b} = {a + b}. For example, 10C3 = 10C7 = 120.")


def questions():
    c = Calc()
    for part in (algebra, functions, trig, coordinate, calculus, matrices, sequences, counting):
        part(c)
    # "x" is the unknown here, so multiplication is written with its own sign.
    for m in c.out:
        m.stem, m.right = times(m.stem), times(m.right)
        m.wrong, m.lines = [times(w) for w in m.wrong], [times(s) for s in m.lines]
    return c.out
