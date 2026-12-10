from content.builder import Lesson, Topic

S = "quantitative"

LESSONS = [
    Lesson(
        S,
        "Numbers and the laws of arithmetic",
        "Types of numbers, the named laws of arithmetic, scientific notation and last-digit cycles.",
        [
            Topic(
                "Types of numbers",
                concept="Every number belongs to a family, and the families sit inside each other like boxes.",
                definition="**Rational number**: can be written as p/q with integers p, q and q ≠ 0. **Irrational number**: cannot be, e.g. √2, π.",
                explain=[
                    [
                        "**Natural**: 1, 2, 3, …   **Whole**: 0, 1, 2, …   **Integers**: …, −2, −1, 0, 1, 2, …",
                        "**Rational**: fractions, terminating decimals (0.25) and recurring decimals (0.333…)",
                        "**Irrational**: non-terminating, non-recurring decimals (√3, π)",
                        "**Prime**: exactly two factors (2, 3, 5, 7). 1 is neither prime nor composite; 2 is the only even prime",
                    ],
                ],
                formula="Natural ⊂ Whole ⊂ Integers ⊂ Rational ⊂ Real",
                example=(
                    "16/3 is a ______ number. (natural / irrational / rational / prime)",
                    "It is a fraction of two integers with a non-zero denominator, so it is rational.",
                ),
                tip=(
                    "√ of a perfect square is rational: √49 = 7. Only non-square roots are irrational.",
                    "مکمل مربع کا جذر ناطق ہوتا ہے۔",
                ),
                remember="Recurring decimals are rational; π and √2 are not.",
                analogy="Number families are like Russian dolls: every natural number is also whole, integer, rational and real.",
            ),
            Topic(
                "Laws of arithmetic",
                concept="HAT gives a small equation and asks which law it shows. Match the pattern to the name.",
                explain=[
                    [
                        "**Commutative**: order can change. a + b = b + a, ab = ba",
                        "**Associative**: grouping can change. (a + b) + c = a + (b + c)",
                        "**Distributive**: multiplication spreads over + or −. c(p + s) = cp + cs, (p − n)q = pq − nq",
                        "**Additive identity**: a + 0 = a.  **Multiplicative identity**: a × 1 = a",
                        "**Additive inverse**: a + (−a) = 0.  **Multiplicative inverse**: a × 1/a = 1",
                    ],
                ],
                example=(
                    "q + a = a + q is called the ______ property.",
                    "Only the order of the two terms changed, so it is the commutative property of addition.",
                ),
                tip=(
                    "Brackets opened over + or − → distributive. Only order swapped → commutative.",
                    "صرف ترتیب بدلے تو commutative، قوسین کھلیں تو distributive۔",
                ),
                remember="Identity keeps the number the same (+0, ×1). Inverse brings it to the identity (0 or 1).",
                analogy="Commutative is like swapping seats; associative is like changing who sits in which group.",
            ),
            Topic(
                "Scientific notation and last digits",
                concept="Scientific notation writes any number as one digit before the point times a power of 10.",
                definition="**Scientific notation**: a × 10ⁿ with 1 ≤ a < 10.",
                explain=[
                    "Moving the decimal point right makes the power negative; moving it left makes it positive: 0.00241 = 2.41 × 10⁻³, 52,000 = 5.2 × 10⁴.",
                    "Last digits of powers repeat in cycles of at most 4. For 7: 7, 9, 3, 1, then again 7, 9, 3, 1.",
                ],
                formula="Last digit of aⁿ: find n ÷ 4. Remainder 1, 2, 3, 0 → 1st, 2nd, 3rd, 4th digit of the cycle",
                example=(
                    "What is the last digit of 7²⁸⁵?",
                    "285 ÷ 4 leaves remainder 1, so take the 1st digit of the cycle 7, 9, 3, 1. The last digit is 7.",
                ),
                tip="Count the jumps of the decimal point; the count is the power of 10.",
                remember=(
                    "Small number → negative power. Big number → positive power.",
                    "چھوٹے عدد کی طاقت منفی، بڑے عدد کی مثبت۔",
                ),
                analogy="Last-digit cycles are like days of the week: after the cycle ends, it starts again.",
            ),
        ],
    ),
    Lesson(
        S,
        "Exponents, identities and surds",
        "Laws of exponents, the x + 1/x family of identities, surds, and degrees of polynomials.",
        [
            Topic(
                "Laws of exponents",
                concept="With the same base, multiplying adds the powers and dividing subtracts them.",
                explain=[
                    "These laws work for fractions as bases too: (4/9)⁷ ÷ (4/9)³ = (4/9)⁴.",
                    "To simplify a sum or difference of powers, take the smallest power out as a common factor.",
                ],
                formula="aᵐ × aⁿ = aᵐ⁺ⁿ      aᵐ ÷ aⁿ = aᵐ⁻ⁿ      (aᵐ)ⁿ = aᵐⁿ      a⁰ = 1      a⁻ⁿ = 1/aⁿ",
                example=(
                    "(2/8)⁴ × (2/8)⁶ = (2/8)^? ",
                    "Same base, multiplying: add the powers. 4 + 6 = 10.",
                ),
                tip=(
                    "Same base: multiply → add powers, divide → subtract powers.",
                    "ضرب میں طاقتیں جمع، تقسیم میں تفریق۔",
                ),
                remember="Anything (except 0) to the power 0 is 1.",
                analogy="Powers are like stacking boxes: putting two stacks together adds their heights.",
                mistake="Adding powers when the bases are different: 2³ × 3² is not 6⁵.",
            ),
            Topic(
                "Algebraic identities",
                concept="Identities are shortcuts that are true for every value. HAT uses them to avoid long working.",
                explain=[
                    "When x + 1/x = k is given, square both sides: x² + 2 + 1/x² = k², so x² + 1/x² = k² − 2.",
                ],
                formula="(a + b)² = a² + 2ab + b²      (a − b)² = a² − 2ab + b²      a² − b² = (a + b)(a − b)      x² + 1/x² = (x + 1/x)² − 2",
                example=(
                    "If x + 1/x = 8, find x² + 1/x².",
                    "x² + 1/x² = 8² − 2 = 64 − 2 = 62.",
                ),
                tip="See x + 1/x? Square it and subtract 2.",
                remember=(
                    "Square, then minus 2.",
                    "مربع کریں، پھر دو منفی کریں۔",
                ),
                analogy="An identity is a ready-made recipe: no need to cook from scratch every time.",
            ),
            Topic(
                "Surds and conjugates",
                concept="Multiplying a surd by its conjugate removes the square roots.",
                definition="**Conjugate** of √a + √b is √a − √b. Their product is a − b.",
                explain=[
                    "If x = √a + √b and a − b = 1, then 1/x = √a − √b, because the product is 1.",
                    "So x + 1/x = 2√a.",
                ],
                formula="(√a + √b)(√a − √b) = a − b",
                example=(
                    "If x = √9 + √8, find x + 1/x.",
                    "9 − 8 = 1, so 1/x = √9 − √8. Then x + 1/x = 2√9 = 2 × 3 = 6.",
                ),
                tip=(
                    "When the two numbers under the roots differ by 1, the reciprocal is just the conjugate.",
                    "جذر کے اعداد میں فرق ایک ہو تو مقلوب صرف علامت بدلنے سے ملتا ہے۔",
                ),
                remember="x = √30 + √29 → x + 1/x = 2√30.",
                analogy="A conjugate is the twin with the opposite sign: together they cancel the roots.",
            ),
            Topic(
                "Polynomials: degree and value",
                concept="The degree of a term is the sum of its powers; the degree of a polynomial is the highest of these.",
                explain=[
                    "In 9x²yz³ the powers are 2, 1 and 3, so the term has degree 6.",
                    "To find f(a), put a in place of every x. Be careful with negative numbers: (−2)⁴ = 16, but −2⁴ = −16.",
                ],
                example=(
                    "Find f(−2) if f(x) = x⁴ − 2x² − 9x − 15.",
                    "16 − 2(4) − 9(−2) − 15 = 16 − 8 + 18 − 15 = 11.",
                ),
                tip="Put negative values in brackets before you raise them to a power.",
                remember=(
                    "Degree of a term = add all its powers.",
                    "ہر رکن کی طاقتیں جمع کریں، سب سے بڑی ہی درجہ ہے۔",
                ),
                analogy="The degree is like the tallest player in a team: one term decides it.",
                mistake="Taking the highest single power (x⁵) instead of the highest total in one term.",
            ),
        ],
    ),
    Lesson(
        S,
        "Ratio, proportion and everyday sums",
        "Ratios of expressions, the unitary method, and shopping-style money questions.",
        [
            Topic(
                "Ratios",
                concept="A ratio compares two quantities by division. It can be scaled up or down without changing.",
                definition="**Ratio** a : b means a/b. 6 : 9 = 2 : 3.",
                explain=[
                    "To divide an amount in a ratio a : b, the shares are a/(a + b) and b/(a + b) of the total.",
                    "When a ratio of two expressions is given, cross-multiply and collect the a terms and b terms on opposite sides.",
                ],
                formula="Share of A = total × a ÷ (a + b)",
                example=(
                    "If (3a + 4b)/(5a − 2b) = 6/5, find a : b.",
                    "Cross-multiply: 5(3a + 4b) = 6(5a − 2b), so 15a + 20b = 30a − 12b. Then 32b = 15a, so a : b = 32 : 15.",
                ),
                tip=(
                    "After cross-multiplying, put all a's on one side and all b's on the other.",
                    "ایک طرف a اور دوسری طرف b جمع کریں۔",
                ),
                remember="a/b = 32/15 means a : b = 32 : 15.",
                analogy="A ratio is a recipe: double the recipe and the taste stays the same.",
            ),
            Topic(
                "Direct and inverse proportion",
                concept="In direct proportion both quantities rise together; in inverse proportion one rises as the other falls.",
                definition="**Unitary method**: first find the value of one unit, then multiply.",
                explain=[
                    "Direct: more pens cost more money. Inverse: more workers finish a job in fewer days.",
                    "For work problems, workers × days stays constant.",
                ],
                formula="Direct: a₁/b₁ = a₂/b₂      Inverse: a₁ × b₁ = a₂ × b₂",
                example=(
                    "6 pens cost Rs. 66. What do 30 pens cost?",
                    "One pen costs 66 ÷ 6 = Rs. 11, so 30 pens cost 30 × 11 = Rs. 330.",
                ),
                tip="Always find the cost of one first; then any number is easy.",
                remember=(
                    "Workers × days = constant.",
                    "مزدور زیادہ تو دن کم۔",
                ),
                analogy="Inverse proportion is like sharing a pizza: more people, smaller slices.",
            ),
            Topic(
                "Money word problems",
                concept="Break the story into separate purchases, total them, and subtract from the money given.",
                explain=[
                    "Multiply quantity × price for each item, add the costs, then subtract from the amount paid.",
                    "With decimal prices, multiply by the whole number first, then add half: 9 × 41.5 = 369 + 4.5 = 373.5.",
                ],
                formula="Money left = amount paid − Σ (quantity × price)",
                example=(
                    "Usman bought 9 pencils at Rs. 41.5 each and 27 files at Rs. 29 each. How much is left from Rs. 1,500?",
                    "Pencils: 9 × 41.5 = 373.5. Files: 27 × 29 = 783. Total = 1,156.5. Left = 1,500 − 1,156.5 = Rs. 343.5.",
                ),
                tip=(
                    "Check the last digit of each option against your answer's last digit to save time.",
                    "آخری ہندسہ ملا کر جلدی جواب چیک کریں۔",
                ),
                remember="Write each purchase on its own line before adding.",
                analogy="It is like checking a shop receipt: line by line, then the total.",
            ),
        ],
    ),
    Lesson(
        S,
        "Speed, distance and time",
        "The core formula, average speed, relative speed and right-angle journeys.",
        [
            Topic(
                "The basic formula",
                concept="Distance, speed and time are linked by one formula; know any two and you can find the third.",
                explain=[
                    "Convert units first. km/h to m/s: multiply by 5/18. m/s to km/h: multiply by 18/5.",
                    "Average speed is total distance ÷ total time, not the average of the speeds.",
                ],
                formula="Distance = Speed × Time      Average speed (same distance both ways) = 2ab ÷ (a + b)",
                example=(
                    "A car goes to a town at 60 km/h and returns at 40 km/h. What is its average speed?",
                    "Same distance both ways: 2 × 60 × 40 ÷ (60 + 40) = 4,800 ÷ 100 = 48 km/h, not 50.",
                ),
                tip=(
                    "Check that all units match before you calculate.",
                    "حساب سے پہلے تمام اکائیاں ایک جیسی کریں۔",
                ),
                remember="72 km/h = 20 m/s (×5/18).",
                analogy="The formula is a triangle: cover the one you want and the other two show how to get it.",
                mistake="Averaging the two speeds when the times are different.",
            ),
            Topic(
                "Relative speed and directions",
                concept="When two objects move, what matters is how fast the gap between them changes.",
                explain=[
                    [
                        "Opposite directions: add the speeds",
                        "Same direction: subtract the speeds",
                        "At right angles (north and west): use Pythagoras on the two distances",
                        "A train crossing a pole covers its own length; crossing a platform, its length + the platform's",
                    ],
                ],
                formula="Right angles: distance apart = √(d₁² + d₂²)",
                example=(
                    "Two cars leave the same point, one west at 24 km/h and one north at 32 km/h. How far apart are they after 1 hour?",
                    "They travel 24 km and 32 km at right angles: √(24² + 32²) = √(576 + 1,024) = √1,600 = 40 km.",
                ),
                tip="Look for Pythagorean triples: 3-4-5, 6-8-10, 24-32-40, 5-12-13.",
                remember=(
                    "Opposite: add. Same way: subtract.",
                    "مخالف سمت میں رفتار جمع، ایک سمت میں تفریق۔",
                ),
                analogy="Two people walking towards each other close the gap twice as fast as one alone.",
            ),
        ],
    ),
    Lesson(
        S,
        "Sequences and series",
        "Arithmetic and geometric progressions, and the sum formulas HAT uses most.",
        [
            Topic(
                "Arithmetic progression",
                concept="In an AP, every term is the previous term plus a fixed number.",
                definition="**Common difference (d)**: the fixed amount added each time. In 12, 17, 22, … d = 5.",
                formula="nth term: aₙ = a + (n − 1)d      Sum: Sₙ = n/2 × (2a + (n − 1)d)",
                example=(
                    "Which term of 12, 17, 22, … is 67?",
                    "67 = 12 + (n − 1) × 5, so (n − 1) × 5 = 55 and n − 1 = 11. It is the 12th term.",
                ),
                tip=(
                    "Subtract the first term, divide by d, then add 1.",
                    "پہلا رکن منفی کریں، d سے تقسیم کریں، پھر ایک جمع کریں۔",
                ),
                remember="Sum = number of terms × (first + last) ÷ 2.",
                analogy="An AP is a staircase with equal steps.",
                mistake="Forgetting the +1: the answer is (difference ÷ d) + 1, not just the division.",
            ),
            Topic(
                "Sums of natural numbers",
                concept="The sum of 1 + 2 + … + n pairs the first and last numbers, each pair adding to n + 1.",
                formula="1 + 2 + … + n = n(n + 1) ÷ 2      Sum of squares = n(n + 1)(2n + 1) ÷ 6",
                example=(
                    "Find the sum of the first 147 natural numbers.",
                    "147 × 148 ÷ 2 = 147 × 74 = 10,878.",
                ),
                tip="Halve the even number first, then multiply: 148 ÷ 2 = 74, then 147 × 74.",
                remember=(
                    "n(n + 1) ÷ 2.",
                    "یہ فارمولا ہر سال پوچھا جاتا ہے۔",
                ),
                analogy="Pair the first and last stairs: 1 + 147, 2 + 146 … every pair gives the same total.",
            ),
            Topic(
                "Geometric progression",
                concept="In a GP, every term is the previous term multiplied by a fixed number.",
                definition="**Common ratio (r)**: the fixed multiplier. In 2, 6, 18, … r = 3.",
                formula="nth term: a × rⁿ⁻¹      Sum: a(rⁿ − 1) ÷ (r − 1)      Infinite sum (|r| < 1): a ÷ (1 − r)",
                example=(
                    "Find the sum of the first 5 terms of 2, 6, 18, …",
                    "a = 2, r = 3, n = 5: 2 × (3⁵ − 1) ÷ (3 − 1) = 2 × 242 ÷ 2 = 242.",
                ),
                tip=(
                    "Divide any term by the one before it to find r.",
                    "کسی رکن کو پچھلے رکن سے تقسیم کریں تو r مل جاتا ہے۔",
                ),
                remember="AP adds, GP multiplies.",
                analogy="A GP is like money doubling in a savings plan: each step grows by the same factor.",
            ),
        ],
    ),
    Lesson(
        S,
        "Logarithms, sets and functions",
        "Log rules, union and Cartesian product of sets, and the domain and range of rational functions.",
        [
            Topic(
                "Logarithms",
                concept="A logarithm asks: to what power must the base be raised to give this number?",
                definition="**logₐ x = y** means aʸ = x. So log₃ 27 = 3 because 3³ = 27.",
                formula="log(xy) = log x + log y      log(x/y) = log x − log y      log xⁿ = n log x      logₐ a = 1      logₐ 1 = 0",
                example=(
                    "Find log₈ (64 × 64).",
                    "64 = 8², so 64 × 64 = 8⁴. Then log₈ 8⁴ = 4.",
                ),
                tip=(
                    "Write the number as a power of the base, and the answer is that power.",
                    "عدد کو بنیاد کی طاقت میں لکھیں، وہی طاقت جواب ہے۔",
                ),
                remember="Log turns × into + and powers into multiplication.",
                analogy="A log is the reverse of a power, as subtraction is the reverse of addition.",
            ),
            Topic(
                "Sets: union and Cartesian product",
                concept="Union joins two sets without repeating; the Cartesian product pairs every element of one set with every element of the other.",
                definition="**A × B**: all ordered pairs (a, b) with a in A and b in B.",
                formula="n(A ∪ B) = n(A) + n(B) − n(A ∩ B)      n(A × B) = n(A) × n(B)      Number of subsets = 2ⁿ",
                example=(
                    "If A = {6, 9} and B = {3, 5, 6, 8}, find n(A × B) and n(A ∪ B).",
                    "n(A × B) = 2 × 4 = 8. A ∪ B = {3, 5, 6, 8, 9}, so n(A ∪ B) = 5 (6 is counted once).",
                ),
                tip="In a union, count common elements only once.",
                remember=(
                    "Union = add then subtract the overlap. Product = multiply the sizes.",
                    "یونین میں مشترک عنصر ایک ہی بار گنیں۔",
                ),
                analogy="A × B is a menu of combos: 2 drinks and 4 snacks give 8 different meal deals.",
            ),
            Topic(
                "Domain and range of rational functions",
                concept="A fraction cannot have a zero denominator, so those x-values are removed from the domain.",
                definition="**Domain**: the x-values allowed. **Range**: the y-values the function actually produces.",
                explain=[
                    "Domain of f(x) = (5x − 5)/(4x + 2): 4x + 2 ≠ 0, so x ≠ −1/2.",
                    "For f(x) = (ax + b)/(cx + d), the range is all real numbers except a/c.",
                    "If the fraction simplifies, the 'hole' removes one y-value: (x² − 49)/(x − 7) = x + 7 for x ≠ 7, so y ≠ 14.",
                ],
                formula="Range of (ax + b)/(cx + d) = ℝ − {a/c}",
                example=(
                    "Find the range of f(x) = (x² − 1)/(x − 1).",
                    "x² − 1 = (x − 1)(x + 1), so f(x) = x + 1 with x ≠ 1. The value 1 + 1 = 2 is never reached: all real numbers except 2.",
                ),
                tip=(
                    "Factorise first; the cancelled x gives the missing y-value.",
                    "پہلے اجزائے ضربی بنائیں، کٹنے والا x ہی غائب y بتاتا ہے۔",
                ),
                remember="Domain: denominator ≠ 0. Range of (ax + b)/(cx + d): y ≠ a/c.",
                analogy="A domain is a guest list: some values are simply not allowed in.",
            ),
        ],
    ),
    Lesson(
        S,
        "Statistics, probability and complex numbers",
        "Mean and variance as HAT computes them, simple probability, and complex-number arithmetic.",
        [
            Topic(
                "Mean and variance",
                concept="Variance measures how spread out the data is around its mean.",
                definition="**Variance**: the average of the squared distances from the mean. HAT divides by n.",
                explain=[
                    "Steps: find the mean, subtract it from each value, square each result, add them, and divide by the number of values.",
                    "Standard deviation is the square root of the variance.",
                ],
                formula="Mean = Σx ÷ n      Variance = Σ(x − mean)² ÷ n      SD = √variance",
                example=(
                    "Find the variance of 2, 4, 6, 8, 10.",
                    "Mean = 30 ÷ 5 = 6. Squared distances: 16, 4, 0, 4, 16. Sum = 40. Variance = 40 ÷ 5 = 8.",
                ),
                tip=(
                    "Use the shortcut: variance = (mean of the squares) − (mean)².",
                    "مربعوں کا اوسط منفی اوسط کا مربع، یہی تغیر ہے۔",
                ),
                remember="Same numbers → variance 0. More spread → bigger variance.",
                analogy="Variance is how far students sit from the teacher's desk, on average.",
                mistake="Dividing by n − 1. HAT's answers divide by n.",
            ),
            Topic(
                "Probability",
                concept="Probability is the share of all equally likely outcomes that you want.",
                formula="P(event) = favourable outcomes ÷ total outcomes      P(exactly k heads in n tosses) = C(n, k) ÷ 2ⁿ",
                explain=[
                    "Probability is always between 0 (impossible) and 1 (certain). P(not A) = 1 − P(A).",
                ],
                example=(
                    "A bag has 6 red and 4 blue balls. What is the probability of drawing a blue ball?",
                    "Favourable = 4, total = 10, so P = 4/10 = 2/5.",
                ),
                tip=(
                    "Count the total carefully first; most mistakes are in the denominator.",
                    "پہلے کل ممکنہ نتائج درست گنیں۔",
                ),
                remember="Exactly 1 head in 3 tosses = 3/8.",
                analogy="Probability is your share of the lottery tickets in the box.",
            ),
            Topic(
                "Complex numbers",
                concept="A complex number a + bi has a real part a and an imaginary part b, where i² = −1.",
                definition="**Conjugate** of a + bi is a − bi: only the sign of the imaginary part changes.",
                formula="i² = −1      (a + bi)(c + di) = (ac − bd) + (ad + bc)i",
                example=(
                    "Find the conjugate of (3 + 2i)(3 − 4i).",
                    "Multiply: 9 − 12i + 6i − 8i² = 9 − 6i + 8 = 17 − 6i. The conjugate is 17 + 6i.",
                ),
                tip=(
                    "Multiply out first, replace i² with −1, then flip the sign of i.",
                    "پہلے ضرب دیں، پھر i کی علامت بدلیں۔",
                ),
                remember="(5 − i)² = 25 − 10i + i² = 24 − 10i.",
                analogy="A conjugate is a mirror image across the real axis.",
                mistake="Leaving i² in the answer instead of turning it into −1.",
            ),
        ],
    ),
    Lesson(
        S,
        "Geometry: angles and clocks",
        "Interior and exterior angles of polygons, and the clock-hands formula.",
        [
            Topic(
                "Angles of polygons",
                concept="All exterior angles of any polygon add up to 360°, which makes many questions one-step.",
                definition="**Exterior angle**: the angle between one side and the next side extended. Interior + exterior = 180°.",
                formula="Sum of interior angles = (n − 2) × 180°      Each exterior angle (regular) = 360° ÷ n",
                example=(
                    "Each exterior angle of a regular polygon is 40°. How many sides does it have?",
                    "n = 360 ÷ 40 = 9 sides.",
                ),
                tip=(
                    "For a regular polygon, use the exterior angle; it is always faster.",
                    "باقاعدہ کثیرالاضلاع میں بیرونی زاویہ استعمال کریں۔",
                ),
                remember="Exterior angles always add to 360°, whatever the number of sides.",
                analogy="Walking around a polygon, you turn a full circle (360°) by the time you are back.",
            ),
            Topic(
                "Clock angles",
                concept="The hour hand moves 30° each hour and also 0.5° every minute; the minute hand moves 6° every minute.",
                formula="Angle = |30H − 5.5M|   (if over 180°, take 360° minus it)",
                example=(
                    "Find the smaller angle between the hands at 8:27.",
                    "|30 × 8 − 5.5 × 27| = |240 − 148.5| = 91.5°.",
                ),
                tip=(
                    "Always check: if your answer is over 180°, subtract it from 360°.",
                    "جواب 180 سے زیادہ ہو تو 360 میں سے منفی کریں۔",
                ),
                remember="At 6:33: |180 − 181.5| = 1.5°.",
                analogy="The minute hand is a sprinter (6° a minute); the hour hand is a slow walker (½° a minute).",
                mistake="Forgetting that the hour hand also moves as the minutes pass.",
            ),
        ],
    ),
]
