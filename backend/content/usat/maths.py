from content.usat.builder import Lesson, Topic

S = "mathematics"

LESSONS = [
    Lesson(
        S,
        "Calculus essentials",
        "Limits, the derivatives and integrals that USAT asks, and definite integrals.",
        [
            Topic(
                "Differentiation",
                concept="A derivative is the rate of change: how fast y changes when x changes a little.",
                definition="**Derivative** dy/dx: the slope of the curve at a point.",
                explain=[
                    [
                        "d/dx (xⁿ) = nxⁿ⁻¹: d/dx (5x⁴) = 20x³",
                        "d/dx (sin x) = cos x, d/dx (cos x) = −sin x",
                        "d/dx (eˣ) = eˣ, d/dx (e²ˣ) = 2e²ˣ",
                        "d/dx (ln x) = 1/x",
                        "Chain rule: d/dx sin(2x) = 2 cos(2x)",
                        "Product rule: d/dx (x eˣ) = eˣ + x eˣ",
                        "Implicit: x² + y² = 25 → dy/dx = −x/y",
                    ],
                    "Standard limit: lim (x → 0) sin x / x = 1.",
                ],
                formula="d/dx (xⁿ) = nxⁿ⁻¹      (uv)′ = u′v + uv′      d/dx f(g(x)) = f′(g(x)) · g′(x)",
                example=(
                    "Find d/dx (x³ + 2x).",
                    "Differentiate term by term: 3x² + 2.",
                ),
                tip=(
                    "For something inside a bracket, differentiate the outside, then multiply by the derivative of the inside.",
                    "اندر والے فنکشن کا مشتق ضرب کرنا مت بھولیں۔",
                ),
                remember="Power comes down, power goes one less: x⁵ → 5x⁴.",
                analogy="The derivative is the speedometer of a function: it reads how fast it is changing right now.",
                mistake="Forgetting the minus in d/dx (cos x) = −sin x.",
            ),
            Topic(
                "Integration",
                concept="Integration is the reverse of differentiation; a definite integral gives an area.",
                definition="**Indefinite integral**: a family of functions whose derivative is the given function, so add + C.",
                explain=[
                    [
                        "∫ xⁿ dx = xⁿ⁺¹ ÷ (n + 1) + C (n ≠ −1)",
                        "∫ 1/x dx = ln|x| + C",
                        "∫ eˣ dx = eˣ + C, ∫ cos x dx = sin x + C",
                        "∫ 3x² dx = x³ + C",
                    ],
                    "For a definite integral, integrate, then subtract: value at the top limit minus value at the bottom.",
                ],
                formula="∫ xⁿ dx = xⁿ⁺¹ ÷ (n + 1) + C      ∫ₐᵇ f(x) dx = F(b) − F(a)",
                example=(
                    "Evaluate ∫₀³ x² dx.",
                    "∫ x² dx = x³/3. At 3: 27/3 = 9. At 0: 0. Answer = 9.",
                ),
                tip=(
                    "Check an integral by differentiating your answer; you should get back the question.",
                    "جواب کا مشتق لے کر چیک کریں۔",
                ),
                remember="Integration: power goes UP by one, then divide by the new power.",
                analogy="If differentiation breaks a vase into pieces, integration glues it back together.",
            ),
        ],
    ),
    Lesson(
        S,
        "Complex numbers, matrices and sets",
        "Powers of i, modulus and conjugate, determinants and rank, and set operations.",
        [
            Topic(
                "Complex numbers",
                concept="i is defined by i² = −1, and its powers repeat every four steps.",
                definition="**Modulus** of a + bi is √(a² + b²). **Conjugate** of a + bi is a − bi.",
                explain=[
                    [
                        "i¹ = i, i² = −1, i³ = −i, i⁴ = 1, then it repeats",
                        "i²³: 23 ÷ 4 leaves 3, so i²³ = i³ = −i",
                        "(1 + i)² = 1 + 2i + i² = 2i",
                        "1/i = −i (the multiplicative inverse of i)",
                        "Argument of 1 + i is 45° (π/4)",
                    ],
                ],
                formula="|a + bi| = √(a² + b²)",
                example=(
                    "Find the modulus of 5 + 12i.",
                    "√(25 + 144) = √169 = 13.",
                ),
                tip=(
                    "For powers of i, divide the power by 4 and use only the remainder.",
                    "طاقت کو چار سے تقسیم کریں، صرف باقی دیکھیں۔",
                ),
                remember="Pythagorean triples give quick moduli: 3-4-5, 6-8-10, 5-12-13.",
                analogy="Multiplying by i is turning 90° on the spot; four turns bring you back to the start.",
            ),
            Topic(
                "Matrices and determinants",
                concept="A matrix product AB exists only when columns of A equal rows of B.",
                definition="**Singular matrix**: a square matrix with determinant 0 (it has no inverse).",
                explain=[
                    [
                        "(2 × 3)(3 × 4) gives a 2 × 4 matrix",
                        "Transpose of a 3 × 2 matrix is 2 × 3",
                        "Rank = number of non-zero rows after row reduction. Proportional rows count once: [[1, 2], [2, 4]] has rank 1",
                    ],
                ],
                formula="|a b; c d| = ad − bc",
                example=(
                    "Find the determinant of [2 3; 1 4].",
                    "ad − bc = 2 × 4 − 3 × 1 = 8 − 3 = 5.",
                ),
                tip=(
                    "If one row is a multiple of another, the determinant is 0 and the rank drops.",
                    "اگر ایک قطار دوسری کا گنا ہو تو ڈیٹرمیننٹ صفر ہوگا۔",
                ),
                remember="Inner numbers must match, outer numbers give the answer: (2 × 3)(3 × 4) → 2 × 4.",
                analogy="Matrix multiplication is like plugging a cable: the plug must fit the socket (inner sizes match).",
            ),
            Topic(
                "Sets and logic",
                concept="Set questions are about counting and combining groups.",
                definition="**Power set**: the set of all subsets. A set with n elements has 2ⁿ subsets.",
                explain=[
                    [
                        "{1, 2, 3} has 2³ = 8 subsets",
                        "Disjoint sets: n(A ∪ B) = n(A) + n(B)",
                        "De Morgan: (A ∩ B)′ = A′ ∪ B′ and (A ∪ B)′ = A′ ∩ B′",
                        "Distributive: A ∪ (B ∩ C) = (A ∪ B) ∩ (A ∪ C)",
                        "Contrapositive of 'if p then q' is 'if not q then not p'",
                        "Negation of 'some students are absent' is 'no student is absent'",
                    ],
                ],
                formula="n(A ∪ B) = n(A) + n(B) − n(A ∩ B)",
                example=(
                    "A set has 4 elements. How many elements are in its power set?",
                    "2⁴ = 16.",
                ),
                tip=(
                    "De Morgan: break the line and change the sign (∩ ↔ ∪).",
                    "کمپلیمنٹ کھولیں تو نشان بدل دیں۔",
                ),
                remember="Each element has two choices, in or out, so n elements give 2ⁿ subsets.",
                analogy="A subset is like choosing toppings: each topping is either on the pizza or not.",
            ),
        ],
    ),
    Lesson(
        S,
        "Trigonometry and coordinate geometry",
        "Standard angles, identities, solving equations, distance, midpoint and slope.",
        [
            Topic(
                "Trigonometry",
                concept="Learn the values at 0°, 30°, 45°, 60° and 90°; most questions are built from them.",
                explain=[
                    [
                        "sin 30° = 1/2, sin 45° = 1/√2, sin 60° = √3/2, sin 90° = 1",
                        "tan 45° = cot 45° = 1, so tan 45° + cot 45° = 2",
                        "sin 2θ = 2 sin θ cos θ; cos(−θ) = cos θ",
                        "sin(A + B) = sin A cos B + cos A sin B, so sin 30° cos 60° + cos 30° sin 60° = sin 90° = 1",
                        "The period of sin x is 2π",
                    ],
                    "Solving in [0, 2π): sin x = 1/2 gives π/6 and 5π/6; tan x = 1 gives π/4 and 5π/4; cos x = 0 gives π/2 and 3π/2.",
                ],
                formula="sin²θ + cos²θ = 1      sin 2θ = 2 sin θ cos θ",
                example=(
                    "Solve sin x = 1/2 for x in [0, 2π).",
                    "sin is positive in the 1st and 2nd quadrants. x = π/6 and π − π/6 = 5π/6.",
                ),
                tip=(
                    "'All Students Take Coffee': quadrants where All, Sin, Tan, Cos are positive.",
                    "ہر کوارٹر میں کون سا تناسب مثبت ہے، یہ جملہ یاد رکھیں۔",
                ),
                remember="sin goes 0, 1/2, 1/√2, √3/2, 1 as the angle goes 0°, 30°, 45°, 60°, 90°.",
                analogy="The unit circle is a clock face for trig: every angle points to one (cos, sin) spot.",
            ),
            Topic(
                "Coordinate geometry",
                concept="Points, lines and distances on the x-y plane follow a handful of formulas.",
                explain=[
                    [
                        "Line ax + by + c = 0 has slope −a/b: 3x − 4y + 7 = 0 has slope 3/4",
                        "y = mx + c: slope m, y-intercept c",
                        "Perpendicular lines: m₁ × m₂ = −1",
                        "y = 5 is horizontal; x = −3 is vertical (parallel to the y-axis)",
                        "Linear programming: the maximum occurs at a corner (vertex) of the feasible region",
                    ],
                ],
                formula="Distance = √((x₂ − x₁)² + (y₂ − y₁)²)      Midpoint = ((x₁ + x₂)/2, (y₁ + y₂)/2)",
                example=(
                    "Find the distance between (1, 2) and (4, 6).",
                    "√(3² + 4²) = √25 = 5.",
                ),
                tip=(
                    "'y = number' is a flat line; 'x = number' is a standing line.",
                    "y برابر عدد ہو تو لکیر افقی ہوتی ہے۔",
                ),
                remember="Perpendicular slopes: flip and change sign. 2 ↔ −1/2.",
                analogy="Slope is the steepness of a road sign: rise over run.",
            ),
        ],
    ),
    Lesson(
        S,
        "Sequences, series and counting",
        "Arithmetic and geometric progressions, infinite series, permutations, combinations and the binomial theorem.",
        [
            Topic(
                "Arithmetic and geometric sequences",
                concept="An AP adds the same number each step; a GP multiplies by the same number.",
                definition="**Common difference d** (AP) and **common ratio r** (GP).",
                explain=[
                    "10th term of 3, 7, 11, … : a = 3, d = 4, so 3 + 9 × 4 = 39.",
                    "Geometric mean between 4 and 16 is √(4 × 16) = 8.",
                    "An infinite GP adds up to a finite number when |r| < 1.",
                ],
                formula="AP: aₙ = a + (n − 1)d      GP: aₙ = arⁿ⁻¹      S∞ = a ÷ (1 − r)",
                example=(
                    "Find the sum of 3 + 3/4 + 3/16 + …",
                    "a = 3, r = 1/4. S = 3 ÷ (1 − 1/4) = 3 ÷ 3/4 = 4.",
                ),
                tip=(
                    "For an infinite series, find r by dividing the 2nd term by the 1st.",
                    "دوسرے رکن کو پہلے سے تقسیم کریں تو r مل جائے گا۔",
                ),
                remember="1 + 1/2 + 1/4 + … = 2. 1 − 1/2 + 1/4 − … = 2/3 (r = −1/2).",
                analogy="Walking half the remaining distance to a wall each step: infinitely many steps, but a finite distance.",
            ),
            Topic(
                "Permutations, combinations and binomial",
                concept="Permutation counts arrangements (order matters); combination counts selections (order does not).",
                explain=[
                    [
                        "⁵P₂ = 5 × 4 = 20",
                        "⁶C₂ = (6 × 5) ÷ 2 = 15; ⁸C₃ = 56",
                        "Arrangements of CAT = 3! = 6",
                        "Diagonals of a hexagon = ⁶C₂ − 6 = 9",
                        "(a + b)ⁿ has n + 1 terms; (x + y)⁶ has 7 terms, middle term is the 4th",
                    ],
                ],
                formula="ⁿPᵣ = n! ÷ (n − r)!      ⁿCᵣ = n! ÷ (r!(n − r)!)",
                example=(
                    "How many terms are in the expansion of (a + b)⁷?",
                    "n + 1 = 8 terms.",
                ),
                tip=(
                    "Ask: does order matter? Arrangement or ranking → P. Team or group → C.",
                    "ترتیب اہم ہو تو P، صرف چناؤ ہو تو C۔",
                ),
                remember="Combination = Committee (order doesn't matter). Permutation = Position.",
                analogy="Choosing 3 friends for a trip is a combination; giving them seats in the car is a permutation.",
            ),
        ],
    ),
]
