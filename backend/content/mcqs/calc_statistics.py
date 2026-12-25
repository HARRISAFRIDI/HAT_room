"""Statistics calculation questions; every answer is computed here."""

from fractions import Fraction as Fr
from math import comb, sqrt
from statistics import mean, median

from content.mcqs.calc import Calc, d, fr

A, P, X, S, R, H = (
    "Descriptive Statistics", "Probability", "Probability Distributions", "Sampling",
    "Correlation and Regression", "Hypothesis Testing",
)


def lst(v):
    return ", ".join(map(str, v))


def plus(v):
    return " + ".join(map(str, v))


def questions():
    c = Calc()
    q = c.ask
    for v in ([12, 15, 18, 21, 24], [7, 9, 4, 12, 8], [30, 42, 36, 28], [5, 11, 8, 14, 2, 20], [55, 60, 65, 72], [16, 9, 25, 10], [101, 99, 104, 96], [3, 8, 13, 6, 10]):
        m = mean(v)
        q(A, "e", f"Find the arithmetic mean of {lst(v)}.", m, [median(v), sum(v) / (len(v) + 1), sum(v) / (len(v) - 1), m + 1, m - 1],
          "Mean = Sum of values / Number of values.", f"Sum = {plus(v)} = {sum(v)}, and there are {len(v)} values.", f"Mean = {sum(v)} / {len(v)} = {d(m)}.", "A quick check: the mean must lie between the smallest and the largest value.")
    for v in ([9, 3, 14, 7, 11], [22, 15, 30, 18, 27, 20], [6, 2, 9, 4, 13, 8, 1], [45, 38, 52, 41], [17, 5, 12, 23, 8, 19], [100, 70, 85, 60, 95], [2, 7, 7, 1, 10, 4, 12, 5], [33, 29, 41, 25, 36, 30, 27]):
        s, m = sorted(v), median(v)
        mid = f"There are {len(v)} values, so the median is value number {(len(v) + 1) // 2}: {d(m)}." if len(v) % 2 else f"There are {len(v)} values, so the median is the average of the two middle ones: ({s[len(v) // 2 - 1]} + {s[len(v) // 2]}) / 2 = {d(m)}."
        q(A, "e", f"The median of {lst(v)} is:", m, [v[len(v) // 2], s[len(v) // 2], s[len(v) // 2 - 1], m + 1, m - 1, m + 2],
          f"First arrange the values in order: {lst(s)}.", mid, "Taking the middle value without arranging the data first is the usual mistake.")
    for v in ([4, 7, 7, 9, 4, 7, 2], [15, 12, 15, 18, 20, 12, 15], [3, 5, 5, 8, 9, 9, 9, 1], [21, 25, 21, 28, 21, 25], [6, 6, 10, 14, 10, 10], [40, 35, 40, 50, 35, 40, 45], [2, 3, 3, 3, 8, 8], [11, 13, 17, 13, 19, 13, 17]):
        m = max(set(v), key=v.count)
        others = sorted(set(v) - {m}, key=lambda x: -v.count(x))
        q(A, "e", f"What is the mode of {lst(v)}?", m, [*others, v.count(m)],
          "The mode is the value that occurs most often.", f"Here {m} occurs {v.count(m)} times, more than any other value.", f"So the mode is {m}. The answer is the value itself, not the number of times it occurs.")
    for v in ([2, 4, 6], [1, 5, 9], [3, 7, 7, 11], [10, 12, 14, 16, 18], [4, 4, 10], [5, 9, 13, 17], [2, 2, 8, 8], [1, 4, 7, 10, 13]):
        m = mean(v)
        dev = [x - m for x in v]
        ss = sum(x * x for x in dev)
        var = Fr(ss).limit_denominator() / len(v)
        q(A, "h", f"The variance of {lst(v)} (dividing by n) is:", var, [Fr(ss).limit_denominator() / (len(v) - 1), Fr(ss).limit_denominator(), var + 1, var + 2, var * 2],
          f"Mean = {sum(v)} / {len(v)} = {d(m)}.", f"Deviations from the mean: {', '.join(d(x) for x in dev)}.", f"Squares add up to {d(ss)}.", f"Variance = {d(ss)} / {len(v)} = {d(var) if var.denominator in (1, 2, 4, 5) else fr(var)}. Its square root would be the standard deviation.",
          fmt=lambda x: d(x) if Fr(x).limit_denominator().denominator in (1, 2, 4, 5) else fr(x))
    for m, s in ((50, 5), (80, 12), (40, 6), (200, 30), (25, 2), (60, 15), (120, 18), (75, 3)):
        q(A, "m", f"A data set has mean {m} and standard deviation {s}. Its coefficient of variation is:", s / m * 100, [m / s, s, 100 - s / m * 100, s / m * 100 + 5],
          "Coefficient of variation = (Standard deviation / Mean) x 100.", f"= ({s} / {m}) x 100 = {d(s / m * 100)}%.", "It shows the spread as a percentage of the mean, so it can be compared with other data.", fmt=lambda x: d(x) + "%")
    for n1, m1, n2, m2 in ((20, 50, 30, 60), (10, 40, 40, 45), (25, 72, 75, 80), (15, 30, 5, 50), (40, 65, 10, 70), (30, 55, 20, 45), (12, 20, 8, 25), (60, 58, 40, 63)):
        t = Fr(n1 * m1 + n2 * m2, n1 + n2)
        q(A, "h", f"A class of {n1} students has a mean of {m1} marks and another of {n2} students has a mean of {m2}. The mean of all the students together is:", t, [Fr(m1 + m2, 2), Fr(n1 * m2 + n2 * m1, n1 + n2), t + 1, t - 1],
          f"Total marks of the first class = {n1} x {m1} = {n1 * m1:,}.", f"Total marks of the second class = {n2} x {m2} = {n2 * m2:,}.", f"Combined mean = {n1 * m1 + n2 * m2:,} / {n1 + n2} = {d(t)}.", "The simple average of the two means would be right only if both classes had the same number of students.")
    for p0, p1 in ((40, 50), (80, 100), (25, 40), (60, 75), (200, 230), (50, 45), (120, 150), (16, 20)):
        i = p1 / p0 * 100
        q(A, "m", f"The price of an item was Rs. {p0} in the base year and is Rs. {p1} now. The price relative is:", i, [p0 / p1 * 100, p1 - p0, 100 + p1 - p0, i + 10],
          "Price relative = (Current price / Base price) x 100.", f"= ({p1} / {p0}) x 100 = {d(i)}.", f"It shows that the price has {'risen' if i > 100 else 'fallen'} by {d(abs(i - 100))}% since the base year.")
    for me, md in ((30, 28), (45, 46), (20, 22), (52, 50), (18, 17), (64, 60), (35, 38), (70, 72)):
        mo = 3 * md - 2 * me
        q(A, "h", f"In a moderately skewed distribution the mean is {me} and the median is {md}. The mode is approximately:", mo, [3 * me - 2 * md, (me + md) / 2, mo + 2, 2 * md - me],
          "Use the empirical relation: Mode = 3 Median - 2 Mean.", f"= 3 x {md} - 2 x {me} = {3 * md} - {2 * me} = {mo}.", f"The mean is {'larger' if me > md else 'smaller'} than the median, so the distribution has {'positive' if me > md else 'negative'} skewness.")
    for a, b in ((2, 8), (4, 25), (3, 12), (5, 20), (9, 16), (1, 49), (6, 24), (10, 40)):
        g = int(sqrt(a * b))
        q(A, "m", f"The geometric mean of {a} and {b} is:", g, [(a + b) / 2, a * b, Fr(2 * a * b, a + b), g + 1, g + 2],
          "The geometric mean of two numbers is the square root of their product.", f"Product = {a} x {b} = {a * b}.", f"Geometric mean = square root of {a * b} = {g}.", f"It is smaller than the arithmetic mean, {d((a + b) / 2)}, as expected for unequal positive values.")
    # ------------------------------------------------------------------ probability
    for r, b, g in ((3, 5, 2), (4, 6, 5), (7, 3, 10), (2, 6, 4), (5, 5, 8), (9, 6, 3), (1, 4, 7), (8, 4, 12)):
        t = r + b + g
        q(P, "e", f"A bag has {r} red, {b} blue and {g} green balls. One ball is drawn at random. The probability that it is red is:", Fr(r, t), [Fr(r, b + g) if r < b + g else None, Fr(b, t), Fr(1, r) if r > 1 else None, 1 - Fr(r, t)],
          f"Total balls = {r} + {b} + {g} = {t}.", f"There are {r} red balls, so there are {r} favourable outcomes.", f"P(red) = {r}/{t}" + (f" = {fr(Fr(r, t))}." if fr(Fr(r, t)) != f"{r}/{t}" else "."), "Always divide by the total, including the red balls themselves.", fmt=fr)
    for r, b in ((4, 6), (3, 7), (5, 4), (6, 2), (5, 10), (3, 3), (7, 5), (8, 4)):
        t = r + b
        a = Fr(r * (r - 1), t * (t - 1))
        q(P, "h", f"A box has {r} red and {b} black pens. Two pens are taken out at random without replacement. The probability that both are red is:", a, [Fr(r * r, t * t), Fr(r, t), Fr(2 * r, t) if 2 * r < t else None, Fr(r - 1, t - 1)],
          f"First pen: P(red) = {r}/{t}.", f"It is not put back, so {r - 1} red pens are left among {t - 1}: P(second red) = {r - 1}/{t - 1}.", f"P(both red) = {r}/{t} x {r - 1}/{t - 1} = {fr(a)}.", f"Using {r}/{t} twice would be right only if the first pen were put back.", fmt=fr)
    for s in range(3, 11):
        k = 6 - abs(s - 7)
        q(P, "m", f"Two fair dice are thrown. The probability that the sum is {s} is:", Fr(k, 36), [Fr(1, 11), Fr(k + 1, 36), Fr(k - 1, 36), Fr(k, 12) if k < 12 else None],
          "Two dice give 6 x 6 = 36 equally likely results.", f"The pairs with sum {s} are: " + ", ".join(f"({i}, {s - i})" for i in range(1, 7) if 1 <= s - i <= 6) + ".", f"There are {k} such pairs, so the probability is {k}/36" + (f" = {fr(Fr(k, 36))}." if fr(Fr(k, 36)) != f"{k}/36" else "."), fmt=fr)
    for name, k, why in (("a king", 4, "There are 4 kings, one in each suit"), ("a heart", 13, "Each of the 4 suits has 13 cards"), ("a red card", 26, "Hearts and diamonds are red: 13 + 13 = 26 cards"), ("a face card", 12, "Each suit has a king, a queen and a jack: 4 x 3 = 12 cards"), ("a red queen", 2, "Only the queens of hearts and diamonds are red"), ("a king or a queen", 8, "There are 4 kings and 4 queens"), ("a king or a heart", 16, "There are 4 kings and 13 hearts, but the king of hearts is counted twice: 4 + 13 - 1 = 16"), ("not an ace", 48, "There are 4 aces, so 52 - 4 = 48 cards are not aces")):
        q(P, "m", f"One card is drawn from a well-shuffled pack of 52 cards. The probability that it is {name} is:", Fr(k, 52), [Fr(k + 1, 52), Fr(k, 26) if k < 26 else Fr(1, 4), Fr(1, 52), Fr(17, 52), Fr(1, 13)],
          "A pack has 52 cards, all equally likely to be drawn.", why + ".", f"Probability = Favourable cards / Total cards = {k}/52" + (f" = {fr(Fr(k, 52))}." if fr(Fr(k, 52)) != f"{k}/52" else "."), fmt=fr)
    for a, b, both in ((Fr(1, 2), Fr(1, 3), Fr(1, 6)), (Fr(2, 5), Fr(3, 10), Fr(1, 10)), (Fr(1, 4), Fr(1, 2), Fr(1, 8)), (Fr(3, 8), Fr(1, 4), Fr(1, 8)), (Fr(1, 2), Fr(2, 5), Fr(1, 5)), (Fr(3, 5), Fr(1, 5), Fr(1, 10)), (Fr(4, 9), Fr(1, 3), Fr(1, 9)), (Fr(5, 12), Fr(1, 3), Fr(1, 4))):
        u = a + b - both
        q(P, "m", f"If P(A) = {a}, P(B) = {b} and P(A and B) = {both}, then P(A or B) is:", u, [a + b if a + b < 1 else None, a * b, a + b + both if a + b + both < 1 else None, 1 - u],
          "The addition rule is P(A or B) = P(A) + P(B) - P(A and B).", f"= {a} + {b} - {both} = {u}.", "P(A and B) is subtracted because outcomes common to both events were counted twice.", fmt=fr)
    for n in range(2, 7):
        a = 1 - Fr(1, 2**n)
        q(P, "h", f"A fair coin is tossed {n} times. The probability of getting at least one head is:", a, [Fr(1, 2**n), Fr(1, 2), Fr(n, 2**n) if Fr(n, 2**n) != a else None, Fr(n, n + 1)],
          "It is easier to find the opposite event first: no head at all.", f"P(all tails) = (1/2) to the power {n} = 1/{2**n}.", f"P(at least one head) = 1 - 1/{2**n} = {a}.", fmt=fr)
    for x, y in ((3, 2), (5, 3), (1, 4), (7, 5), (2, 7)):
        q(P, "m", f"The odds in favour of an event are {x} : {y}. The probability of the event is:", Fr(x, x + y), [Fr(min(x, y), max(x, y)), Fr(y, x + y), Fr(1, x + y)],
          f"Odds of {x} : {y} mean {x} favourable chances against {y} unfavourable ones.", f"Total chances = {x} + {y} = {x + y}.", f"Probability = {x}/{x + y}. Odds compare the parts with each other, while probability compares a part with the total.", fmt=fr)
    # ------------------------------------------------------------------ distributions
    for n, p in ((20, 0.4), (50, 0.2), (100, 0.3), (10, 0.5), (200, 0.1), (25, 0.6), (80, 0.25), (40, 0.7)):
        q(X, "e", f"A binomial distribution has n = {n} and p = {p}. Its mean is:", n * p, [n * p * (1 - p), n * (1 - p), n / p, n * p + 2],
          "The mean of a binomial distribution is np.", f"= {n} x {p} = {d(n * p)}.", f"This is the average number of successes to expect in {n} trials.", "The variance would be npq, which is smaller.")
        q(X, "m", f"A binomial distribution has n = {n} and p = {p}. Its variance is:", n * p * (1 - p), [n * p, n * (1 - p), n * p * p, n * p * (1 - p) + 1],
          f"The variance is npq, where q = 1 - p = {d(1 - p)}.", f"= {n} x {p} x {d(1 - p)} = {d(n * p * (1 - p))}.", f"The mean np = {d(n * p)} is larger than the variance, as always in a binomial distribution.")
    for n, k in ((4, 2), (5, 3), (3, 1), (6, 3), (5, 2), (4, 3), (6, 2), (7, 3)):
        a = Fr(comb(n, k), 2**n)
        q(X, "h", f"A fair coin is tossed {n} times. The probability of exactly {k} head{'s' if k > 1 else ''} is:", a, [Fr(k, n), Fr(1, 2**n), Fr(comb(n, k) + 1, 2**n), Fr(k, 2**n)],
          "Use the binomial formula with p = q = 1/2.", f"Number of ways to place {k} head{'s' if k > 1 else ''} in {n} tosses = {n}C{k} = {comb(n, k)}.", f"Total outcomes = 2 to the power {n} = {2**n}.", f"Probability = {comb(n, k)}/{2**n}" + (f" = {a}." if str(a) != f"{comb(n, k)}/{2**n}" else "."), fmt=fr)
    for x, m, s in ((65, 50, 10), (72, 60, 8), (40, 52, 6), (110, 100, 5), (31, 25, 4), (18, 30, 8), (95, 80, 12), (44, 50, 3)):
        z = (x - m) / s
        q(X, "m", f"A normal distribution has mean {m} and standard deviation {s}. The z-score of x = {x} is:", z, [-z, x - m, (x + m) / s, z + 1, z - 1],
          "z = (x - mean) / standard deviation.", f"= ({x} - {m}) / {s} = {x - m} / {s} = {d(z)}.", f"The value lies {d(abs(z))} standard deviations {'above' if z > 0 else 'below'} the mean. A negative z always means a value below the mean.", neg=True)
    for vals, ps in (((0, 1, 2), (0.2, 0.5, 0.3)), ((1, 2, 3), (0.1, 0.6, 0.3)), ((0, 1, 2, 3), (0.1, 0.4, 0.3, 0.2)), ((2, 4, 6), (0.5, 0.3, 0.2)), ((0, 5, 10), (0.6, 0.3, 0.1)), ((1, 3, 5), (0.3, 0.4, 0.3)), ((10, 20, 30), (0.2, 0.5, 0.3)), ((0, 2, 4), (0.25, 0.5, 0.25))):
        e = sum(v * p for v, p in zip(vals, ps, strict=True))
        q(X, "h", f"A random variable takes the values {lst(vals)} with probabilities {lst(ps)} respectively. Its expected value is:", e, [sum(vals) / len(vals), e / len(vals), e + 0.5, e - 0.2, e + 1],
          "Expected value E(X) = Sum of (value x probability).", "= " + " + ".join(f"{v} x {p}" for v, p in zip(vals, ps, strict=True)) + ".", f"= {d(e)}.", "It is a weighted average, so the values are not simply added and divided by their number.")
    # ------------------------------------------------------------------ sampling
    for s, n in ((20, 25), (12, 36), (50, 100), (15, 9), (8, 16), (30, 225), (42, 49), (18, 81)):
        q(S, "m", f"The population standard deviation is {s} and the sample size is {n}. The standard error of the mean is:", s / sqrt(n), [s / n, s, sqrt(n), s * sqrt(n), s / sqrt(n) + 1],
          "Standard error of the mean = sigma / square root of n.", f"= {s} / {int(sqrt(n))} = {d(s / sqrt(n)) if abs(s / sqrt(n) * 10000 % 1) < 1e-6 else round(s / sqrt(n), 2)}.", f"Dividing by {n} itself, instead of its square root, is the usual mistake.")
    for m, s, n in ((50, 10, 100), (72, 12, 36), (200, 20, 25), (30, 6, 144), (85, 15, 225), (120, 16, 64), (64, 9, 81), (45, 14, 49)):
        e = 1.96 * s / sqrt(n)
        c.pick(S, "hard", f"A sample of {n} gives a mean of {m}. The population standard deviation is {s}. The 95% confidence interval for the mean is:", f"{d(m - e)} to {d(m + e)}",
               [f"{d(m - 1.96 * s)} to {d(m + 1.96 * s)}", f"{d(m - 2 * e)} to {d(m + 2 * e)}", f"{d(m - e / 2)} to {d(m + e / 2)}"],
               f"Standard error = {s} / square root of {n} = {d(s / sqrt(n))}.", f"For 95% confidence z = 1.96, so the margin = 1.96 x {d(s / sqrt(n))} = {d(e)}.", f"Interval = {m} - {d(e)} to {m} + {d(e)}.", "Using the standard deviation in place of the standard error makes the interval far too wide.")
    for N, n in ((1000, 50), (600, 30), (450, 90), (2400, 120), (800, 100), (360, 24)):
        q(S, "e", f"A systematic sample of {n} is to be taken from a list of {N:,} names. The sampling interval k is:", N / n, [n, N - n, N / n + 5, N / n * 2],
          "In systematic sampling k = Population size / Sample size.", f"= {N:,} / {n} = {d(N / n)}.", f"A random start is chosen between 1 and {d(N / n)}, and then every {d(N / n)}th name is taken.")
    for tot, st, n in ((1000, 400, 50), (600, 150, 80), (500, 200, 60), (1200, 300, 100), (900, 360, 50), (800, 320, 40)):
        q(S, "m", f"A school of {tot:,} students has {st} girls. A stratified sample of {n} with proportional allocation should include how many girls?", st * n / tot, [n / 2, n - st * n / tot, st / n, st * n / tot + 4],
          "In proportional allocation each group has the same share in the sample as in the population.", f"Share of girls = {st} / {tot:,} = {d(st / tot)}.", f"Girls in the sample = {d(st / tot)} x {n} = {d(st * n / tot)}.")
    # ------------------------------------------------------------------ correlation
    for a, b in ((0.8, 0.45), (0.9, 0.4), (1.6, 0.4), (0.5, 0.5), (1.2, 0.3), (0.2, 0.8), (2, 0.32), (1.25, 0.2)):
        r = sqrt(a * b)
        q(R, "h", f"The two regression coefficients are {d(a)} and {d(b)}. The coefficient of correlation is:", round(r, 6), [a * b, (a + b) / 2, r / 2, r + 0.1],
          "r = square root of the product of the two regression coefficients.", f"Product = {d(a)} x {d(b)} = {d(a * b)}.", f"r = square root of {d(a * b)} = {d(round(r, 6))}.", "Both coefficients are positive, so r is positive as well.")
    for a, b, x in ((5, 2, 10), (12, 0.5, 40), (3, 1.5, 8), (20, -2, 6), (100, -3, 15), (8, 4, 2.5), (1.5, 0.8, 20), (30, 1.2, 25)):
        y = a + b * x
        t = f"y = {d(a)} {'+' if b > 0 else '-'} {d(abs(b))}x"
        q(R, "e", f"The regression line is {t}. The estimated value of y when x = {d(x)} is:", y, [a + abs(b) * x if b < 0 else a * x + b, (a + b) * x, b * x if b > 0 else abs(b * x), y + 5],
          f"Put the given value x = {d(x)} in the equation of the regression line.", f"y = {d(a)} {'+' if b > 0 else '-'} {d(abs(b))} x {d(x)} = {d(a)} {'+' if b > 0 else '-'} {d(abs(b) * x)} = {d(y)}.", f"The slope is {d(b)}, so y {'rises' if b > 0 else 'falls'} by {d(abs(b))} for every unit increase in x.")
    for r, sx, sy in ((0.6, 4, 10), (0.8, 5, 8), (0.5, 2, 6), (-0.4, 5, 15), (0.9, 6, 12), (-0.7, 10, 20), (0.3, 3, 9), (0.75, 4, 8)):
        q(R, "h", f"If r = {r}, the standard deviation of x is {sx} and that of y is {sy}, the regression coefficient of y on x is:", r * sy / sx, [round(r * sx / sy, 2), r * sx * sy, -r * sy / sx, r * sy / sx + 0.5],
          "The regression coefficient of y on x is byx = r x (standard deviation of y / standard deviation of x).", f"= {r} x {sy} / {sx} = {d(r * sy / sx)}.", f"It has the same sign as r, so it is {'positive' if r > 0 else 'negative'}.", "For x on y the ratio is turned upside down.", neg=True)
    for cov, sx, sy in ((12, 4, 5), (-18, 6, 4), (24, 5, 8), (30, 10, 6), (-21, 7, 5), (9, 3, 6), (40, 8, 10), (-16, 8, 4)):
        r = cov / (sx * sy)
        q(R, "h", f"The covariance of x and y is {cov}. Their standard deviations are {sx} and {sy}. The correlation coefficient is:", r, [-r, round(cov / (sx + sy) / 10, 2), r / 2, r + 0.1 if r < 0.9 else r - 0.1],
          "r = Covariance / (standard deviation of x times standard deviation of y).", f"= {cov} / ({sx} x {sy}) = {cov} / {sx * sy} = {d(r)}.", f"The result lies between -1 and +1, as it must, and shows a {'positive' if r > 0 else 'negative'} relationship.", neg=True)
    # ------------------------------------------------------------------ testing
    for xb, mu, s, n in ((52, 50, 10, 100), (74, 70, 12, 36), (48, 50, 8, 64), (105, 100, 15, 81), (27, 30, 9, 144), (210, 200, 40, 64), (61, 60, 5, 25), (33, 36, 10, 25)):
        z = (xb - mu) / (s / sqrt(n))
        q(H, "h", f"H0 says that the mean is {mu}. A sample of {n} gives a mean of {xb}, and the population standard deviation is {s}. The value of z is:", z, [(xb - mu) / s, -z, z * 2, z / 2],
          "z = (Sample mean - Hypothesised mean) / Standard error.", f"Standard error = {s} / square root of {n} = {s} / {int(sqrt(n))}.", f"z = ({xb} - {mu}) / ({s} / {int(sqrt(n))}) = {d(z)}.", f"At the 5% level (two-tailed) the critical value is 1.96, so H0 is {'rejected' if abs(z) > 1.96 else 'not rejected'}.", neg=True)
    for z, tail, crit in ((2.4, "two", 1.96), (1.5, "two", 1.96), (-2.1, "two", 1.96), (-1.2, "two", 1.96), (1.8, "right", 1.645), (1.4, "right", 1.645), (3.1, "two", 1.96), (0.7, "right", 1.645)):
        rej = abs(z) > crit if tail == "two" else z > crit
        c.pick(H, "medium", f"In a {tail}-tailed z-test at the 5% level the calculated value of z is {z}. The decision is to:", "reject H0" if rej else "not reject H0",
               ["not reject H0" if rej else "reject H0", "reject H1 as impossible", "increase alpha and test again"],
               f"The critical value for a {tail}-tailed test at 5% is {crit}" + (" on either side." if tail == "two" else "."),
               f"The calculated value {z} {'falls in the rejection region' if rej else 'falls in the acceptance region'}, since {abs(z) if tail == 'two' else z} is {'greater' if rej else 'less'} than {crit}.",
               "So there is " + ("enough" if rej else "not enough") + " evidence against H0 at the 5% level.")
    for r, k in ((2, 2), (3, 3), (2, 5), (4, 3), (5, 4), (2, 3), (4, 6), (3, 5)):
        q(H, "m", f"A chi-square test uses a table with {r} rows and {k} columns. The degrees of freedom are:", (r - 1) * (k - 1), [r * k, r + k - 1, r * k - 1, r + k - 2, r + k],
          "Degrees of freedom = (rows - 1) x (columns - 1).", f"= ({r} - 1) x ({k} - 1) = {(r - 1) * (k - 1)}.", "One is taken from each side, because the last value in every row and column is fixed by the totals.")
    for beta in (0.2, 0.1, 0.35, 0.05, 0.25, 0.15):
        q(H, "m", f"The probability of a type II error of a test is {beta}. The power of the test is:", 1 - beta, [beta, beta / 2, 1 - beta / 2, 1 - beta - 0.05],
          "Power = 1 - beta, where beta is the probability of a type II error.", f"= 1 - {beta} = {d(1 - beta)}.", "It is the chance of correctly rejecting a false null hypothesis, so a high value is good.")
    for a, b in ((10, 20), (15, 25), (30, 45), (100, 150), (5, 12), (60, 74)):
        q(A, "e", f"The class mark (midpoint) of the class interval {a} to {b} is:", (a + b) / 2, [b - a, a + b, (b - a) / 2, b],
          "Class mark = (Lower limit + Upper limit) / 2.", f"= ({a} + {b}) / 2 = {a + b} / 2 = {d((a + b) / 2)}.", "Subtracting the limits would give the width of the class, not its midpoint.")
    for x, w in (((60, 80), (3, 2)), ((70, 50, 90), (4, 3, 3)), ((85, 65), (1, 3)), ((40, 60, 75), (2, 4, 4)), ((90, 70, 50), (5, 3, 2)), ((55, 75), (3, 7))):
        t = sum(i * j for i, j in zip(x, w, strict=True))
        q(A, "m", f"The marks {lst(x)} have weights {lst(w)} respectively. The weighted mean is:", t / sum(w), [t / len(w) if t / len(w) < 200 else None, sum(x) / len(x), t / sum(w) + 2, t / sum(w) - 3],
          "Weighted mean = Sum of (weight x value) / Sum of weights.", "Sum of products = " + " + ".join(f"{j} x {i}" for i, j in zip(x, w, strict=True)) + f" = {t}.", f"Weighted mean = {t} / {sum(w)} = {d(t / sum(w))}.", "Values with larger weights pull the mean towards themselves.", fmt=lambda v: d(v, 2))
    for m, v in ((12, 3), (20, 16), (6, 4), (15, 10), (8, 4), (30, 21)):
        pp = 1 - Fr(v, m)
        q(X, "h", f"A binomial distribution has mean {m} and variance {v}. The probability of success p is:", pp, [Fr(v, m), pp / 2, 1 - pp / 2],
          f"Mean = np = {m} and variance = npq = {v}.", f"Dividing, q = npq / np = {v}/{m}" + (f" = {Fr(v, m)}." if str(Fr(v, m)) != f"{v}/{m}" else "."), f"So p = 1 - q = 1 - {Fr(v, m)} = {pp}.", f"The number of trials is then n = {m} / ({pp}) = {m / pp}.", fmt=fr)
    for n1, n2 in ((8, 10), (12, 15), (6, 9), (20, 14), (11, 11), (16, 7)):
        q(H, "h", f"Two independent samples of sizes {n1} and {n2} are used to compare two means by the t-test with equal variances. The degrees of freedom are:", n1 + n2 - 2, [n1 + n2, n1 + n2 - 1, min(n1, n2) - 1],
          "One degree of freedom is lost in each sample, because each sample mean must be estimated.", f"Degrees of freedom = n1 + n2 - 2 = {n1} + {n2} - 2 = {n1 + n2 - 2}.", "For a single sample it would be n - 1.")
    for q1, q3 in ((20, 44), (15, 39), (52, 70), (8, 21), (110, 150), (33, 60)):
        q(A, "m", f"The lower quartile of a data set is {q1} and the upper quartile is {q3}. The quartile deviation is:", (q3 - q1) / 2, [q3 - q1, (q3 + q1) / 2, q3 + q1],
          "Quartile deviation = (Q3 - Q1) / 2.", f"= ({q3} - {q1}) / 2 = {q3 - q1} / 2 = {d((q3 - q1) / 2)}.", "It is half of the interquartile range and is not affected by extreme values.")
    for sig, e in ((10, 1.96), (20, 3.92), (15, 2.94), (5, 0.98), (25, 4.9), (8, 1.96)):
        n = round((1.96 * sig / e) ** 2)
        q(S, "h", f"The population standard deviation is {sig}. What sample size is needed to estimate the mean within {e} units with 95% confidence (z = 1.96)?", n, [round(1.96 * sig / e), n * 2, n // 2, n + 10],
          "Sample size n = (z x sigma / e) squared, where e is the allowed error.", f"= (1.96 x {sig} / {e}) squared = {round(1.96 * sig / e)} squared.", f"= {n}. Forgetting to square the value is a common mistake.")
    return c.out
