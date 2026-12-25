"""Economics calculation questions; every answer is computed here."""

from fractions import Fraction as Fr

from content.mcqs.calc import Calc, d

BC, DS, MS, NI, MB, PF, IT = (
    "Basic Concepts", "Demand and Supply", "Market Structures", "National Income",
    "Money and Banking", "Public Finance", "International Trade",
)


def rs(x):
    return "Rs. " + d(x, 2)


def bn(x):
    return "Rs. " + d(x, 2) + " billion"


def questions():
    c = Calc()
    q = c.ask
    for tu in ((10, 18, 24, 28), (20, 36, 48, 56), (15, 27, 36, 42), (8, 15, 21, 26), (30, 54, 72, 84), (12, 22, 30, 36)):
        for k in (3,):
            q(BC, "m", f"Total utility from 1, 2, 3 and 4 units of a good is {tu[0]}, {tu[1]}, {tu[2]} and {tu[3]}. The marginal utility of unit number {k} is:", tu[k - 1] - tu[k - 2], [tu[k - 1], tu[k] - tu[k - 1], tu[k - 2] - tu[k - 3], tu[k - 1] / k],
              "Marginal utility is the change in total utility caused by one more unit.", f"Marginal utility of unit {k} = Total utility of {k} units - Total utility of {k - 1} units.", f"= {tu[k - 1]} - {tu[k - 2]} = {tu[k - 1] - tu[k - 2]}.")
    for would, pays in ((100, 70), (250, 180), (60, 35), (1200, 900), (45, 30), (500, 420)):
        q(BC, "e", f"A buyer is ready to pay Rs. {would:,} for an article but gets it for Rs. {pays:,}. His consumer's surplus is:", would - pays, [would + pays, pays, would],
          "Consumer's surplus = What the buyer is willing to pay - What he actually pays.", f"= {would:,} - {pays:,} = Rs. {would - pays:,}.", "It is a gain in satisfaction, not money that he receives.", fmt=rs)
    for p0, p1, q0, q1 in ((10, 12, 100, 70), (20, 18, 50, 60), (50, 40, 200, 220), (100, 110, 80, 76), (40, 50, 160, 120), (25, 20, 400, 440), (8, 10, 60, 45), (200, 180, 30, 36)):
        dp, dq = Fr(p1 - p0, p0) * 100, Fr(q1 - q0, q0) * 100
        e = abs(dq / dp)
        kind = "elastic" if e > 1 else "inelastic" if e < 1 else "unitary elastic"
        q(DS, "h", f"The price of a good changes from Rs. {p0} to Rs. {p1} and quantity demanded changes from {q0} to {q1} units. Price elasticity of demand, using the original values and ignoring the sign, is:", e, [abs(dp / dq), abs(q1 - q0) / abs(p1 - p0), e * 2, e + 1],
          f"Percentage change in quantity = ({q1} - {q0}) / {q0} x 100 = {d(dq)}%.", f"Percentage change in price = ({p1} - {p0}) / {p0} x 100 = {d(dp)}%.", f"Elasticity = {d(abs(dq))} / {d(abs(dp))} = {d(e)}.", f"Demand is {kind}, because the value is {'more than' if e > 1 else 'less than' if e < 1 else 'equal to'} 1.")
    for a, b, m, n in ((100, 2, 10, 1), (120, 3, 20, 2), (80, 1, 20, 2), (200, 5, 50, 5), (90, 4, 6, 3), (150, 2, 30, 4), (60, 3, 10, 2), (240, 6, 40, 4)):
        p = Fr(a - m, b + n)
        qty = a - b * p
        q(DS, "h", f"Demand is Qd = {a} - {b}P and supply is Qs = {m} + {n}P. The equilibrium price is:".replace(" 1P", " P"), p, [Fr(a + m, b + n), qty, Fr(a - m, b) if b > 1 else p + 3, p + 2],
          "At equilibrium, quantity demanded equals quantity supplied.", f"{a} - {b}P = {m} + {n}P, so {a - m} = {b + n}P.".replace(" 1P", " P"), f"P = {a - m} / {b + n} = {d(p, 2) if p.denominator in (1, 2, 4, 5) else str(p)}.", f"The quantity is then {a} - {b} x {d(p, 2) if p.denominator in (1, 2, 4, 5) else p} = {d(qty, 2) if qty.denominator in (1, 2, 4, 5) else qty} units.", fmt=lambda x: d(x, 2) if Fr(x).limit_denominator().denominator in (1, 2, 4, 5) else str(Fr(x).limit_denominator()))
    for i0, i1, q0, q1 in ((40000, 50000, 20, 30), (20000, 30000, 10, 12), (60000, 66000, 50, 60), (25000, 30000, 40, 36), (80000, 100000, 16, 20), (50000, 55000, 100, 95)):
        di, dq = Fr(i1 - i0, i0) * 100, Fr(q1 - q0, q0) * 100
        e = dq / di
        q(DS, "h", f"A family's income rises from Rs. {i0:,} to Rs. {i1:,} and its purchase of a good changes from {q0} to {q1} units. The income elasticity of demand is:", e, [-e, di / dq, e + 1, e - 1],
          f"Change in income = {d(di)}% and change in quantity = {d(dq)}%.", f"Income elasticity = {d(dq)} / {d(di)} = {d(e)}.", f"It is {'positive, so this is a normal good' if e > 0 else 'negative, so this is an inferior good'}.", neg=True)
    for fc, vc, n in ((5000, 7000, 100), (1200, 1800, 50), (8000, 4000, 200), (900, 2100, 60), (15000, 25000, 400), (600, 1400, 25)):
        q(MS, "e", f"Total fixed cost is Rs. {fc:,} and total variable cost is Rs. {vc:,} for {n} units. Average total cost is:", (fc + vc) / n, [vc / n, fc / n, (fc + vc) / n + 10, fc + vc],
          f"Total cost = Fixed + Variable = {fc:,} + {vc:,} = {rs(fc + vc)}.", f"Average cost = Total cost / Output = {fc + vc:,} / {n} = {rs((fc + vc) / n)}.", f"It is made up of average fixed cost {rs(fc / n)} and average variable cost {rs(vc / n)}.", fmt=rs)
    for n0, n1, t0, t1 in ((10, 11, 500, 540), (20, 21, 900, 962), (50, 51, 4000, 4075), (8, 9, 320, 372), (100, 101, 7000, 7058), (15, 16, 1200, 1285)):
        q(MS, "m", f"The total cost of {n0} units is Rs. {t0:,} and of {n1} units is Rs. {t1:,}. The marginal cost of the last unit is:", t1 - t0, [round(t1 / n1, 0), t0 / n0, t0 + t1, (t1 - t0) * 2],
          "Marginal cost is the addition to total cost from producing one more unit.", f"= {t1:,} - {t0:,} = Rs. {t1 - t0}.", "Dividing total cost by output would give the average cost, not the marginal cost.", fmt=rs)
    for p, n, tc in ((50, 200, 7500), (120, 40, 5200), (15, 1000, 11800), (80, 150, 9000), (250, 60, 16500), (30, 500, 12600)):
        pr = p * n - tc
        w = "profit" if pr > 0 else "loss"
        o = "loss" if pr > 0 else "profit"
        c.pick(MS, "medium", f"A firm sells {n:,} units at Rs. {p} each. Its total cost is Rs. {tc:,}. The result is a:", f"{w} of {rs(abs(pr))}", [f"{o} of {rs(abs(pr))}", f"{w} of {rs(p * n)}", f"{w} of {rs(abs(pr) + 500)}"],
               f"Total revenue = Price x Quantity = {p} x {n:,} = {rs(p * n)}.", f"Profit = Total revenue - Total cost = {p * n:,} - {tc:,} = {d(pr)}.", f"Revenue is {'more' if pr > 0 else 'less'} than cost, so there is a {w} of {rs(abs(pr))}.")
    for mc, inv in ((0.8, 100), (0.75, 200), (0.5, 60), (0.6, 80), (0.9, 50), (0.2, 40)):
        k = round(1 / (1 - mc), 4)
        q(NI, "m", f"The marginal propensity to consume is {mc}. The multiplier is:", k, [round(1 / mc, 2), round(mc / (1 - mc), 4), 1 - mc, k + 1],
          "Multiplier = 1 / (1 - MPC).", f"= 1 / (1 - {mc}) = 1 / {d(1 - mc)} = {d(k)}.", f"So every extra rupee of investment raises national income by Rs. {d(k)}.")
        q(NI, "h", f"MPC is {mc} and investment increases by Rs. {inv} billion. National income will rise by:", round(k * inv, 4), [inv, inv * mc, round(inv / mc, 2), k * inv * 2],
          f"First find the multiplier: 1 / (1 - {mc}) = {d(k)}.", f"Rise in income = Multiplier x Rise in investment = {d(k)} x {inv}.", f"= {bn(round(k * inv, 4))}. Income rises by more than the investment, because the money is spent again and again.", fmt=bn)
    for C, inv, G, X, M in ((600, 150, 120, 80, 100), (900, 220, 180, 150, 130), (450, 90, 110, 60, 95), (1500, 400, 300, 250, 320), (720, 160, 140, 90, 90), (2000, 550, 480, 300, 410)):
        q(NI, "h", f"In billions of rupees: consumption {C}, investment {inv}, government spending {G}, exports {X} and imports {M}. GDP by the expenditure method is:", C + inv + G + X - M, [C + inv + G + X + M, C + inv + G, C + inv + G - X + M],
          "GDP = C + I + G + (X - M).", f"= {C} + {inv} + {G} + ({X} - {M}).", f"= {bn(C + inv + G + X - M)}.", "Imports are deducted, because they were not produced inside the country.", fmt=bn)
    for inc, pop in ((48000, 240), (36000, 120), (90000, 300), (12500, 50), (66000, 220), (28000, 80)):
        q(NI, "e", f"A country has a national income of Rs. {inc:,} billion and a population of {pop} million. Its per capita income is:", inc * 1000 / pop, [inc / pop, inc * 100 / pop, pop * 1000, inc * 1500 / pop],
          "Per capita income = National income / Population.", f"Rs. {inc:,} billion = Rs. {inc * 1000:,} million, so divide {inc * 1000:,} by {pop}.", f"= {rs(inc * 1000 / pop)} per person.", "Remember that one billion is one thousand million.", fmt=rs)
    for a, b in ((200, 220), (125, 150), (160, 200), (250, 265), (80, 100), (150, 156)):
        q(NI, "m", f"The consumer price index rises from {a} to {b} in one year. The rate of inflation is:", (b - a) / a * 100, [b - a, round((b - a) / b * 100, 2), b / a * 10, (b - a) / a * 100 + 5],
          "Rate of inflation = (New index - Old index) / Old index x 100.", f"= ({b} - {a}) / {a} x 100 = {b - a} / {a} x 100.", f"= {d((b - a) / a * 100, 2)}%. The change must be divided by the old index; the difference in points is not the rate.", fmt=lambda x: d(x, 2) + "%")
    for y0, y1, c0, c1 in ((1000, 1200, 800, 950), (500, 600, 450, 510), (2000, 2500, 1600, 2000), (800, 900, 700, 790), (3000, 3400, 2500, 2700), (1500, 1600, 1300, 1365)):
        m = (c1 - c0) / (y1 - y0)
        q(NI, "m", f"Income rises from Rs. {y0:,} to Rs. {y1:,} and consumption from Rs. {c0:,} to Rs. {c1:,}. The marginal propensity to consume is:", m, [1 - m, round(c1 / y1, 2), round((y1 - y0) / (c1 - c0), 2), m / 2],
          "MPC = Change in consumption / Change in income.", f"= ({c1:,} - {c0:,}) / ({y1:,} - {y0:,}) = {c1 - c0} / {y1 - y0} = {d(m)}.", f"The rest, {d(1 - m)}, is the marginal propensity to save.")
    for M, V, T in ((500, 4, 200), (1000, 5, 250), (300, 6, 90), (800, 3, 120), (2000, 2, 500), (450, 8, 300)):
        q(MB, "h", f"By the quantity theory of money (MV = PT), money supply M is {M:,}, velocity V is {V} and transactions T are {T}. The price level P is:", M * V / T, [M / T, M * T / V if M * T / V < 1e6 else None, M / (V * T) if M / (V * T) > 1 else None, M * V / T + 2],
          "From MV = PT we get P = MV / T.", f"= ({M:,} x {V}) / {T} = {M * V:,} / {T} = {d(M * V / T)}.", "If M rises while V and T stay the same, P rises in the same proportion.")
    for dep, r in ((1000, 10), (5000, 20), (2000, 25), (800, 5), (12000, 12), (3000, 15)):
        q(MB, "m", f"The required reserve ratio is {r}%. A bank receives a new deposit of Rs. {dep:,}. The largest amount this bank can lend from it is:", dep * (100 - r) / 100, [dep * r / 100, dep, dep * 100 / r],
          f"Required reserve = {r}% of {dep:,} = {rs(dep * r / 100)}.", f"The bank can lend the rest: {dep:,} - {d(dep * r / 100)} = {rs(dep * (100 - r) / 100)}.", "The whole banking system together can create several times the deposit, but one bank can lend only its excess reserve.", fmt=rs)
    for slab, inc, r in ((600000, 1000000, 5), (500000, 900000, 10), (400000, 1200000, 15), (600000, 1500000, 8), (300000, 800000, 12), (700000, 950000, 20)):
        t = (inc - slab) * r / 100
        q(PF, "m", f"Suppose income up to Rs. {slab:,} is tax-free and {r}% is charged on the income above it. The tax on an income of Rs. {inc:,} is:", t, [inc * r / 100, slab * r / 100, inc - slab, t * 2],
          f"Taxable part = {inc:,} - {slab:,} = Rs. {inc - slab:,}.", f"Tax = {r}% of {inc - slab:,} = {rs(t)}.", f"As a share of the whole income this is {d(round(t / inc * 100, 2), 2)}%, which is less than {r}% because part of the income is free of tax.", fmt=rs)
    for rev, sp in ((9000, 13500), (12000, 11200), (7500, 10100), (6400, 6000), (15000, 21800), (4200, 5650)):
        df = rev - sp
        w, o = ("surplus", "deficit") if df > 0 else ("deficit", "surplus")
        c.pick(PF, "easy", f"A government has revenue of Rs. {rev:,} billion and expenditure of Rs. {sp:,} billion. Its budget shows a:", f"{w} of Rs. {abs(df):,} billion", [f"{o} of Rs. {abs(df):,} billion", f"{w} of Rs. {rev + sp:,} billion", f"{o} of Rs. {rev + sp:,} billion"],
               "Budget balance = Revenue - Expenditure.", f"= {rev:,} - {sp:,} = {df:,} billion rupees.", f"{'Revenue is greater than spending, so it is a surplus' if df > 0 else 'Spending is greater than revenue, so it is a deficit, usually covered by borrowing'}.")
    for px, pm in ((120, 100), (150, 125), (90, 120), (110, 100), (180, 150), (84, 105)):
        t = px / pm * 100
        q(IT, "h", f"The export price index is {px} and the import price index is {pm}. The terms of trade are:", t, [round(pm / px * 100, 2), px - pm if px > pm else pm - px, px + pm, t + 10],
          "Terms of trade = (Export price index / Import price index) x 100.", f"= ({px} / {pm}) x 100 = {d(t)}.", f"The value is {'above 100, so they are favourable: the same exports buy more imports' if t > 100 else 'below 100, so they are unfavourable: the same exports buy fewer imports'}.")
    for usd, r0, r1 in ((100, 150, 180), (500, 200, 220), (40, 160, 200), (1000, 100, 125), (250, 180, 210), (80, 250, 280)):
        q(IT, "m", f"A machine costs ${usd}. The exchange rate changes from Rs. {r0} to Rs. {r1} per dollar. The cost of the machine in rupees rises by:", usd * (r1 - r0), [usd * r1, usd * r0, (r1 - r0), usd * (r1 - r0) / 2],
          f"Old cost = {usd} x {r0} = Rs. {usd * r0:,}. New cost = {usd} x {r1} = Rs. {usd * r1:,}.", f"Increase = {usd * r1:,} - {usd * r0:,} = Rs. {usd * (r1 - r0):,}.", "The dollar price did not change; the import became dearer only because the rupee lost value.", fmt=rs)
    return c.out
