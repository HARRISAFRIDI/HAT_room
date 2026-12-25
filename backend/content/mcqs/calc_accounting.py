"""Accounting calculation questions. Every answer is computed here, and the wrong options
are the results of the usual student mistakes."""

from fractions import Fraction

from content.mcqs import Mcq

P, J, T, F, D, B, S = (
    "Accounting Principles", "Journal and Ledger", "Trial Balance", "Financial Statements",
    "Depreciation", "Bank Reconciliation", "Partnership Accounts",
)
NAMES = ["Ahmed", "Sana", "Bilal", "Hina", "Usman", "Ayesha", "Kamran", "Zara"]


def n(x) -> str:
    assert abs(x - round(x)) < 1e-9, x
    return f"{round(x):,}"


def rs(x) -> str:
    return f"Rs. {n(x)}"


def questions() -> list[Mcq]:
    out: list[Mcq] = []

    def add(topic, level, stem, right, wrong, *lines, fmt=rs):
        """Keep the first three wrong values that are positive and differ from the answer."""
        picked: list = []
        near = [right * 1.1, right * 0.9, right * 1.2, right * 0.8, right * 1.5]
        for w in [*wrong, *near]:
            if w > 0 and abs(w - round(w, 2)) < 1e-9 and w != right and w not in picked:
                try:
                    fmt(w)
                except AssertionError:
                    continue
                picked.append(w)
            if len(picked) == 3:
                break
        out.append(Mcq(topic, level, stem, fmt(right), [fmt(w) for w in picked], list(lines)))

    # ---------------------------------------------------------------- Principles
    for a, lia in [(480000, 130000), (725000, 275000), (96000, 41000), (350000, 90000), (1250000, 480000), (64000, 27500)]:
        add(P, "e", f"A business has total assets of {rs(a)} and total liabilities of {rs(lia)}. What is the owner's capital?",
            a - lia, [a + lia, lia, a],
            "The accounting equation is Assets = Liabilities + Capital, so Capital = Assets - Liabilities.",
            f"Capital = {n(a)} - {n(lia)} = {rs(a - lia)}.",
            "Adding the two figures is wrong, because liabilities are the part of the assets financed by outsiders.")
    for c, lia in [(210000, 85000), (540000, 160000), (75000, 32000), (820000, 330000), (145000, 55000), (398000, 102000)]:
        add(P, "e", f"The owner's capital is {rs(c)} and creditors and loans total {rs(lia)}. Total assets must be:",
            c + lia, [c - lia, c, lia],
            "All assets are financed either by the owner (capital) or by outsiders (liabilities).",
            f"Assets = Capital + Liabilities = {n(c)} + {n(lia)} = {rs(c + lia)}.",
            "Subtracting would be right only if total assets were given and one of the two claims were missing.")
    for i, (cash, stock, furn, cred, loan) in enumerate([(40000, 65000, 30000, 25000, 20000), (18000, 52000, 45000, 30000, 15000), (75000, 120000, 60000, 45000, 50000), (22000, 38000, 26000, 16000, 12000), (90000, 140000, 85000, 70000, 60000), (12000, 27000, 19000, 9000, 8000)]):
        a, lia = cash + stock + furn, cred + loan
        add(P, "m", f"{NAMES[i]}'s business has cash {rs(cash)}, stock {rs(stock)}, furniture {rs(furn)}, creditors {rs(cred)} and a bank loan of {rs(loan)}. The capital is:",
            a - lia, [a, a + lia, a - cred],
            f"Assets = cash + stock + furniture = {n(cash)} + {n(stock)} + {n(furn)} = {rs(a)}.",
            f"Liabilities = creditors + bank loan = {n(cred)} + {n(loan)} = {rs(lia)}.",
            f"Capital = Assets - Liabilities = {n(a)} - {n(lia)} = {rs(a - lia)}.",
            "Remember to deduct both liabilities; leaving out the bank loan is a common mistake.")
    for op, prof, dr, fresh in [(200000, 60000, 25000, 40000), (350000, 85000, 45000, 30000), (120000, 38000, 18000, 20000), (500000, 140000, 72000, 100000), (80000, 24000, 15000, 10000), (275000, 66000, 36000, 50000)]:
        add(P, "h", f"Opening capital was {rs(op)}. During the year the owner added {rs(fresh)}, withdrew {rs(dr)}, and the business earned a net profit of {rs(prof)}. Closing capital is:",
            op + fresh + prof - dr, [op + fresh + prof + dr, op + prof - dr, op + fresh - prof - dr],
            "Closing capital = Opening capital + Fresh capital + Net profit - Drawings.",
            f"= {n(op)} + {n(fresh)} + {n(prof)} - {n(dr)}.",
            f"= {rs(op + fresh + prof - dr)}.",
            "Fresh capital and profit increase the owner's claim, while drawings reduce it.")
    for op, cl, dr, fresh in [(150000, 210000, 30000, 20000), (260000, 330000, 48000, 40000), (90000, 125000, 20000, 15000), (400000, 520000, 60000, 80000), (175000, 230000, 24000, 25000), (320000, 365000, 55000, 30000)]:
        add(P, "h", f"Capital was {rs(op)} at the start of the year and {rs(cl)} at the end. Drawings were {rs(dr)} and fresh capital was {rs(fresh)}. What was the net profit?",
            cl + dr - fresh - op, [cl - op, cl - dr - op, cl + dr + fresh - op],
            "Profit = Closing capital + Drawings - Fresh capital - Opening capital.",
            f"= {n(cl)} + {n(dr)} - {n(fresh)} - {n(op)} = {rs(cl + dr - fresh - op)}.",
            "Drawings are added back because the owner took them out of the capital during the year.",
            "Fresh capital is deducted because it came from the owner and was not earned by the business.")

    # ---------------------------------------------------------------- Journal and ledger
    for i, (lst, td) in enumerate([(20000, 10), (45000, 20), (12000, 15), (60000, 25), (36000, 5), (80000, 12)]):
        net = lst * (100 - td) / 100
        add(J, "m", f"{NAMES[i]} buys goods with a list price of {rs(lst)} at {td}% trade discount on credit. At what amount are the purchases recorded?",
            net, [lst, lst * td / 100, lst * (100 + td) / 100],
            "Trade discount is taken off the list price and is never entered in the books.",
            f"Discount = {td}% of {n(lst)} = {rs(lst * td / 100)}.",
            f"Recorded purchases = {n(lst)} - {n(lst * td / 100)} = {rs(net)}.")
    for lst, td, cd in [(50000, 10, 2), (40000, 20, 5), (30000, 10, 4), (100000, 15, 2), (25000, 20, 3), (60000, 5, 4)]:
        inv = lst * (100 - td) / 100
        pay = inv * (100 - cd) / 100
        add(J, "h", f"Goods with a list price of {rs(lst)} are sold at {td}% trade discount and {cd}% cash discount for prompt payment. If the buyer pays promptly, how much cash is received?",
            pay, [lst * (100 - td - cd) / 100, inv, lst * (100 - cd) / 100],
            f"First take off the trade discount: {n(lst)} - {td}% = {rs(inv)}. This is the invoice price.",
            f"Cash discount is worked out on the invoice price: {cd}% of {n(inv)} = {rs(inv * cd / 100)}.",
            f"Cash received = {n(inv)} - {n(inv * cd / 100)} = {rs(pay)}.",
            f"Taking {td + cd}% off the list price at once is wrong, because the second discount applies to a smaller amount.")
    for (dr1, dr2, cr1, cr2) in [(50000, 18000, 22000, 9000), (72000, 15000, 31000, 24000), (36000, 9500, 12500, 8000), (90000, 42000, 55000, 17000), (28000, 14000, 16000, 7500), (64000, 21000, 19000, 33000)]:
        bal = dr1 + dr2 - cr1 - cr2
        add(J, "m", f"The cash account shows receipts of {rs(dr1)} and {rs(dr2)}, and payments of {rs(cr1)} and {rs(cr2)}. The balance is:",
            bal, [dr1 + dr2 + cr1 + cr2, dr1 - cr1, dr1 + dr2],
            f"Receipts are on the debit side: {n(dr1)} + {n(dr2)} = {rs(dr1 + dr2)}.",
            f"Payments are on the credit side: {n(cr1)} + {n(cr2)} = {rs(cr1 + cr2)}.",
            f"Balance = {n(dr1 + dr2)} - {n(cr1 + cr2)} = {rs(bal)}, a debit balance.",
            "It is the cash still in hand and is carried down to the next period.")
    for (op, sale, ret, cash, disc) in [(12000, 45000, 3000, 38000, 1000), (20000, 64000, 5000, 52000, 1500), (8000, 30000, 2000, 25000, 500), (35000, 98000, 7000, 88000, 2500), (15000, 52000, 4000, 41000, 1200), (6000, 24000, 1500, 19000, 400)]:
        bal = op + sale - ret - cash - disc
        add(J, "h", f"A debtor owed {rs(op)} at the start of the month. Credit sales to him were {rs(sale)}; he returned goods of {rs(ret)}, paid {rs(cash)} and was allowed a discount of {rs(disc)}. He now owes:",
            bal, [bal + disc, bal + 2 * ret, op + sale - cash],
            "The debtor's account is debited with what he owes: the opening balance and new credit sales.",
            f"Debits = {n(op)} + {n(sale)} = {rs(op + sale)}.",
            f"Returns, cash and discount reduce his debt: {n(ret)} + {n(cash)} + {n(disc)} = {rs(ret + cash + disc)}.",
            f"Balance = {n(op + sale)} - {n(ret + cash + disc)} = {rs(bal)}.")
    for fl, spent in [(5000, 3650), (3000, 2140), (8000, 6875), (2500, 1960), (10000, 7420), (4000, 2785)]:
        add(J, "m", f"A petty cashier works on the imprest system with a float of {rs(fl)}. He spent {rs(spent)} during the week. How much will he be given to restore the float?",
            spent, [fl - spent, fl, fl + spent],
            "Under the imprest system the petty cashier always starts a period with the full float.",
            f"He has {n(fl)} - {n(spent)} = {rs(fl - spent)} left.",
            f"To bring this back to {rs(fl)} he needs exactly what he spent, {rs(spent)}.")

    # ---------------------------------------------------------------- Trial balance
    for cash, mach, purch, rent, sales, cred in [(20000, 80000, 60000, 12000, 95000, 17000), (15000, 50000, 72000, 9000, 88000, 21000), (34000, 120000, 98000, 18000, 150000, 40000), (9000, 42000, 36000, 6000, 51000, 13000), (27000, 95000, 84000, 15000, 121000, 30000), (18000, 66000, 45000, 10000, 70000, 24000)]:
        cap = cash + mach + purch + rent - sales - cred
        add(T, "h", f"A trial balance contains cash {rs(cash)}, machinery {rs(mach)}, purchases {rs(purch)}, rent {rs(rent)}, sales {rs(sales)}, creditors {rs(cred)} and capital. What is the capital?",
            cap, [cap + cred, cap - rent, cap + sales],
            f"Cash, machinery, purchases and rent have debit balances: {n(cash)} + {n(mach)} + {n(purch)} + {n(rent)} = {rs(cash + mach + purch + rent)}.",
            f"Sales and creditors have credit balances: {n(sales)} + {n(cred)} = {rs(sales + cred)}.",
            "Total debits must equal total credits, so capital is the missing credit.",
            f"Capital = {n(cash + mach + purch + rent)} - {n(sales + cred)} = {rs(cap)}.")
    for dr, cr in [(152000, 149500), (86400, 84900), (245000, 238700), (67300, 66100), (310500, 305000), (98750, 96250)]:
        diff = dr - cr
        out.append(Mcq(T, "medium", f"A trial balance has a debit total of {rs(dr)} and a credit total of {rs(cr)}. How is the Suspense account opened?",
                       f"With a credit of {rs(diff)}", [f"With a debit of {rs(diff)}", f"With a credit of {rs(diff * 2)}", f"With a debit of {rs(diff * 2)}"],
                       [f"The difference is {n(dr)} - {n(cr)} = {rs(diff)}.",
                        "The credit side is smaller, so the difference is placed on the credit side to make the totals agree.",
                        "The suspense account is only temporary: it is closed when the errors behind the difference are corrected."]))
    for i, amt in enumerate([450, 720, 1250, 360, 980, 1600]):
        item = ["Rent paid", "Salaries paid", "Repairs", "Postage", "Advertising", "Insurance paid"][i]
        add(T, "h", f"{item} of {rs(amt)} was posted to the credit side of its account instead of the debit side. The two totals of the trial balance will differ by:",
            2 * amt, [amt, amt / 2, 3 * amt],
            f"The debit side is short by {rs(amt)}, because the expense was not debited.",
            f"The credit side is too high by {rs(amt)}, because the expense was put there by mistake.",
            f"Total difference = {n(amt)} + {n(amt)} = {rs(2 * amt)}.",
            "Posting to the wrong side always creates a difference of twice the amount.")
    for right, wrong in [(5400, 4500), (8100, 1800), (7300, 3700), (6200, 2600), (9500, 5900), (3200, 2300)]:
        d = right - wrong
        add(T, "m", f"A payment of {rs(right)} to a supplier was entered correctly in the cash book but posted to his account as {rs(wrong)}. The trial balance will differ by:",
            d, [right, wrong, 2 * d],
            f"The cash account was credited with the right amount, {rs(right)}.",
            f"The supplier was debited with only {rs(wrong)}, so the debit side is too small.",
            f"Difference = {n(right)} - {n(wrong)} = {rs(d)}. It is divisible by 9, a sign that two digits were interchanged.")

    # ---------------------------------------------------------------- Financial statements
    for op, pur, ret, car, cl in [(30000, 120000, 5000, 4000, 35000), (18000, 86000, 3000, 2500, 22000), (45000, 210000, 9000, 6000, 52000), (12000, 54000, 2000, 1800, 15000), (60000, 175000, 7000, 5500, 48000), (25000, 98000, 4000, 3200, 28000)]:
        cogs = op + pur - ret + car - cl
        add(F, "h", f"Opening stock {rs(op)}, purchases {rs(pur)}, purchases returns {rs(ret)}, carriage inward {rs(car)}, closing stock {rs(cl)}. The cost of goods sold is:",
            cogs, [cogs - car, cogs + 2 * ret, op + pur - ret + car + cl],
            "Cost of goods sold = Opening stock + Net purchases + Carriage inward - Closing stock.",
            f"Net purchases = {n(pur)} - {n(ret)} = {rs(pur - ret)}.",
            f"Cost = {n(op)} + {n(pur - ret)} + {n(car)} - {n(cl)} = {rs(cogs)}.",
            "Closing stock is deducted because those goods have not been sold yet.")
    for sales, ret, cogs in [(250000, 10000, 170000), (180000, 6000, 121000), (96000, 4000, 63000), (410000, 15000, 288000), (135000, 5000, 92000), (320000, 12000, 214000)]:
        add(F, "m", f"Sales are {rs(sales)}, sales returns {rs(ret)} and the cost of goods sold {rs(cogs)}. Gross profit is:",
            sales - ret - cogs, [sales - cogs, sales + ret - cogs, sales - ret],
            f"First find net sales: {n(sales)} - {n(ret)} = {rs(sales - ret)}.",
            f"Gross profit = Net sales - Cost of goods sold = {n(sales - ret)} - {n(cogs)} = {rs(sales - ret - cogs)}.",
            "Forgetting to deduct sales returns makes the profit too high.")
    for gp, sal, rent, adv, com in [(90000, 32000, 12000, 6000, 4000), (64000, 21000, 9000, 5000, 3000), (125000, 48000, 18000, 11000, 7000), (47000, 16000, 6000, 3500, 2000), (150000, 56000, 24000, 14000, 9000), (82000, 27000, 11000, 7500, 3500)]:
        np = gp + com - sal - rent - adv
        add(F, "m", f"Gross profit is {rs(gp)}. Salaries are {rs(sal)}, rent {rs(rent)}, advertising {rs(adv)}, and commission received {rs(com)}. Net profit is:",
            np, [np - com, np - 2 * com, gp - sal - rent],
            f"Add other income to gross profit: {n(gp)} + {n(com)} = {rs(gp + com)}.",
            f"Total indirect expenses = {n(sal)} + {n(rent)} + {n(adv)} = {rs(sal + rent + adv)}.",
            f"Net profit = {n(gp + com)} - {n(sal + rent + adv)} = {rs(np)}.",
            "Commission received is an income, so it is added and not deducted.")
    for ca, cl in [(150000, 60000), (240000, 80000), (96000, 40000), (175000, 70000), (420000, 120000), (90000, 50000)]:
        r = round(ca / cl, 1)
        assert abs(ca / cl - r) < 1e-9, (ca, cl)
        add(F, "m", f"Current assets are {rs(ca)} and current liabilities are {rs(cl)}. The current ratio is:",
            r, [round(r + 1, 1), round(r - 0.5, 1), round(r + 0.5, 1)],
            "Current ratio = Current assets / Current liabilities.",
            f"= {n(ca)} / {n(cl)} = {r:g}, written as {r:g} : 1.",
            f"It means the business has Rs. {r:g} of current assets for every Re. 1 of current liabilities.",
            fmt=lambda v: f"{v:g} : 1")
    for cash, deb, stock, cl in [(20000, 40000, 50000, 40000), (15000, 45000, 30000, 50000), (30000, 54000, 60000, 60000), (12000, 36000, 24000, 30000), (25000, 65000, 70000, 50000), (18000, 27000, 35000, 30000)]:
        q = round((cash + deb) / cl, 2)
        assert abs((cash + deb) / cl - q) < 1e-9
        add(F, "h", f"Cash is {rs(cash)}, debtors {rs(deb)}, stock {rs(stock)} and current liabilities {rs(cl)}. The quick (acid test) ratio is:",
            q, [round((cash + deb + stock) / cl, 2), round(deb / cl, 2), round(stock / cl, 2)],
            "Quick ratio = (Current assets - Stock) / Current liabilities.",
            f"Quick assets = cash + debtors = {n(cash)} + {n(deb)} = {rs(cash + deb)}.",
            f"Quick ratio = {n(cash + deb)} / {n(cl)} = {q:g} : 1.",
            "Stock is left out, because it must be sold before it can be used to pay debts.",
            fmt=lambda v: f"{v:g} : 1")
    for sales, pc in [(200000, 25), (360000, 30), (150000, 20), (480000, 35), (90000, 40), (260000, 15)]:
        gp = sales * pc / 100
        add(F, "m", f"Net sales are {rs(sales)} and the gross profit ratio is {pc}% of sales. The cost of goods sold is:",
            sales - gp, [gp, sales + gp, sales * (pc + 10) / 100],
            f"Gross profit = {pc}% of {n(sales)} = {rs(gp)}.",
            f"Cost of goods sold = Net sales - Gross profit = {n(sales)} - {n(gp)} = {rs(sales - gp)}.",
            f"In other words, cost is the other {100 - pc}% of sales.")
    for deb, bad, pc in [(80000, 5000, 4), (62000, 2000, 5), (145000, 5000, 5), (54000, 4000, 6), (210000, 10000, 3), (98000, 8000, 10)]:
        pv = (deb - bad) * pc / 100
        add(F, "h", f"Debtors are {rs(deb)}. Write off bad debts of {rs(bad)} and create a provision of {pc}% for doubtful debts. At what net amount are debtors shown in the balance sheet?",
            deb - bad - pv, [deb - bad, deb - bad - deb * pc / 100, deb - pv],
            f"Remove the bad debts first: {n(deb)} - {n(bad)} = {rs(deb - bad)}.",
            f"Provision = {pc}% of {n(deb - bad)} = {rs(pv)}.",
            f"Net debtors = {n(deb - bad)} - {n(pv)} = {rs(deb - bad - pv)}.",
            "The provision is calculated on the debtors that remain, not on the original total.")
    for (paid, months) in [(24000, 3), (36000, 4), (18000, 2), (60000, 5), (12000, 7), (48000, 9)]:
        pre = paid * months / 12
        m = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
        start = m[months]
        add(F, "h", f"One year's insurance of {rs(paid)} was paid on 1 {start}. Accounts are closed on 31 December. The prepaid insurance at that date is:",
            pre, [paid - pre, paid, paid / 12],
            f"The premium covers 12 months, so one month costs {n(paid)} / 12 = {rs(paid / 12)}.",
            f"From 1 {start} to 31 December is {12 - months} months, which is this year's expense.",
            f"The remaining {months} months fall in the next year: {n(paid / 12)} x {months} = {rs(pre)}.",
            "This part is prepaid and is shown as a current asset.")
    for (paid, out_, pre) in [(44000, 6000, 2000), (72000, 8000, 5000), (28000, 3000, 1500), (95000, 10000, 4000), (51000, 4500, 3000), (36000, 5000, 1000)]:
        add(F, "h", f"Salaries paid during the year were {rs(paid)}. Salaries outstanding at the year end were {rs(out_)}, and {rs(pre)} had been paid in advance for next year. The salaries expense of this year is:",
            paid + out_ - pre, [paid - out_ + pre, paid + out_ + pre, paid],
            "The expense of the year is the salary that belongs to it, whether or not it has been paid.",
            f"Add the outstanding salaries: {n(paid)} + {n(out_)} = {rs(paid + out_)}.",
            f"Deduct what was paid for next year: {n(paid + out_)} - {n(pre)} = {rs(paid + out_ - pre)}.")
    for op, cl, cogs in [(20000, 30000, 150000), (36000, 44000, 240000), (15000, 25000, 160000), (50000, 70000, 300000), (28000, 32000, 210000), (42000, 58000, 400000)]:
        avg = (op + cl) / 2
        add(F, "h", f"Opening stock is {rs(op)}, closing stock {rs(cl)} and the cost of goods sold {rs(cogs)}. The stock turnover ratio is:",
            cogs / avg, [cogs / avg + 1, cogs / avg - 1, cogs / avg + 2],
            f"Average stock = (Opening + Closing) / 2 = ({n(op)} + {n(cl)}) / 2 = {rs(avg)}.",
            f"Stock turnover = Cost of goods sold / Average stock = {n(cogs)} / {n(avg)} = {n(cogs / avg)} times.",
            f"It means that the average stock was sold and replaced {n(cogs / avg)} times during the year.",
            fmt=lambda v: f"{n(v)} times")

    # ---------------------------------------------------------------- Depreciation
    for i, (cost, scrap, life) in enumerate([(120000, 20000, 5), (85000, 5000, 8), (260000, 20000, 10), (54000, 6000, 6), (330000, 30000, 12), (46000, 4000, 7)]):
        item = ["machine", "photocopier", "delivery van", "generator", "printing press", "computer system"][i]
        d = (cost - scrap) / life
        add(D, "e", f"A {item} costs {rs(cost)}, has a scrap value of {rs(scrap)} and a useful life of {life} years. Yearly depreciation by the straight line method is:",
            d, [cost / life, (cost + scrap) / life, d + scrap / life * 2, d + 1000, d - 1000],
            "Straight line depreciation = (Cost - Scrap value) / Useful life.",
            f"= ({n(cost)} - {n(scrap)}) / {life} = {n(cost - scrap)} / {life}.",
            f"= {rs(d)} every year.",
            "The scrap value is deducted because that amount will be recovered when the asset is sold.")
    for cost, r in [(100000, 10), (80000, 20), (200000, 15), (50000, 10), (160000, 25), (240000, 5)]:
        v2 = cost * (100 - r) ** 2 / 10000
        add(D, "h", f"A machine costing {rs(cost)} is depreciated at {r}% a year by the reducing balance method. Its book value after two years is:",
            v2, [cost * (100 - 2 * r) / 100, cost * (100 - r) / 100, cost - v2],
            f"First year: {r}% of {n(cost)} = {rs(cost * r / 100)}, leaving {rs(cost * (100 - r) / 100)}.",
            f"Second year: {r}% of {n(cost * (100 - r) / 100)} = {rs(cost * (100 - r) / 100 * r / 100)}.",
            f"Book value = {n(cost * (100 - r) / 100)} - {n(cost * (100 - r) / 100 * r / 100)} = {rs(v2)}.",
            "The second year's charge is on the reduced value. Using the original cost again would be the straight line method.")
    for cost, r in [(90000, 10), (140000, 20), (60000, 15), (300000, 10), (72000, 25), (180000, 30)]:
        y2 = cost * (100 - r) / 100 * r / 100
        add(D, "m", f"Furniture bought for {rs(cost)} is depreciated at {r}% by the reducing balance method. The depreciation of the second year is:",
            y2, [cost * r / 100, 2 * cost * r / 100, cost * r / 100 + y2],
            f"First year's depreciation = {r}% of {n(cost)} = {rs(cost * r / 100)}.",
            f"Book value at the start of the second year = {n(cost)} - {n(cost * r / 100)} = {rs(cost * (100 - r) / 100)}.",
            f"Second year's depreciation = {r}% of {n(cost * (100 - r) / 100)} = {rs(y2)}.")
    for cost, r, yrs, sale in [(100000, 10, 3, 76000), (150000, 10, 4, 81000), (80000, 20, 2, 53000), (240000, 15, 2, 160000), (60000, 10, 5, 35500), (120000, 20, 3, 41000)]:
        bv = cost - cost * r / 100 * yrs
        diff = sale - bv
        word, other = ("profit", "loss") if diff > 0 else ("loss", "profit")
        out.append(Mcq(D, "hard", f"A machine bought for {rs(cost)} was depreciated at {r}% a year on cost (straight line) for {yrs} years and then sold for {rs(sale)}. The result of the sale is:",
                       f"{word} of {rs(abs(diff))}", [f"{other} of {rs(abs(diff))}", f"loss of {rs(cost - sale)}", f"{word} of {rs(abs(diff) + 2000)}"],
                       [f"Yearly depreciation = {r}% of {n(cost)} = {rs(cost * r / 100)}, so for {yrs} years it is {rs(cost * r / 100 * yrs)}.",
                        f"Book value at the date of sale = {n(cost)} - {n(cost * r / 100 * yrs)} = {rs(bv)}.",
                        f"It was sold for {rs(sale)}, which is {'more' if diff > 0 else 'less'} than the book value by {rs(abs(diff))}.",
                        f"So there is a {word} of {rs(abs(diff))}. The sale price is compared with book value, not with cost."]))
    for price, fr, ins, scrap, life in [(180000, 8000, 12000, 20000, 9), (95000, 3000, 7000, 5000, 5), (270000, 10000, 20000, 60000, 8), (64000, 2000, 4000, 7000, 7), (400000, 15000, 25000, 40000, 10), (132000, 6000, 12000, 30000, 6)]:
        c = price + fr + ins
        d = (c - scrap) / life
        add(D, "h", f"A machine was bought for {rs(price)}. Freight was {rs(fr)} and installation {rs(ins)}. Its scrap value is {rs(scrap)} and its life {life} years. Straight line depreciation per year is:",
            d, [(price - scrap) / life, c / life, d + 2000, d - 1500],
            f"Total cost = price + freight + installation = {n(price)} + {n(fr)} + {n(ins)} = {rs(c)}.",
            f"Depreciable amount = {n(c)} - {n(scrap)} = {rs(c - scrap)}.",
            f"Yearly depreciation = {n(c - scrap)} / {life} = {rs(d)}.",
            "Freight and installation are included, because the machine cannot be used without them.")

    # ---------------------------------------------------------------- Bank reconciliation
    for cb, up in [(25000, 4200), (48000, 7500), (16500, 2300), (92000, 11800), (37000, 5600), (61000, 8400)]:
        add(B, "m", f"The cash book shows a bank balance of {rs(cb)} (Dr.). Cheques of {rs(up)} issued to suppliers have not been presented. The balance in the pass book is:",
            cb + up, [cb - up, cb, up],
            "The firm deducted these cheques from its cash book on the day they were written.",
            "The bank has not paid them yet, so its record still includes this money.",
            f"Pass book balance = {n(cb)} + {n(up)} = {rs(cb + up)}.")
    for cb, uc in [(34000, 6000), (57000, 9200), (21000, 3700), (80000, 12500), (43500, 4500), (69000, 10300)]:
        add(B, "m", f"The cash book shows a bank balance of {rs(cb)} (Dr.). Cheques of {rs(uc)} deposited in the bank have not been collected. The balance in the pass book is:",
            cb - uc, [cb + uc, cb, uc],
            "The firm added these cheques to its cash book when it deposited them.",
            "The bank adds them only after collecting the money, so its balance is lower for now.",
            f"Pass book balance = {n(cb)} - {n(uc)} = {rs(cb - uc)}.")
    for cb, up, uc, ch, it in [(40000, 6000, 4000, 200, 500), (28000, 3500, 2500, 150, 400), (75000, 9000, 12000, 300, 900), (52000, 7200, 5200, 250, 650), (19000, 2600, 1800, 100, 300), (66000, 8000, 9500, 350, 850)]:
        pb = cb + up - uc - ch + it
        add(B, "h", f"Cash book balance (Dr.) {rs(cb)}; unpresented cheques {rs(up)}; uncollected cheques {rs(uc)}; bank charges {rs(ch)} and interest allowed {rs(it)} are only in the pass book. The pass book balance is:",
            pb, [cb - up + uc - ch + it, cb + up - uc, cb + up + uc - ch + it],
            f"Add items that make the pass book higher: unpresented cheques {n(up)} and interest {n(it)}.",
            f"{n(cb)} + {n(up)} + {n(it)} = {rs(cb + up + it)}.",
            f"Deduct items that make it lower: uncollected cheques {n(uc)} and bank charges {n(ch)}.",
            f"{n(cb + up + it)} - {n(uc)} - {n(ch)} = {rs(pb)}.")
    for pb, up, uc in [(45000, 7000, 3000), (63000, 9500, 6500), (22000, 4000, 2800), (88000, 12000, 15000), (31000, 3600, 5100), (54000, 8200, 4700)]:
        add(B, "h", f"The pass book shows a credit balance of {rs(pb)}. Unpresented cheques are {rs(up)} and uncollected cheques {rs(uc)}. The cash book balance is:",
            pb - up + uc, [pb + up - uc, pb - up - uc, pb + up + uc],
            "Here we start from the pass book, so each step is the opposite of starting from the cash book.",
            f"Deduct unpresented cheques, which the cash book has already deducted: {n(pb)} - {n(up)} = {rs(pb - up)}.",
            f"Add uncollected cheques, which the cash book has already added: {n(pb - up)} + {n(uc)} = {rs(pb - up + uc)}.")

    # ---------------------------------------------------------------- Partnership
    for i, (pr, a, b) in enumerate([(100000, 3, 2), (84000, 4, 3), (150000, 2, 1), (72000, 5, 3), (96000, 5, 1), (110000, 7, 4)]):
        x, y = NAMES[i], NAMES[(i + 3) % 8]
        add(S, "e", f"{x} and {y} share profits in the ratio {a} : {b}. If the profit is {rs(pr)}, {x}'s share is:",
            pr * a / (a + b), [pr * b / (a + b), pr / 2, pr / a],
            f"Total parts = {a} + {b} = {a + b}.",
            f"One part = {n(pr)} / {a + b} = {rs(pr / (a + b))}.",
            f"{x} has {a} parts: {n(pr / (a + b))} x {a} = {rs(pr * a / (a + b))}.",
            f"The remaining {rs(pr * b / (a + b))} belongs to {y}.")
    for cap, r, m in [(200000, 6, 12), (150000, 8, 6), (240000, 10, 9), (90000, 8, 4), (300000, 5, 8), (120000, 10, 3)]:
        full = cap * r / 100
        add(S, "m", f"A partner invested {rs(cap)} and the deed allows interest on capital at {r}% a year. Interest for {m} months is:",
            full * m / 12, [full if m != 12 else full / 2, full * (12 - m) / 12, full * m / 12 + 1000, full * m / 12 + 500],
            f"Interest for one full year = {r}% of {n(cap)} = {rs(full)}.",
            f"For {m} months it is {n(full)} x {m}/12 = {rs(full * m / 12)}.",
            "It is credited to the partner, because it is a payment for the use of his capital.")
    for m_, r in [(5000, 12), (2000, 10), (10000, 6), (4000, 15), (3000, 8), (8000, 5)]:
        tot = m_ * 12
        i_ = tot * r / 100 / 2
        add(S, "h", f"A partner withdraws {rs(m_)} in the middle of every month for a year. Interest on drawings at {r}% a year is:",
            i_, [tot * r / 100, i_ * 13 / 12, i_ * 11 / 12],
            f"Total drawings = {n(m_)} x 12 = {rs(tot)}.",
            "With equal withdrawals in the middle of each month, the average time is 6 months.",
            f"Interest = {n(tot)} x {r}/100 x 6/12 = {rs(i_)}.",
            "If the money were drawn at the start of each month the average would be 6.5 months, and at the end 5.5 months.")
    for p1, p2, p3, yrs in [(40000, 50000, 60000, 2), (72000, 65000, 73000, 3), (28000, 35000, 42000, 2), (90000, 110000, 130000, 3), (54000, 48000, 60000, 2), (81000, 95000, 100000, 4)]:
        avg = (p1 + p2 + p3) / 3
        add(S, "m", f"Profits of the last three years were {rs(p1)}, {rs(p2)} and {rs(p3)}. Goodwill is valued at {yrs} years' purchase of the average profit. Goodwill is:",
            avg * yrs, [p1 + p2 + p3, avg, p3 * yrs],
            f"Average profit = ({n(p1)} + {n(p2)} + {n(p3)}) / 3 = {n(p1 + p2 + p3)} / 3 = {rs(avg)}.",
            f"Goodwill = Average profit x Number of years' purchase = {n(avg)} x {yrs}.",
            f"= {rs(avg * yrs)}.",
            "\"Years' purchase\" simply means the number of years by which the average profit is multiplied.")
    for cap, r, prof in [(500000, 10, 70000), (300000, 12, 50000), (800000, 8, 90000), (250000, 10, 40000), (400000, 15, 78000), (600000, 9, 75000)]:
        sp = prof - cap * r / 100
        add(S, "h", f"A firm has capital employed of {rs(cap)} and average profit of {rs(prof)}. The normal rate of return is {r}%. Goodwill at 3 years' purchase of super profit is:",
            sp * 3, [prof * 3, sp, cap * r / 100 * 3],
            f"Normal profit = {r}% of {n(cap)} = {rs(cap * r / 100)}.",
            f"Super profit = Average profit - Normal profit = {n(prof)} - {n(cap * r / 100)} = {rs(sp)}.",
            f"Goodwill = {n(sp)} x 3 = {rs(sp * 3)}.",
            "Super profit is the extra profit earned above what is normal for the same capital.")
    for prof, sa, ia, ib in [(120000, 24000, 9000, 7000), (90000, 12000, 6000, 8000), (200000, 36000, 14000, 10000), (76000, 10000, 5000, 5000), (150000, 30000, 12000, 8000), (64000, 8000, 3000, 5000)]:
        rem = prof - sa - ia - ib
        add(S, "h", f"A firm's net profit is {rs(prof)}. Partner A is entitled to a salary of {rs(sa)}. Interest on capital is {rs(ia)} for A and {rs(ib)} for B. The remaining profit is shared equally. B receives in total:",
            rem / 2 + ib, [rem / 2, prof / 2, rem / 2 + ia + sa],
            f"First deduct salary and interest: {n(sa)} + {n(ia)} + {n(ib)} = {rs(sa + ia + ib)}.",
            f"Remaining profit = {n(prof)} - {n(sa + ia + ib)} = {rs(rem)}, so each partner gets {rs(rem / 2)}.",
            f"B also gets interest on his capital: {n(rem / 2)} + {n(ib)} = {rs(rem / 2 + ib)}.",
            "The salary belongs to A only, so it is not part of B's total.")
    for od, up, uc in [(12000, 2500, 1500), (20000, 4600, 3100), (8000, 1200, 2700), (35000, 6400, 5000), (16500, 3000, 4200), (27000, 5500, 2100)]:
        add(B, "h", f"The cash book shows an overdraft of {rs(od)}. Unpresented cheques are {rs(up)} and uncollected cheques {rs(uc)}. The overdraft shown by the pass book is:",
            od - up + uc, [od + up - uc, od - up - uc, od + up + uc],
            "An overdraft is money owed to the bank, so items work the opposite way to a favourable balance.",
            f"The bank has not yet paid the unpresented cheques, so its overdraft is smaller: {n(od)} - {n(up)} = {rs(od - up)}.",
            f"It has not yet received the uncollected cheques, so its overdraft is larger: {n(od - up)} + {n(uc)} = {rs(od - up + uc)}.")
    for bill, r, m in [(60000, 10, 3), (24000, 15, 2), (100000, 12, 4), (45000, 8, 6), (80000, 9, 5), (36000, 10, 1)]:
        d = bill * r * m / 1200
        add(J, "h", f"A bill of {rs(bill)} with {m} month{'s' if m > 1 else ''} left to run is discounted with the bank at {r}% a year. How much cash does the business receive?",
            bill - d, [bill + d, bill - bill * r / 100, bill],
            f"The bank charges discount only for the time left: {n(bill)} x {r}/100 x {m}/12 = {rs(d)}.",
            f"Cash received = {n(bill)} - {n(d)} = {rs(bill - d)}.",
            f"The entry is: debit Bank {rs(bill - d)} and Discount {rs(d)}, credit Bills Receivable {rs(bill)}.")
    for i, (a, b, _, na, nb, nc) in enumerate([(3, 2, 5, 4, 3, 3), (1, 1, 2, 3, 4, 3), (5, 3, 8, 4, 2, 2), (2, 1, 3, 3, 1, 2), (3, 1, 4, 5, 1, 2), (4, 2, 6, 3, 1, 2)]):
        # old ratio a:b, new ratio na:nb:nc
        old, new = Fraction(a, a + b), Fraction(na, na + nb + nc)
        g = old - new
        assert g > 0
        x, y, z = NAMES[i], NAMES[(i + 3) % 8], NAMES[(i + 5) % 8]
        wrong = [w for w in dict.fromkeys([new, old, 1 - old, g / 2, g * 2, g * 3]) if 0 < w < 1 and w != g][:3]
        out.append(Mcq(S, "hard", f"{x} and {y} share profits {a} : {b}. {z} joins and the new ratio of {x}, {y} and {z} is {na} : {nb} : {nc}. What share of profit does {x} sacrifice?",
                       str(g), [str(w) for w in wrong],
                       ["Sacrifice = Old share - New share.",
                        f"{x}'s old share = {a}/{a + b} and the new share = {na}/{na + nb + nc}.",
                        f"Sacrifice = {a}/{a + b} - {na}/{na + nb + nc} = {g}.",
                        f"{z} should pay goodwill to {x} for giving up this part of the profit."]))
    return out
