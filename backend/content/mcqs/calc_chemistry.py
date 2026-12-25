"""Chemistry questions with numbers and formulas; every answer is computed here."""


from math import isqrt

from content.mcqs.calc import Calc, d, r2, unit

ATOM, BOND, STATE, STO, THERMO, EQ, ACID, ELEC, PT, ORG = (
    "Atomic Structure", "Chemical Bonding", "States of Matter", "Stoichiometry", "Thermochemistry",
    "Chemical Equilibrium", "Acids, Bases and Salts", "Electrochemistry", "Periodic Table", "Organic Chemistry",
)
M = {"H": 1, "C": 12, "N": 14, "O": 16, "Na": 23, "Mg": 24, "Al": 27, "S": 32, "Ca": 40, "Fe": 56, "K": 39, "P": 31}
UP = str.maketrans("0123456789-", "⁰¹²³⁴⁵⁶⁷⁸⁹⁻")


def config(z):
    out = []
    for name, cap in (("1s", 2), ("2s", 2), ("2p", 6), ("3s", 2), ("3p", 6), ("4s", 2), ("3d", 10)):
        k = min(z, cap)
        if k:
            out.append(name + str(k).translate(UP))
        z -= k
    return " ".join(out)


def mass(parts):
    return sum(M[e] * n for e, n in parts)


def spell(parts):
    return " + ".join(f"{n} x {M[e]}" if n > 1 else str(M[e]) for e, n in parts)


def h(n):
    return "" if n == 1 else str(n)


