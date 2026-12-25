"""Biology questions with numbers, sequences and crosses; every answer is computed here."""

from math import sqrt

from content.mcqs.calc import Calc, d, fr

GEN, BIO, CELL, ECO, MIC, HUM, EVO, PLA = (
    "Genetics", "Biomolecules", "Cell Biology", "Ecology", "Microbiology", "Human Physiology", "Evolution", "Plant Biology",
)
ALLELES = {"A": ("AO", "AA"), "B": ("BO", "BB"), "AB": ("AB",), "O": ("OO",)}


def group(a, b):
    s = {a, b} - {"O"}
    return "AB" if s == {"A", "B"} else (s.pop() if s else "O")


def pct(v):
    return d(v, 2) + "%"


def questions():
    c = Calc()
    q = c.ask
    for a in (30, 20, 18, 35, 28, 22, 40, 15):
        g = 50 - a
        q(BIO, "m", f"In a double-stranded DNA molecule {a}% of the bases are adenine. What percentage is guanine?", g, [a, 100 - a, 2 * g, 100 - 2 * g, 50 + a], f"Adenine pairs with thymine, so thymine is also {a}%, and together they make {2 * a}%.", f"The rest, 100 - {2 * a} = {100 - 2 * a}%, is guanine and cytosine in equal amounts.", f"Guanine = {100 - 2 * a} / 2 = {g}%. This is called Chargaff's rule.", fmt=pct)
    for at, gc in ((10, 6), (8, 12), (15, 10), (20, 5), (7, 7), (12, 9)):
        q(BIO, "h", f"A piece of DNA has {at} A-T pairs and {gc} G-C pairs. How many hydrogen bonds hold its two strands together?", 2 * at + 3 * gc, [2 * (at + gc), 3 * (at + gc), at + gc, 3 * at + 2 * gc], "There are two hydrogen bonds between A and T, and three between G and C.", f"Bonds = {at} x 2 + {gc} x 3 = {2 * at} + {3 * gc} = {2 * at + 3 * gc}.", "DNA with more G-C pairs is therefore harder to separate by heat.")
    for bp in (10, 100, 50, 200, 1000):
        q(BIO, "h", f"The distance between two neighbouring base pairs of DNA is 0.34 nm. The length of a DNA piece with {d(bp)} base pairs is about:", bp * 0.34, [bp * 3.4, bp / 10, bp * 0.034, bp * 2], "Length = Number of base pairs x Distance between two pairs.", f"= {d(bp)} x 0.34 = {d(bp * 0.34)} nm.", "One full turn of the double helix has about 10 base pairs, so it is 3.4 nm long.", fmt=lambda v: d(v, 3) + " nm")
    comp, rna = str.maketrans("ATGC", "TACG"), str.maketrans("ATGC", "UACG")
    for s in ("ATGCCA", "GGATTC", "TACGTA", "CCGATA", "AATGCG", "TTGCAC", "GCTAAC", "CATGGT"):
        r = s.translate(comp)
        wrong = [x for x in dict.fromkeys([s.translate(rna), s, r[::-1], r[1:] + r[0], r[:-1] + "A"]) if x != r][:3]
        c.pick(BIO, "medium", f"One strand of DNA has the base order {s}. The order of bases facing it on the other strand is:", r, wrong, "In DNA, A pairs with T, and G pairs with C.", f"Under {s} we therefore write {r}.", "Uracil (U) is never used in DNA; it takes the place of thymine in RNA.")
        m = s.translate(rna)
        wrong = [x for x in dict.fromkeys([r, s, m[::-1], m[1:] + m[0], s.replace("T", "U")]) if x != m][:3]
        c.pick(GEN, "medium", f"The template strand of a gene has the bases {s}. The mRNA made on it will have the bases:", m, wrong, "In transcription, A of the template pairs with U, T with A, G with C, and C with G.", f"So {s} gives {m}.", f"The new DNA strand would be {r}; the difference is that RNA has U in place of T.")
    for n in (300, 450, 90, 600, 1200, 150):
        q(GEN, "m", f"The coding part of an mRNA has {d(n)} bases, not counting the stop codon. How many amino acids will the protein have?", n // 3, [n, n * 3, n // 2, n // 3 - 1], "Three bases together, called a codon, stand for one amino acid.", f"Amino acids = {d(n)} / 3 = {d(n // 3)}.", "A stop codon does not add any amino acid, which is why it is left out of the count.")
    for n in (80, 120, 200, 400, 160, 1000):
        q(GEN, "m", f"Two hybrid tall pea plants (Tt x Tt) are crossed and give {d(n)} plants. How many are expected to be tall?", n * 3 // 4, [n // 4, n // 2, n, n * 2 // 5], "The cross Tt x Tt gives TT, Tt, Tt and tt, a ratio of 1 : 2 : 1.", "TT and Tt are both tall because T is dominant, so three out of four plants are tall.", f"Tall plants = {d(n)} x 3/4 = {d(n * 3 // 4)}, and dwarf plants = {d(n // 4)}.")
    for n in (60, 100, 240, 500, 48):
        q(GEN, "m", f"A hybrid tall pea plant (Tt) is crossed with a dwarf plant (tt) and gives {d(n)} plants. How many are expected to be dwarf?", n // 2, [n // 4, n * 3 // 4, n, n // 5], "Tt gives gametes T and t in equal numbers, while tt gives only t.", "Half of the offspring are Tt (tall) and half are tt (dwarf).", f"Dwarf plants = {d(n)} / 2 = {d(n // 2)}. This is a test cross, and its ratio is 1 : 1.")
    for n in (160, 320, 480, 640, 1600, 800):
        q(GEN, "h", f"Pea plants that are hybrid for seed shape and colour (RrYy x RrYy) give {d(n)} seeds. How many should be wrinkled and green (both recessive)?", n // 16, [n * 3 // 16, n * 9 // 16, n // 4, n // 8], "A dihybrid cross gives the ratio 9 : 3 : 3 : 1, which has 16 parts.", "Only one part in sixteen has both recessive features.", f"Number = {d(n)} / 16 = {d(n // 16)}. The number of round yellow seeds would be {d(n * 9 // 16)}.")
    for geno, k in (("AaBb", 2), ("AaBbCc", 3), ("DdEEFf", 2), ("MMNn", 1), ("AaBbCcDd", 4)):
        q(GEN, "h", f"How many different types of gametes can an individual {geno} form, if the genes assort independently?", 2**k, [2 * k + 1, 2 ** (k + 1), 2**k * 4, 3**k + 2], "Only the heterozygous pairs, with two different letters, add new types.", f"{geno} has {k} such pair{'s' if k > 1 else ''}.", f"Types of gametes = 2 to the power {k} = {2**k}.")
    for p1, p2 in (("AB", "O"), ("O", "O"), ("AB", "AB"), ("A", "O"), ("B", "O"), ("A", "B"), ("A", "A"), ("B", "B")):
        got = {group(x, y) for g1 in ALLELES[p1] for g2 in ALLELES[p2] for x in g1 for y in g2}
        order = [g for g in ("A", "B", "AB", "O") if g in got]
        text = "only " + order[0] if len(order) == 1 else ", ".join(order[:-1]) + " or " + order[-1]
        pool = ["only O", "A or B", "A, B or AB", "A or O", "B or O", "A, B, AB or O", "only AB"]
        wrong = [x for x in pool if x != text][:3]
        c.pick(GEN, "hard", f"One parent has blood group {p1} and the other has {p2}. Which blood groups are possible in their children?", text, wrong, f"Possible genotypes: group {p1} can be {' or '.join(ALLELES[p1])}, and group {p2} can be {' or '.join(ALLELES[p2])}.", f"Combining one allele from each parent gives the groups: {', '.join(order)}.", "A and B are codominant, and O is recessive to both of them.")
    for q2 in (0.04, 0.09, 0.16, 0.25, 0.01, 0.36):
        r = sqrt(q2)
        q(EVO, "h", f"In a population in Hardy-Weinberg balance, {d(q2 * 100)}% of the people show a recessive feature. What percentage are carriers (heterozygous)?", 200 * r * (1 - r), [100 * (1 - r) ** 2, 100 * r, 100 * r * (1 - r), 100 * (1 - q2)], f"The recessive people are q², so q² = {d(q2)} and q = {d(r)}.", f"p = 1 - q = 1 - {d(r)} = {d(1 - r)}.", f"Carriers = 2pq = 2 x {d(1 - r)} x {d(r)} = {d(2 * r * (1 - r), 4)}, which is {d(200 * r * (1 - r))}%.", fmt=pct)
    for p in (0.6, 0.7, 0.8, 0.9, 0.5):
        q(EVO, "m", f"The frequency of allele A in a population is {d(p)}, and the gene has only two alleles. The frequency of allele a is:", 1 - p, [p, p * p, 2 * p * (1 - p), (1 - p) ** 2 if p != 0.5 else 1], "The frequencies of all the alleles of a gene add up to 1.", f"So p + q = 1, and q = 1 - {d(p)} = {d(1 - p)}.", f"In a balanced population the share of aa individuals would then be q² = {d((1 - p) ** 2, 4)}.", fmt=lambda v: d(v, 4))
    for img, act in ((50, 10), (30, 5), (80, 20), (45, 15), (24, 8), (60, 4), (100, 25), (36, 12)):
        q(CELL, "h", f"A cell that is really {act} micrometres long appears {img} mm long in a photograph. What is the magnification?", img * 1000 / act, [img / act, img * 100 / act, act * 1000 / img, img * act], "Magnification = Size of image / Actual size, with both in the same unit.", f"{img} mm = {d(img * 1000)} micrometres, because 1 mm = 1,000 micrometres.", f"Magnification = {d(img * 1000)} / {act} = {d(img * 1000 / act)} times. Forgetting to change the unit gives a wrong answer.", fmt=lambda v: d(v, 2) + " times")
    for a, b in ((10, 40), (10, 100), (15, 40), (5, 10), (10, 45), (15, 10)):
        q(CELL, "e", f"A microscope has an eyepiece of {a}x and an objective of {b}x. Its total magnification is:", a * b, [a + b, b, a * b * 10, b - a if b > a else b + 1], "Total magnification = Eyepiece x Objective.", f"= {a} x {b} = {a * b} times.", "The two values are multiplied, not added, because the eyepiece magnifies the image already formed by the objective.", fmt=lambda v: d(v) + " times")
    for name, n2 in (("human", 46), ("pea plant", 14), ("onion", 16), ("fruit fly", 8), ("maize", 20), ("cat", 38), ("dog", 78), ("rice", 24)):
        q(CELL, "e", f"A body cell of a {name} has {n2} chromosomes." .replace("a onion", "an onion").replace("a maize", "maize").replace("a rice", "rice") + " How many does each gamete have?", n2 // 2, [n2, n2 * 2, n2 // 2 + 1, n2 // 4], "Gametes are formed by meiosis, which halves the number of chromosomes.", f"Number = {n2} / 2 = {n2 // 2}. This is called the haploid number (n).", f"Fertilisation joins two gametes, so the number {n2} is restored in the zygote.")
    for name, n2 in (("onion", 16), ("maize", 20), ("rice", 24), ("pea", 14), ("wheat", 42)):
        q(PLA, "h", f"The body cells of {name} have {n2} chromosomes. How many chromosomes does a cell of its endosperm have?", n2 * 3 // 2, [n2, n2 // 2, n2 * 2, n2 * 3], "The endosperm is formed when one male gamete joins two polar nuclei, so it is triploid (3n).", f"n = {n2} / 2 = {n2 // 2}.", f"3n = 3 x {n2 // 2} = {n2 * 3 // 2} chromosomes.", "The embryo, formed from one male gamete and the egg, is diploid (2n).")
    for k in (3, 4, 5, 6, 7):
        q(CELL, "m", f"One cell divides by mitosis {k} times in a row, and all daughter cells also divide. How many cells are formed?", 2**k, [2 * k, k * k + 1, 2 ** (k - 1), 2 ** (k + 1)], "Each division doubles the number of cells.", f"Number = 2 to the power {k} = {2**k}.", "All these cells have the same number of chromosomes as the first cell, because mitosis does not change it.")
    for e in (10000, 20000, 50000, 8000):
        for lvl, nm in ((1, "primary consumers"), (2, "secondary consumers")):
            ans = e / 10**lvl
            q(ECO, "m", f"The producers of a food chain have {d(e)} kJ of energy. By the 10% rule, about how much reaches the {nm}?", ans, [e, ans * 10 if lvl == 2 else e / 100, ans / 2, e * 0.9], "Only about 10% of the energy at one level passes to the next.", f"Energy = {d(e)}" + " x 10%" * lvl + f" = {d(ans)} kJ.", "The rest is lost mainly as heat in respiration, which is why food chains are short.", fmt=lambda v: d(v) + " kJ")
    for n0, gen, hrs in ((1, 20, 2), (10, 20, 1), (100, 30, 2), (5, 20, 2), (50, 60, 4), (1000, 30, 3), (1, 20, 3), (200, 15, 1)):
        k = hrs * 60 // gen
        q(MIC, "h", f"A culture starts with {d(n0)} bacteri{'um' if n0 == 1 else 'a'} that divide{'s' if n0 == 1 else ''} every {gen} minutes. How many are there after {hrs} hour{'s' if hrs > 1 else ''}, if none die?", n0 * 2**k, [n0 * k * 2, n0 * 2 ** (k - 1), n0 * 2 ** (k + 1), n0 * k * k + 1], f"Number of divisions = {hrs * 60} / {gen} = {k}.", f"Each division doubles the number: {d(n0)} x 2 to the power {k} = {d(n0)} x {d(2**k)}.", f"= {d(n0 * 2**k)}. Real growth slows down when food runs short and wastes collect.")
    for rate, sv in ((72, 70), (70, 80), (60, 75), (80, 65), (100, 70), (75, 60)):
        q(HUM, "m", f"A person's heart beats {rate} times a minute and pumps {sv} mL in each beat. The cardiac output is:", rate * sv / 1000, [rate * sv / 100, (rate + sv) / 10, rate * sv / 500, sv / rate], "Cardiac output = Heart rate x Stroke volume.", f"= {rate} x {sv} = {d(rate * sv)} mL in one minute.", f"= {d(rate * sv / 1000, 3)} litres per minute. The normal value at rest is about 5 litres per minute.", fmt=lambda v: d(v, 2) + " L/min")
    for rate, tv in ((12, 500), (15, 500), (16, 450), (20, 400), (14, 550)):
        q(HUM, "m", f"A person takes {rate} breaths a minute and breathes in {tv} mL each time. How much air is breathed in per minute?", rate * tv / 1000, [rate * tv / 100, tv / rate, (rate + tv) / 100, rate * tv / 2000], "Air per minute = Number of breaths x Air in each breath (tidal volume).", f"= {rate} x {tv} = {d(rate * tv)} mL.", f"= {d(rate * tv / 1000)} litres. It rises during exercise, because the muscles need more oxygen.", fmt=lambda v: d(v, 2) + " litres")
    for what, parents, num, den, why in (
        ("a baby being a girl", "any two parents", 1, 2, "The father gives an X or a Y chromosome with equal chance, and an X gives a girl."),
        ("a child having albinism (aa)", "two carriers (Aa x Aa)", 1, 4, "The cross gives AA, Aa, Aa and aa, and only aa shows the condition."),
        ("a child being a carrier (Aa)", "two carriers (Aa x Aa)", 1, 2, "The cross gives AA, Aa, Aa and aa, so two out of four are Aa."),
        ("a son being colour-blind", "a carrier mother and a father with normal sight", 1, 2, "A son gets his only X from his mother, and one of her two X chromosomes has the gene."),
        ("a daughter being colour-blind", "a carrier mother and a father with normal sight", 0, 1, "Every daughter gets a normal X from her father, so she can only be normal or a carrier."),
    ):
        q(GEN, "h", f"What is the chance of {what}, for {parents}?", num / den, [3 / 4, 1 / 8, 1, 1 / 4, 1 / 2], why, f"So the probability is {fr(num / den)}.", "The chance is the same for every birth; earlier children do not change it.", fmt=fr)
    return c.out
