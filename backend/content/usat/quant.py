from content.usat.builder import Lesson, Topic

S = "quantitative"

LESSONS = [
    Lesson(
        S,
        "Percentages, profit, loss and discount",
        "The percentage ideas behind most USAT money questions, with shortcuts that save time.",
        [
            Topic(
                "Percentages",
                concept="A percentage is a fraction out of 100, so x% of a number is (x / 100) × the number.",
                definition="**Percent** means 'per hundred'. 25% = 25/100 = 1/4.",
                explain=[
                    "Turn common percentages into fractions; it is faster than multiplying:",
                    ["50% = 1/2", "25% = 1/4", "20% = 1/5", "12.5% = 1/8", "10% = 1/10"],
                    "To find the whole when a part is given, divide: if 60% of a number is 48, the number is 48 ÷ 0.6 = 80.",
                ],
                formula="Percentage change = (new − old) ÷ old × 100",
                example=(
                    "A salary rises from Rs. 40,000 to Rs. 46,000. What is the percentage increase?",
                    "Increase = 46,000 − 40,000 = 6,000. Percentage = 6,000 ÷ 40,000 × 100 = 15%.",
                ),
                tip=(
                    "10% means move the decimal one place left. 10% of 450 = 45, so 12% = 45 + 9 = 54.",
                    "دس فیصد نکالنا سب سے آسان ہے، باقی اسی سے بنائیں۔",
                ),
                remember="x% of y = y% of x. So 8% of 50 = 50% of 8 = 4.",
                analogy="Percent is like slicing every number into 100 equal pieces and counting how many pieces you take.",
                mistake="+20% then −20% does not bring you back. 100 → 120 → 96, a 4% loss overall.",
            ),
            Topic(
                "Profit and loss",
                concept="Profit and loss are always measured as a percentage of the cost price (CP).",
                definition="**Cost price (CP)**: what the seller paid. **Selling price (SP)**: what the buyer pays.",
                explain=[
                    "If SP is more than CP, there is a profit; if less, a loss.",
                    "When the profit % and SP are given, work backwards: SP = CP × (100 + profit%) ÷ 100, so CP = SP × 100 ÷ (100 + profit%).",
                ],
                formula="Profit % = (SP − CP) ÷ CP × 100      SP = CP × (100 ± p) ÷ 100",
                example=(
                    "An article is sold for Rs. 2,400 at a profit of 20%. What is its cost price?",
                    "SP = 120% of CP, so CP = 2,400 × 100 ÷ 120 = Rs. 2,000.",
                ),
                tip=(
                    "Profit 20% means SP is 1.2 × CP. Loss 10% means SP is 0.9 × CP. Multiply, do not add.",
                    "نفع اور نقصان ہمیشہ قیمتِ خرید پر نکالا جاتا ہے۔",
                ),
                remember="Profit and loss are 'on cost', discount is 'on marked price'.",
                analogy="Cost price is the starting line of a race; profit or loss is how far ahead or behind you finish.",
                mistake="Taking 20% of the selling price instead of the cost price.",
            ),
            Topic(
                "Discount and marked price",
                concept="A discount is taken off the marked (list) price, not off the cost price.",
                definition="**Marked price (MP)**: the price written on the tag before any discount.",
                formula="SP = MP × (100 − discount%) ÷ 100",
                example=(
                    "After a 15% discount, an article sells for Rs. 1,700. What was its marked price?",
                    "SP = 85% of MP, so MP = 1,700 × 100 ÷ 85 = Rs. 2,000.",
                ),
                tip=(
                    "12% discount on Rs. 1,000: just take 88% of it, which is Rs. 880.",
                    "رعایت ہمیشہ لکھی ہوئی قیمت پر ملتی ہے۔",
                ),
                remember="Two discounts of 10% and 20% are not 30%: 0.9 × 0.8 = 0.72, a 28% discount.",
                analogy="A discount is a coupon cut out of the price tag, not out of the shopkeeper's purchase bill.",
            ),
        ],
    ),
    Lesson(
        S,
        "Ratios, averages and simple interest",
        "Sharing money in a ratio, averages of groups, and the interest formula.",
        [
            Topic(
                "Ratio and proportion",
                concept="A ratio compares quantities by parts. Add the parts to find what one part is worth.",
                definition="**Ratio** a : b means for every a of the first there are b of the second.",
                explain=[
                    "To share an amount: total parts = a + b, one part = amount ÷ total parts.",
                    "To join A : B and B : C, make B the same in both. A : B = 2 : 3 and B : C = 4 : 5 → multiply to get B = 12: A : B : C = 8 : 12 : 15.",
                    "Direct proportion: x ÷ y stays the same. If x = 15 when y = 5, then x = 27 when y = 9.",
                ],
                formula="Share of A = total × a ÷ (a + b)",
                example=(
                    "Rs. 3,000 is shared between Ali and Bilal in the ratio 2 : 3. What is Bilal's share?",
                    "Total parts = 5. One part = 3,000 ÷ 5 = 600. Bilal = 3 × 600 = Rs. 1,800.",
                ),
                tip=(
                    "Always find the value of ONE part first; the rest is multiplication.",
                    "پہلے ایک حصے کی قیمت نکالیں، باقی خود آسان ہو جائے گا۔",
                ),
                remember="Ratio 3 : 5 of 40 students → 8 parts, 5 each → 15 boys and 25 girls.",
                analogy="A ratio is a recipe: 2 cups rice to 3 cups water stays the same however big the pot.",
            ),
            Topic(
                "Averages (mean)",
                concept="Average = total ÷ count. Most average questions are really about the total.",
                definition="**Mean**: the sum of the values divided by the number of values.",
                explain=[
                    "When a number is added or removed, work with totals: new total = old total ± the number.",
                    "For two groups, the combined average is (n₁ × avg₁ + n₂ × avg₂) ÷ (n₁ + n₂), not the simple average of the two averages.",
                ],
                formula="Mean = Σx ÷ n      Total = mean × n",
                example=(
                    "10 students average 70 marks and 15 students average 80. What is the average of all 25?",
                    "Total = 10 × 70 + 15 × 80 = 700 + 1,200 = 1,900. Average = 1,900 ÷ 25 = 76.",
                ),
                tip=(
                    "Turn every average into a total at once. Totals can be added; averages cannot.",
                    "اوسط کو فوراً کل میں بدلیں، پھر حساب کریں۔",
                ),
                remember="The mean of evenly spaced numbers is the middle one: mean of 2, 4, …, 20 = (2 + 20) ÷ 2 = 11.",
                analogy="An average is like pouring all the water into one bucket and sharing it out equally.",
                mistake="Averaging two averages (70 and 80 → 75) when the groups are different sizes.",
            ),
            Topic(
                "Simple interest",
                concept="Simple interest is earned only on the original amount (principal), the same every year.",
                definition="**Principal (P)**: the money borrowed or saved. **Rate (R)**: percent per year. **Time (T)**: years.",
                formula="Simple interest = P × R × T ÷ 100",
                example=(
                    "Find the simple interest on Rs. 4,000 at 6% per year for 2½ years.",
                    "SI = 4,000 × 6 × 2.5 ÷ 100 = Rs. 600.",
                ),
                tip=(
                    "Change months into years first: 6 months = 0.5 year.",
                    "مہینوں کو پہلے سالوں میں بدلیں۔",
                ),
                remember="PRT over 100: 'Pakistan Rail Travels 100 km'.",
                analogy="Simple interest is a fixed rent paid on the money every year.",
            ),
        ],
    ),
    Lesson(
        S,
        "Algebra: equations, roots and functions",
        "Linear equations, simultaneous equations, quadratic roots and evaluating functions.",
        [
            Topic(
                "Linear and simultaneous equations",
                concept="Whatever you do to one side of an equation, do to the other, until x is alone.",
                definition="**Linear equation**: an equation where x has power 1, e.g. 5x + 2 = 37.",
                explain=[
                    "Move terms across and change their sign: 5x − 3 = 3x + 7 → 5x − 3x = 7 + 3 → 2x = 10 → x = 5.",
                    "For two equations, eliminate one letter. Price questions ('3 pens and 2 pencils cost …') are simultaneous equations in disguise.",
                ],
                example=(
                    "x + 2y = 8 and 2x − y = 1. Find x.",
                    "Multiply the second by 2: 4x − 2y = 2. Add to the first: 5x = 10, so x = 2 (and y = 3).",
                ),
                tip=(
                    "Check the answer by putting it back in the question; it takes five seconds.",
                    "جواب واپس سوال میں ڈال کر ضرور چیک کریں۔",
                ),
                remember="Sum and difference given: larger = (sum + difference) ÷ 2. Sum 25, difference 7 → 16.",
                analogy="An equation is a balance scale: take the same weight off both pans and it stays level.",
            ),
            Topic(
                "Quadratic equations and roots",
                concept="A quadratic ax² + bx + c = 0 has two roots. Factorising is the fastest way on MCQs.",
                definition="**Root**: a value of x that makes the equation true.",
                explain=[
                    "To factorise x² − 5x + 6, find two numbers that multiply to 6 and add to −5: −2 and −3. So (x − 2)(x − 3) = 0 and x = 2 or 3.",
                    "Difference of squares: x² − 16 = (x − 4)(x + 4), so x = ±4.",
                ],
                formula="Sum of roots = −b ÷ a      Product of roots = c ÷ a",
                example=(
                    "What is the sum of the roots of 3x² − 12x + 7 = 0?",
                    "Sum = −b ÷ a = −(−12) ÷ 3 = 4. No need to solve the equation.",
                ),
                tip=(
                    "If the question asks for the sum or product of roots, use −b/a or c/a straight away.",
                    "جذور کا مجموعہ اور حاصل ضرب فارمولے سے سیدھا نکالیں۔",
                ),
                remember="Equation from roots 3 and −2: x² − (sum)x + product = x² − x − 6 = 0.",
                analogy="Factorising is like finding which two keys open the same lock.",
                mistake="Forgetting the negative root: x² = 16 gives x = 4 and x = −4.",
            ),
            Topic(
                "Functions, indices and logs",
                concept="f(x) is a rule. To find f(3), replace every x with 3, using brackets.",
                definition="**Function**: a rule that gives exactly one output for each input.",
                explain=[
                    [
                        "f(x) = x² + 2x, f(−3) = (−3)² + 2(−3) = 9 − 6 = 3",
                        "aᵐ × aⁿ = aᵐ⁺ⁿ, so 2ˣ × 2³ = 64 = 2⁶ gives x = 3",
                        "a⁻ⁿ = 1 ÷ aⁿ, so 4ˣ = 1/16 = 4⁻² gives x = −2",
                        "log₁₀ x = 2 means 10² = x, so x = 100",
                        "√(x − 2) needs x − 2 ≥ 0, so the domain is x ≥ 2",
                    ],
                ],
                formula="aᵐ × aⁿ = aᵐ⁺ⁿ      (aᵐ)ⁿ = aᵐⁿ      logₐ x = y ⇔ aʸ = x",
                example=(
                    "If f(x) = (2x + 1) ÷ (x − 1), find f(3).",
                    "f(3) = (6 + 1) ÷ (3 − 1) = 7 ÷ 2 = 3.5.",
                ),
                tip=(
                    "Put negative numbers in brackets: (−2)² = 4, but −2² = −4.",
                    "منفی عدد ہمیشہ بریکٹ میں لکھیں۔",
                ),
                remember="A log answers the question 'what power?'. log₂ 8 = 3 because 2³ = 8.",
                analogy="A function is a juice machine: put in an orange (x), get orange juice f(x).",
            ),
        ],
    ),
    Lesson(
        S,
        "Geometry, mensuration and clocks",
        "Angles in polygons, areas and volumes, and the clock-angle shortcut.",
        [
            Topic(
                "Angles and polygons",
                concept="The angles inside any polygon add up to (n − 2) × 180°, where n is the number of sides.",
                definition="**Regular polygon**: all sides and all angles are equal.",
                explain=[
                    [
                        "Triangle 180°, quadrilateral 360°, pentagon 540°, hexagon 720°, octagon 1080°",
                        "Exterior angles of any polygon add to 360°, so each exterior angle of a regular hexagon is 60°",
                        "Number of diagonals = n(n − 3) ÷ 2; a hexagon has 6 × 3 ÷ 2 = 9",
                    ],
                ],
                formula="Sum of interior angles = (n − 2) × 180°",
                example=(
                    "The angles of a pentagon are in the ratio 1 : 2 : 3 : 4 : 5. Find the largest angle.",
                    "Sum = 540°. Parts = 15, so one part = 36°. Largest = 5 × 36° = 180°.",
                ),
                tip=(
                    "Ratio of angles + angle sum = a ratio-sharing question.",
                    "زاویوں کا تناسب ہو تو پہلے کل زاویہ نکالیں۔",
                ),
                remember="Each exterior angle of a regular polygon = 360° ÷ n.",
                analogy="Walking around any polygon, you turn exactly one full circle (360°) by the time you are back.",
            ),
            Topic(
                "Area and volume",
                concept="Area measures flat space (cm²); volume measures space inside a solid (cm³).",
                explain=[
                    [
                        "Rectangle: area = l × w, perimeter = 2(l + w)",
                        "Circle: area = πr², circumference = 2πr",
                        "Cube: volume = a³",
                        "Cylinder: volume = πr²h",
                        "Sphere: surface area = 4πr², volume = (4/3)πr³",
                    ],
                    "Cost questions: cost = area (or perimeter for fencing) × rate.",
                ],
                formula="Circle area = πr²      Cylinder volume = πr²h      Sphere surface = 4πr²",
                example=(
                    "Find the volume of a cylinder of radius 7 cm and height 10 cm. (π = 22/7)",
                    "V = 22/7 × 7 × 7 × 10 = 22 × 7 × 10 = 1,540 cm³.",
                ),
                tip=(
                    "When π = 22/7 and r = 7 or 3.5, the 7 cancels. Cancel before you multiply.",
                    "پہلے سات کو کاٹیں، پھر ضرب دیں۔",
                ),
                remember="Fencing → perimeter. Carpet or tiles → area. Filling a tank → volume.",
                analogy="Perimeter is the fence around a field, area is the grass inside, volume is the water a tank can hold.",
            ),
            Topic(
                "Clock angles, speed and time",
                concept="The minute hand moves 6° per minute and the hour hand moves 0.5° per minute.",
                explain=[
                    "At exactly H o'clock the angle is 30 × H (use 360 minus it if it is over 180).",
                    "Speed: change km/h to m/s by multiplying by 5/18. A train passing a pole covers its own length; crossing a bridge it covers length + bridge.",
                    "Work: if A does a job in a days, A does 1/a of it per day. Add rates when people work together.",
                ],
                formula="Clock angle = |30H − 5.5M|      Speed = distance ÷ time",
                example=(
                    "What is the angle between the hands of a clock at 2:20?",
                    "|30 × 2 − 5.5 × 20| = |60 − 110| = 50°.",
                ),
                tip=(
                    "54 km/h = 54 × 5/18 = 15 m/s. Learn 18 km/h = 5 m/s by heart.",
                    "کلومیٹر فی گھنٹہ کو میٹر فی سیکنڈ میں بدلنے کے لیے 5/18 سے ضرب دیں۔",
                ),
                remember="Pipes: one fills in 6 h, another in 3 h → together 1/6 + 1/3 = 1/2, so 2 hours.",
                analogy="Two people working together are like two taps filling one bucket: their rates add up.",
            ),
        ],
    ),
    Lesson(
        S,
        "Basic statistics and probability",
        "Mean, median, mode, range and simple probability as they appear in the quantitative section.",
        [
            Topic(
                "Median, mode and range",
                concept="Mean, median and mode are three ways to describe the 'middle' of data.",
                definition="**Median**: the middle value after sorting. **Mode**: the most frequent value. **Range**: largest − smallest.",
                explain=[
                    "Always sort first: 7, 2, 9, 4, 5 → 2, 4, 5, 7, 9, so the median is 5.",
                    "With an even count, the median is the average of the two middle values: 2, 5, 7, 10, 12, 14 → (7 + 10) ÷ 2 = 8.5.",
                ],
                example=(
                    "Find the range of 12, 7, 25, 18, 3.",
                    "Largest 25, smallest 3. Range = 25 − 3 = 22.",
                ),
                tip=(
                    "Sort the numbers before finding the median. Unsorted data is the classic trap.",
                    "میڈین سے پہلے اعداد کو ترتیب میں لکھیں۔",
                ),
                remember="MOde = MOst. MEDian = MIDdle (like the median of a road).",
                analogy="The median is the person standing in the middle of a line sorted by height.",
                note="If every value is the same (5, 5, 5, 5), the standard deviation is 0: there is no spread.",
            ),
            Topic(
                "Simple probability",
                concept="Probability = favourable outcomes ÷ total possible outcomes. It is always between 0 and 1.",
                definition="**Outcome**: one possible result, such as heads on a coin.",
                explain=[
                    "One coin: 2 outcomes. Two coins: 4 outcomes (HH, HT, TH, TT). A die: 6 outcomes.",
                    "A bag with 4 white and 6 black balls has 10 balls; P(white) = 4/10 = 2/5.",
                ],
                formula="P(event) = favourable ÷ total",
                example=(
                    "Two coins are tossed. What is the probability of two heads?",
                    "Outcomes: HH, HT, TH, TT = 4. Favourable: HH = 1. P = 1/4.",
                ),
                tip=(
                    "List the outcomes when they are few; it prevents counting mistakes.",
                    "کم نتائج ہوں تو سب لکھ لیں۔",
                ),
                remember="P(not A) = 1 − P(A).",
                analogy="Probability is your share of the lucky tickets in a box of tickets.",
            ),
        ],
    ),
]