def questions():
    c = Calc()
    q, p = c.ask, c.pick
    for name, z, a in (("carbon", 6, 14), ("sodium", 11, 23), ("chlorine", 17, 37), ("iron", 26, 56), ("uranium", 92, 235), ("calcium", 20, 40), ("potassium", 19, 39), ("copper", 29, 65)):
        q(ATOM, "e", f"How many neutrons are there in an atom of {name} with atomic number {z} and mass number {a}?", a - z, [z, a, a + z, a - z + 1], "Mass number = Protons + Neutrons, and atomic number = Protons.", f"Neutrons = {a} - {z} = {a - z}.", f"The atom has {z} protons, and when it is neutral it has {z} electrons as well.")
    for ion, z, ch in (("Na⁺", 11, 1), ("Ca²⁺", 20, 2), ("Cl⁻", 17, -1), ("O²⁻", 8, -2), ("Al³⁺", 13, 3), ("Fe³⁺", 26, 3), ("S²⁻", 16, -2), ("N³⁻", 7, -3)):
        q(ATOM, "e", f"The atomic number of the element is {z}. How many electrons does its ion {ion} have?", z - ch, [z, z + ch, abs(ch), z - ch + 1], f"The neutral atom has {z} electrons, the same as the number of protons.", f"A charge of {ion[-2:] if len(ion) > 3 or ion[1] in '²³' else ion[-1]} means that {abs(ch)} electron{'s were' if abs(ch) > 1 else ' was'} {'lost' if ch > 0 else 'gained'}.", f"Electrons = {z} {'-' if ch > 0 else '+'} {abs(ch)} = {z - ch}. The number of protons does not change.")
    names = {7: "nitrogen", 10: "neon", 11: "sodium", 12: "magnesium", 14: "silicon", 15: "phosphorus", 17: "chlorine", 19: "potassium", 20: "calcium", 26: "iron"}
    for z, name in names.items():
        right = config(z)
        wrong = [config(z - 1), config(z + 1), config(z + 2)]
        p(ATOM, "medium", f"The electronic configuration of {name} (atomic number {z}) is:", right, wrong, f"{name[0].upper()}{name[1:]} has {z} electrons, and they fill the orbitals of lowest energy first.", "The order of filling is 1s, 2s, 2p, 3s, 3p, 4s, 3d; an s subshell holds 2, a p subshell 6 and a d subshell 10 electrons.", f"This gives {right}. Check that the small numbers add up to {z}.")
    for n in (2, 3, 4, 5, 1):
        q(ATOM, "m", f"What is the greatest number of electrons that a shell with principal quantum number n = {n} can hold?", 2 * n * n, [n * n if n > 1 else 1, 8 if n != 2 else 18, 2 * n if n > 1 else 8, 4 * n + 2], "The capacity of a shell is 2n².", f"= 2 x {n}² = 2 x {n * n} = {2 * n * n}.", f"There are n² = {n * n} orbital{'s' if n > 1 else ''} in this shell, and each can hold two electrons.")
    for name, z in (("nitrogen", 7), ("oxygen", 8), ("phosphorus", 15), ("magnesium", 12), ("chlorine", 17), ("carbon", 6), ("aluminium", 13), ("argon", 18)):
        cf, val = config(z), (z - 2) if z <= 10 else z - 10
        grp = val if val <= 2 else val + 10
        q(PT, "m", f"In which group of the modern periodic table is {name} (atomic number {z}) placed?", grp, [val if val != grp else 12, z if z not in (grp,) else z + 1, grp - 1, grp + 1 if grp < 18 else 16], f"Electronic configuration: {cf}.", f"The outer shell has {val} electrons.", f"For s-block elements the group is the number of outer electrons; for p-block elements, add 10. So the group is {grp}.", fmt=lambda v: f"Group {d(v)}")
    comps = [("H2O", [("H", 2), ("O", 1)]), ("CO2", [("C", 1), ("O", 2)]), ("NH3", [("N", 1), ("H", 3)]), ("CaCO3", [("Ca", 1), ("C", 1), ("O", 3)]), ("H2SO4", [("H", 2), ("S", 1), ("O", 4)]), ("NaOH", [("Na", 1), ("O", 1), ("H", 1)]), ("C6H12O6", [("C", 6), ("H", 12), ("O", 6)]), ("HNO3", [("H", 1), ("N", 1), ("O", 3)]), ("Na2CO3", [("Na", 2), ("C", 1), ("O", 3)]), ("Fe2O3", [("Fe", 2), ("O", 3)])]
    given = "(H = 1, C = 12, N = 14, O = 16, Na = 23, S = 32, Ca = 40, Fe = 56)"
    for f, parts in comps:
        m = mass(parts)
        q(STO, "e", f"What is the molar mass of {f}? {given}", m, [sum(M[e] for e, _ in parts), m + 16, m - 1, m + 2], "Molar mass is the sum of the atomic masses, each multiplied by its number of atoms.", f"{f}: {spell(parts)} = {m} g/mol.", "Leaving out the small numbers of the formula is the usual mistake.", fmt=unit("g/mol"))
    for f, m, n in (("H2O", 18, 3), ("CO2", 44, 0.5), ("NaOH", 40, 2.5), ("CaCO3", 100, 0.75), ("CH4", 16, 4), ("NH3", 17, 2), ("H2SO4", 98, 1.5), ("O2", 32, 0.25)):
        w = n * m
        q(STO, "e", f"How many moles are there in {d(w)} g of {f} (molar mass {m} g/mol)?", n, [m / w if n != 1 else 2, w * m, n + 1, n * 2], "Moles = Mass in grams / Molar mass.", f"= {d(w)} / {m} = {d(n)} mol.", "Turning the fraction upside down is a common mistake. The mass goes on top.", fmt=unit("mol"))
    for f, m, n in (("Na2CO3", 106, 0.5), ("HNO3", 63, 2), ("SO2", 64, 0.25), ("C6H12O6", 180, 0.1), ("N2", 28, 3.5), ("Fe2O3", 160, 0.2)):
        q(STO, "e", f"What is the mass of {d(n)} mol of {f} (molar mass {m} g/mol)?", n * m, [m / n, m, m + n, n * m * 2], "Mass = Moles x Molar mass.", f"= {d(n)} x {m} = {d(n * m)} g.", f"One mole of {f} has a mass of {m} g, so {'more' if n > 1 else 'less'} than one mole weighs {'more' if n > 1 else 'less'} than this.", fmt=unit("g"))
    for f, n in (("CO2", 2), ("O2", 0.5), ("H2", 3), ("NH3", 1.5), ("CH4", 0.25), ("N2", 4), ("SO2", 2.5)):
        q(STO, "m", f"What volume does {d(n)} mol of {f} gas take up at STP (molar volume 22.4 dm³)?", n * 22.4, [22.4 / n, n * 24, 22.4, n * 11.2], "At STP (0 °C and 1 atm) one mole of any ideal gas takes up 22.4 dm³.", f"Volume = {d(n)} x 22.4 = {d(n * 22.4)} dm³.", "The volume depends on the number of moles and not on the kind of gas.", fmt=unit("dm³"))
    for f, n in (("water", 2), ("carbon dioxide", 0.5), ("oxygen gas", 3), ("methane", 5), ("ammonia", 0.25)):
        q(STO, "m", f"How many molecules are there in {d(n)} mol of {f}? (Avogadro's number = 6.02 x 10²³)", n * 6.02, [6.02, 6.02 / n, n * 12.04, n * 60.2], "One mole of any substance has 6.02 x 10²³ particles.", f"Molecules = {d(n)} x 6.02 x 10²³ = {d(n * 6.02)} x 10²³.", "The number is the same for one mole of every substance, but the mass of one mole is different.", fmt=lambda v: d(v) + " x 10²³")
    for f, parts, e in (("CaCO3", comps[3][1], "Ca"), ("NaOH", comps[5][1], "O"), ("C6H12O6", comps[6][1], "C"), ("Fe2O3", comps[9][1], "Fe"), ("CH4", [("C", 1), ("H", 4)], "C"), ("SO3", [("S", 1), ("O", 3)], "S"), ("MgO", [("Mg", 1), ("O", 1)], "Mg")):
        m, n = mass(parts), dict(parts)[e]
        v = n * M[e] / m * 100
        w = {"Ca": "calcium", "O": "oxygen", "C": "carbon", "Fe": "iron", "S": "sulphur", "Mg": "magnesium"}[e]
        q(STO, "m", f"The percentage by mass of {w} in {f} is ({', '.join(f'{x} = {M[x]}' for x, _ in parts)}):", v, [100 - v, n / sum(k for _, k in parts) * 100, M[e] / m * 100 / 2, v + 10], f"Molar mass of {f} = {spell(parts)} = {m} g/mol.", f"Mass of {w} in one mole = {n * M[e]} g.", f"Percentage = {n * M[e]} / {m} x 100 = {r2(v)}%. All the percentages of a compound add up to 100.", fmt=lambda v: r2(v) + "%")
    for g, prod, k1, k2, m1, m2, w1 in (("CaCO3", "CO2", 1, 1, 100, 44, 50), ("CaCO3", "CaO", 1, 1, 100, 56, 25), ("CH4", "H2O", 1, 2, 16, 18, 32), ("H2", "H2O", 2, 2, 2, 18, 8), ("Mg", "MgO", 2, 2, 24, 40, 12), ("C", "CO2", 1, 1, 12, 44, 36)):
        eqn = {"CaCO3": "CaCO3 → CaO + CO2", "CH4": "CH4 + 2O2 → CO2 + 2H2O", "H2": "2H2 + O2 → 2H2O", "Mg": "2Mg + O2 → 2MgO", "C": "C + O2 → CO2"}[g]
        n = w1 / m1
        v = n * k2 / k1 * m2
        q(STO, "h", f"In the reaction {eqn}, what mass of {prod} is formed from {w1} g of {g}? (molar masses: {g} = {m1}, {prod} = {m2})", v, [w1 * m1 / m2, n * m2 / 2, w1, n * m2 * 3], f"Moles of {g} = {w1} / {m1} = {d(n)} mol.", f"From the equation, {k1} mol of {g} gives {k2} mol of {prod}, so moles of {prod} = {d(n * k2 / k1)} mol.", f"Mass = {d(n * k2 / k1)} x {m2} = {d(v)} g. Always go through moles, not directly from grams to grams.", fmt=unit("g"))
    for th, ac in ((50, 40), (20, 15), (80, 60), (25, 22), (40, 18), (60, 45)):
        q(STO, "m", f"The theoretical yield of a reaction is {th} g, but only {ac} g is obtained. The percentage yield is:", ac / th * 100, [th / ac * 100, 100 - ac / th * 100, th - ac, ac], "Percentage yield = Actual yield / Theoretical yield x 100.", f"= {ac} / {th} x 100 = {d(ac / th * 100)}%.", "It is normally less than 100% because of side reactions and losses during filtering and drying.", fmt=lambda v: d(v, 2) + "%")
    for n, vol in ((2, 4), (0.5, 0.25), (3, 1.5), (0.1, 0.5), (1.2, 2), (0.75, 3), (4, 5)):
        q(STO, "e", f"{d(n)} mol of a salt is dissolved to make {d(vol)} dm³ of solution. The molarity is:", n / vol, [n * vol, vol / n, n + vol, n / vol * 10], "Molarity = Moles of solute / Volume of solution in dm³.", f"= {d(n)} / {d(vol)} = {d(n / vol)} mol/dm³.", "The volume is that of the whole solution, not of the water that was added.", fmt=unit("mol/dm³"))
    for m1, v1, v2 in ((2, 100, 400), (6, 50, 300), (1, 250, 500), (12, 25, 100), (5, 40, 200)):
        q(STO, "m", f"{v1} cm³ of {m1} M acid is diluted with water to {v2} cm³. The new molarity is:", m1 * v1 / v2, [m1 * v2 / v1, m1 * v1 / (v1 + v2), m1, m1 / 10], "On dilution the moles of solute do not change, so M1V1 = M2V2.", f"M2 = {m1} x {v1} / {v2} = {d(m1 * v1 / v2)} M.", f"{v2} cm³ is the final volume, so {v1} must not be added to it. Dilution always lowers the molarity.", fmt=unit("M"))
    for p1, v1, p2 in ((1, 6, 2), (2, 9, 3), (4, 5, 1), (1, 20, 5), (3, 8, 6), (2, 15, 10)):
        q(STATE, "e", f"A gas has a volume of {v1} dm³ at {p1} atm. What is its volume at {p2} atm, if the temperature stays the same?", p1 * v1 / p2, [v1 * p2 / p1, v1, v1 + p2, v1 * p2], "Boyle's law: P1V1 = P2V2 at constant temperature.", f"V2 = {p1} x {v1} / {p2} = {d(p1 * v1 / p2)} dm³.", f"The pressure {'increased' if p2 > p1 else 'decreased'}, so the volume must {'decrease' if p2 > p1 else 'increase'}, which agrees with the answer.", fmt=unit("dm³"))
    for v1, t1, t2 in ((3, 27, 127), (6, 27, 327), (5, -73, 127), (4, 127, 27), (9, 27, 227), (2, 0, 273)):
        k1, k2 = t1 + 273, t2 + 273
        q(STATE, "m", f"A gas has a volume of {v1} dm³ at {t1} °C. What is its volume at {t2} °C, if the pressure stays the same?", v1 * k2 / k1, [v1 * k1 / k2, v1 * t2 / t1 if t1 > 0 else v1 + 1, v1, v1 * 3], "Charles's law: V1/T1 = V2/T2, with temperature in kelvin.", f"T1 = {t1} + 273 = {k1} K, and T2 = {t2} + 273 = {k2} K.", f"V2 = {v1} x {k2} / {k1} = {d(v1 * k2 / k1)} dm³. Using °C directly gives a wrong answer.", fmt=unit("dm³"))
    for a, ma, b, mb in (("hydrogen", 2, "oxygen", 32), ("helium", 4, "sulphur dioxide", 64), ("methane", 16, "sulphur dioxide", 64), ("hydrogen", 2, "a gas of molar mass 50 g/mol", 50), ("helium", 4, "a gas of molar mass 100 g/mol", 100)):
        r = isqrt(mb // ma)
        q(STATE, "h", f"How many times faster does {a} (molar mass {ma} g/mol) diffuse than {b}{f' (molar mass {mb} g/mol)' if 'molar' not in b else ''} under the same conditions?", r, [mb // ma, mb - ma, r * 2, r + 1], "Graham's law: the ratio of rates is the square root of the inverse ratio of molar masses.", f"Ratio = √({mb} / {ma}) = √{mb // ma} = {r}.", f"Taking {mb // ma} without the square root is the usual mistake. The lighter gas is always faster.", fmt=lambda v: d(v) + " times")
    for ps in ((0.2, 0.5, 0.3), (1.2, 0.8, 0.5), (300, 250, 210), (40, 60, 75), (2, 3, 1.5)):
        q(STATE, "e", f"Three gases that do not react are in one container, with partial pressures of {d(ps[0])}, {d(ps[1])} and {d(ps[2])} kPa. The total pressure is:", sum(ps), [max(ps), sum(ps) / 3 if (sum(ps) * 1000) % 3 == 0 else sum(ps) / 2, ps[0] * ps[1], sum(ps) - ps[2]], "Dalton's law: the total pressure is the sum of the partial pressures.", f"Total = {d(ps[0])} + {d(ps[1])} + {d(ps[2])} = {d(sum(ps))} kPa.", "Each gas presses on the walls as if it were alone in the container.", fmt=unit("kPa"))
    for m, dt in ((100, 20), (250, 10), (50, 40), (500, 15), (200, 25), (150, 30)):
        v = m * 4.2 * dt / 1000
        q(THERMO, "m", f"How much heat is needed to raise the temperature of {m} g of water by {dt} °C? (specific heat 4.2 J/g °C)", v, [m * dt / 1000, v * 10, m * 4.2 / 1000, 4.2 * dt], "Heat = Mass x Specific heat x Change in temperature (q = mcΔT).", f"= {m} x 4.2 x {dt} = {d(m * 4.2 * dt)} J.", f"= {d(v)} kJ. Water has a high specific heat, so it warms up slowly.", fmt=unit("kJ"))
    for hr, hp in ((120, 40), (-50, -210), (30, 175), (-240, -90), (85, -65), (-20, 60)):
        v = hp - hr
        q(THERMO, "h", f"The enthalpy of the reactants is {hr} kJ and that of the products is {hp} kJ. The enthalpy change of the reaction is:", v, [-v, hp + hr if hp + hr != v else v + 10, hr, hp], "Enthalpy change = Enthalpy of products - Enthalpy of reactants.", f"= {hp} - ({hr}) = {v} kJ.", f"The sign is {'negative, so heat is given out and the reaction is exothermic' if v < 0 else 'positive, so heat is taken in and the reaction is endothermic'}.", fmt=unit("kJ"), neg=True)
    for h1, h2 in ((-394, 283), (-110, -283), (90, -150), (-75, -210), (240, -60)):
        q(THERMO, "h", f"A reaction takes place in two steps with enthalpy changes of {h1} kJ and {h2} kJ. The enthalpy change of the whole reaction is:", h1 + h2, [h1 - h2, h2 - h1, h1, h2], "By Hess's law, the total enthalpy change is the sum of the changes of all steps.", f"= ({h1}) + ({h2}) = {h1 + h2} kJ.", "The path does not matter; only the first and the last states decide the total. Keep the signs while adding.", fmt=unit("kJ"), neg=True)
    for a, b, x in ((2, 4, 16), (0.5, 0.2, 0.4), (1, 3, 6), (0.1, 0.5, 0.2), (5, 2, 20), (4, 0.5, 1)):
        q(EQ, "m", f"For the equilibrium A + B ⇌ C, the concentrations are [A] = {d(a)}, [B] = {d(b)} and [C] = {d(x)} mol/dm³. The value of Kc is:", x / (a * b), [a * b / x, x / (a + b), a * b * x, x / a], "Kc = [C] / ([A][B]): products on top and reactants below.", f"= {d(x)} / ({d(a)} x {d(b)}) = {d(x)} / {d(a * b)} = {d(x / (a * b))}.", "The concentrations of the reactants are multiplied, not added.")
    for eqn, lt, r in (("N2 + 3H2 ⇌ 2NH3", 4, 2), ("H2 + I2 ⇌ 2HI", 2, 2), ("2SO2 + O2 ⇌ 2SO3", 3, 2), ("N2O4 ⇌ 2NO2", 1, 2), ("PCl5 ⇌ PCl3 + Cl2", 1, 2), ("N2 + O2 ⇌ 2NO", 2, 2)):
        dn = r - lt
        text = {0: "Kp = Kc", 1: "Kp = Kc(RT)", -1: "Kp = Kc / (RT)", -2: "Kp = Kc / (RT)²"}[dn]
        p(EQ, "hard", f"All substances are gases in {eqn}. Which relation is correct?", text, [t for t in ("Kp = Kc", "Kp = Kc(RT)", "Kp = Kc / (RT)", "Kp = Kc / (RT)²") if t != text], "Kp = Kc(RT) raised to Δn, where Δn = moles of gaseous products - moles of gaseous reactants.", f"Here Δn = {r} - {lt} = {dn}.", f"So {text}." + (" The two constants are equal when the number of gas moles does not change." if dn == 0 else " A negative Δn puts RT below the line." if dn < 0 else " A positive Δn keeps RT on top."))
        eff = {0: "The position does not change"}.get(dn, "It shifts to the right" if dn < 0 else "It shifts to the left")
        p(EQ, "medium", f"In the gas equilibrium {eqn}, what happens when the pressure is increased?", eff, [t for t in ("It shifts to the right", "It shifts to the left", "The position does not change", "The reaction stops completely") if t != eff], "Higher pressure favours the side with fewer moles of gas.", f"Here there are {lt} mol of gas on the left and {r} mol on the right.", "Both sides are equal, so pressure has no effect on the position." if dn == 0 else f"The {'right' if dn < 0 else 'left'} side has fewer moles, so the equilibrium shifts to the {'right' if dn < 0 else 'left'}.")
    for n in (1, 2, 3, 5, 9, 11, 6):
        kind = "acidic" if n < 7 else "basic"
        q(ACID, "e", f"The hydrogen ion concentration of a solution is {10**-n:.{n}f} mol/dm³ (10{str(-n).translate(UP)}). Its pH is:", n, [14 - n, 10 - n if n != 5 else 4, n + 2, 7], "pH = -log [H⁺], where the logarithm is to the base 10.", f"= -log 10{str(-n).translate(UP)} = {n}.", f"The solution is {kind}, because its pH is {'less' if n < 7 else 'more'} than 7. The pOH would be 14 - {n} = {14 - n}.")
    for n in (3, 5, 10, 12, 4):
        q(ACID, "e", f"The pH of a solution at 25 °C is {n}. Its pOH is:", 14 - n, [n, 7, 14 + n, abs(7 - n)], "At 25 °C, pH + pOH = 14.", f"pOH = 14 - {n} = {14 - n}.", f"Since the pH is {'less' if n < 7 else 'more'} than 7, the solution is {'acidic' if n < 7 else 'basic'}. This relation comes from Kw = 10⁻¹⁴.")
    for n in (1, 2, 3, 4):
        conc = 10**-n
        q(ACID, "m", f"What is the pH of {d(conc)} M NaOH solution at 25 °C (fully ionised)?", 14 - n, [n, 14, 7, 7 + n if 7 + n != 14 - n else 8], f"[OH⁻] = {d(conc)} = 10{str(-n).translate(UP)} mol/dm³, so pOH = {n}.", f"pH = 14 - pOH = 14 - {n} = {14 - n}.", f"The answer {n} would be the pH of an acid of the same strength. A base must have a pH above 7.")
    for a, b in ((3, 5), (2, 4), (4, 7), (1, 3), (5, 6)):
        q(ACID, "h", f"How many times is the hydrogen ion concentration at pH {a} greater than at pH {b}?", 10 ** (b - a), [b - a, 10 * (b - a) if b - a > 1 else 2, 2 ** (b - a) if b - a > 1 else 5, b * 10], "The pH scale is logarithmic: a fall of 1 unit means ten times more hydrogen ions.", f"Difference = {b} - {a} = {b - a} unit{'s' if b - a > 1 else ''}.", f"Ratio = 10 to the power {b - a} = {d(10 ** (b - a))}. The lower the pH, the stronger the acidity.", fmt=lambda v: d(v) + " times")
    for ma, va, mb in ((0.1, 25, 0.05), (0.2, 50, 0.1), (0.5, 20, 0.25), (1, 30, 0.5), (0.1, 40, 0.2)):
        q(ACID, "m", f"What volume of {mb} M NaOH exactly neutralises {va} cm³ of {ma} M HCl?", ma * va / mb, [va, va * mb / ma, ma * va / mb + 10, ma * va / mb * 3], "HCl + NaOH → NaCl + H2O, so one mole of acid needs one mole of base.", f"Hence MaVa = MbVb, and Vb = {ma} x {va} / {mb}.", f"= {d(ma * va / mb)} cm³. The {'weaker' if mb < ma else 'stronger'} solution of base is needed in a {'larger' if mb < ma else 'smaller'} volume.", fmt=unit("cm³"))
    for f, e, ans, why in (
        ("KMnO4", "Mn", 7, "K = +1 and 4 O = -8, so 1 + x - 8 = 0"), ("H2SO4", "S", 6, "2 H = +2 and 4 O = -8, so 2 + x - 8 = 0"),
        ("HNO3", "N", 5, "H = +1 and 3 O = -6, so 1 + x - 6 = 0"), ("K2Cr2O7", "Cr", 6, "2 K = +2 and 7 O = -14, so 2 + 2x - 14 = 0"),
        ("NH3", "N", -3, "3 H = +3, so x + 3 = 0"), ("CO2", "C", 4, "2 O = -4, so x - 4 = 0"), ("H2S", "S", -2, "2 H = +2, so 2 + x = 0"),
        ("HClO4", "Cl", 7, "H = +1 and 4 O = -8, so 1 + x - 8 = 0"), ("CH4", "C", -4, "4 H = +4, so x + 4 = 0"), ("Fe2O3", "Fe", 3, "3 O = -6, so 2x - 6 = 0"),
    ):
        q(ELEC, "m", f"The oxidation number of {e} in {f} is:", ans, [-ans, ans - 2, ans + 2, ans - 1], "The oxidation numbers in a neutral compound add up to zero. H is usually +1 and O is usually -2.", f"{why}.", f"Solving gives x = {'+' if ans > 0 else ''}{ans}.", fmt=lambda v: ("+" if v > 0 else "") + d(v), neg=True)
    for a, ea, b, eb in (("Zn", -0.76, "Cu", 0.34), ("Zn", -0.76, "Ag", 0.80), ("Fe", -0.44, "Cu", 0.34), ("Mg", -2.37, "Zn", -0.76), ("Al", -1.66, "Fe", -0.44), ("Ni", -0.25, "Ag", 0.80)):
        v = eb - ea
        q(ELEC, "h", f"The standard reduction potentials are {a} = {ea} V and {b} = {'+' if eb > 0 else ''}{eb} V. The EMF of the cell made from them is:", v, [abs(eb + ea), v / 2, abs(ea), v + 0.1], "EMF = Reduction potential of cathode - Reduction potential of anode.", f"{a} has the lower value, so it is the anode, and {b} is the cathode.", f"EMF = {eb} - ({ea}) = {d(v)} V. A positive value shows that the cell works on its own.", fmt=unit("V"))
    for i, t in ((2, 5), (0.5, 20), (3, 10), (5, 2), (1.5, 30)):
        q(ELEC, "e", f"A current of {i} A passes through a solution for {t} minutes. How much charge passes?", i * t * 60, [i * t, i * t * 6, t * 60 / i, i * 60], "Charge = Current x Time in seconds (Q = It).", f"Time = {t} x 60 = {t * 60} s.", f"Q = {i} x {t * 60} = {d(i * t * 60)} C. Leaving the time in minutes is the usual mistake.", fmt=unit("C"))
    for ion, n, k in (("Cu²⁺", 2, 1), ("Al³⁺", 3, 1), ("Ag⁺", 1, 2), ("Al³⁺", 3, 0.5), ("Zn²⁺", 2, 3)):
        q(ELEC, "h", f"How many faradays are needed to deposit {d(k)} mol of the metal from {ion} ions?", n * k, [k if n > 1 else 1, n + k if n + k != n * k else n * k + 2, k / n if n > 1 else 4, n * k + 1], "One faraday is the charge of one mole of electrons, about 96,500 C.", f"Each {ion} ion needs {n} electron{'s' if n > 1 else ''} to become a metal atom.", f"Faradays = {d(k)} x {n} = {d(n * k)}.", fmt=unit("F"))
    root = {1: "meth", 2: "eth", 3: "prop", 4: "but", 5: "pent", 6: "hex", 7: "hept", 8: "oct"}
    for n in (3, 4, 5, 6, 8):
        for end, dh, gen in (("ane", 2, "CnH2n+2"), ("ene", 0, "CnH2n"), ("yne", -2, "CnH2n-2")):
            right = f"C{n}H{2 * n + dh}"
            wrong = [f"C{n}H{2 * n + x}" for x in (2, 0, -2, 4) if x != dh][:3]
            fam = {"ane": "alkane with only single bonds", "ene": "alkene with one double bond", "yne": "alkyne with one triple bond"}[end]
            p(ORG, "easy" if end == "ane" else "medium", f"The molecular formula of {root[n]}{end} is:", right, wrong, f"The part \"{root[n]}\" means {n} carbon atoms, and the ending \"{end}\" shows an {fam}.", f"General formula: {gen}.", f"With n = {n}, the formula is {right}. Each extra bond between carbon atoms removes two hydrogen atoms.")
    for n in (1, 2, 3, 4, 5):
        right = f"C{h(n)}H{2 * n + 1}OH"
        p(ORG, "easy", f"The formula of {root[n]}anol is:", right, [f"C{h(n)}H{2 * n + 2}OH", f"C{h(n + 1)}H{2 * n + 3}OH", f"C{h(n)}H{2 * n}O" if n > 1 else "HCOOH"], f"The part \"{root[n]}\" means {n} carbon atom{'s' if n > 1 else ''}, and \"ol\" shows an alcohol with an -OH group.", "Alcohols have the general formula CnH2n+1OH.", f"With n = {n}, the formula is {right}.")
    for f, sig, pis, why in (("ethane (C2H6)", 7, 0, "one C-C bond and six C-H bonds"), ("ethene (C2H4)", 5, 1, "one C-C and four C-H sigma bonds, and one pi bond"), ("ethyne (C2H2)", 3, 2, "one C-C and two C-H sigma bonds, and two pi bonds"), ("carbon dioxide (CO2)", 2, 2, "two double bonds, each with one sigma and one pi bond"), ("nitrogen (N2)", 1, 2, "one triple bond with one sigma and two pi bonds")):
        right = f"{sig} sigma and {pis} pi"
        p(BOND, "medium", f"How many sigma and pi bonds are there in a molecule of {f}?", right, [f"{sig + 1} sigma and {pis} pi", f"{sig} sigma and {pis + 1} pi", f"{sig + 2} sigma and {pis + 1} pi"], "A single bond is one sigma bond, a double bond is one sigma and one pi, and a triple bond is one sigma and two pi.", f"This molecule has {why}.", f"So there are {right} bonds.")
    for name, bonds, lone in (("ammonia (NH3)", 3, 1), ("water (H2O)", 2, 2), ("methane (CH4)", 4, 0), ("hydrogen fluoride (HF), around fluorine", 1, 3)):
        q(BOND, "e", f"How many lone pairs of electrons are on the central or named atom in {name}?", lone, [bonds if bonds != lone else 4, lone + 1, lone + 2, 4], f"The atom has {2 * (bonds + lone)} electrons around it, which is {bonds + lone} pairs.", f"{bonds} of these pairs {'are' if bonds > 1 else 'is'} used in bonding with hydrogen.", f"Lone pairs = {bonds + lone} - {bonds} = {lone}. Lone pairs push bonding pairs closer together and change the shape.")
    for a, ea, b, eb in (("H", 2.1, "Cl", 3.0), ("H", 2.1, "F", 4.0), ("C", 2.5, "O", 3.5), ("Na", 0.9, "Cl", 3.0)):
        q(BOND, "m", f"The electronegativity values are {a} = {ea} and {b} = {eb}. The difference, which shows how polar the bond is, equals:", eb - ea, [ea + eb, (ea + eb) / 2, eb, eb - ea + 0.5], f"Difference = {eb} - {ea} = {d(eb - ea)}.", f"The bonding electrons are pulled towards {b}, which gets the negative end.", "A difference of more than about 1.7 usually makes a bond mainly ionic; a smaller one makes it polar covalent.")
    return c.out
