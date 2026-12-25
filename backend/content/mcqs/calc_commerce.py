"""Commerce calculation questions; every answer is computed here."""

from content.mcqs.calc import Calc, d

BO, T, B, INS, M = "Business Organization", "Trade", "Banking", "Insurance", "Marketing"


def rs(x):
    return "Rs. " + d(x, 2)


def questions():
    c = Calc()
    q = c.ask
    for shares, face, pc in ((500, 10, 20), (1200, 10, 15), (300, 100, 12), (2500, 10, 8), (800, 50, 10), (150, 100, 25)):
        v = shares * face * pc / 100
        q(BO, "m", f"A person holds {shares:,} shares of Rs. {face} each. The company declares a dividend of {pc}%. The dividend received is:", v, [shares * pc, shares * face, v * 10 if face == 10 else v / 10, v * 1.5],
          "Dividend is calculated on the face value of the shares, not on their market price.", f"Face value held = {shares:,} x {face} = {rs(shares * face)}.", f"Dividend = {pc}% of {shares * face:,} = {rs(v)}.", fmt=rs)
    for face, mkt, pc in ((10, 50, 20), (100, 125, 15), (10, 40, 12), (100, 80, 10), (10, 25, 15), (50, 200, 24)):
        y = face * pc / mkt
        q(BO, "h", f"A share of face value Rs. {face} has a market price of Rs. {mkt} and pays a dividend of {pc}%. The yield to a buyer at the market price is:", y, [pc, mkt * pc / 100, y * 2, y + 1],
          f"Dividend per share = {pc}% of Rs. {face} = {rs(face * pc / 100)}.", f"Yield = (Dividend / Market price) x 100 = ({d(face * pc / 100)} / {mkt}) x 100.", f"= {d(y)}%. It differs from the declared rate because the buyer paid Rs. {mkt} and not Rs. {face}.", fmt=lambda x: d(x, 2) + "%")
    for prof, a, b in ((90000, 3, 2), (140000, 4, 3), (66000, 2, 1), (240000, 5, 3), (54000, 7, 2), (165000, 8, 3)):
        q(BO, "e", f"Two partners share profits in the ratio {a} : {b}. If the profit is {rs(prof)}, the partner with the smaller share gets:", prof * b / (a + b), [prof * a / (a + b), prof / 2, prof / a],
          f"Total parts = {a} + {b} = {a + b}, so one part = {rs(prof / (a + b))}.", f"The smaller share is {b} parts: {b} x {d(prof / (a + b))} = {rs(prof * b / (a + b))}.", f"The other partner receives {rs(prof * a / (a + b))}.", fmt=rs)
    for x, m in ((850, 620), (1240, 1580), (400, 400 + 175), (960, 705), (2100, 2640), (3300, 2875)):
        df = x - m
        w = "favourable" if df > 0 else "unfavourable"
        o = "unfavourable" if df > 0 else "favourable"
        c.pick(T, "medium", f"A country exports goods worth Rs. {x:,} billion and imports goods worth Rs. {m:,} billion. Its balance of trade is:", f"{w} by Rs. {abs(df):,} billion", [f"{o} by Rs. {abs(df):,} billion", f"{w} by Rs. {x + m:,} billion", f"{o} by Rs. {x + m:,} billion"],
               "Balance of trade = Value of exports - Value of imports.", f"= {x:,} - {m:,} = {df:,} billion rupees.", f"Exports are {'greater' if df > 0 else 'less'} than imports, so the balance is {w}, also called a trade {'surplus' if df > 0 else 'deficit'}.")
    for fob, fr_, ins in ((500000, 40000, 10000), (820000, 65000, 15000), (300000, 28000, 7000), (1200000, 90000, 24000), (450000, 32000, 9500), (675000, 48000, 12000)):
        q(T, "m", f"The FOB price of goods is {rs(fob)}. Freight is {rs(fr_)} and insurance {rs(ins)}. The CIF price is:", fob + fr_ + ins, [fob + fr_, fob + ins, fob - fr_ - ins],
          "CIF means Cost, Insurance and Freight.", f"CIF = FOB + Freight + Insurance = {d(fob)} + {d(fr_)} + {d(ins)}.", f"= {rs(fob + fr_ + ins)}.", "Leaving out insurance would give the C and F price.", fmt=rs)
    for v, r in ((250000, 20), (480000, 15), (1000000, 35), (160000, 25), (720000, 10), (350000, 30)):
        q(T, "e", f"Imported goods are valued at {rs(v)} and customs duty is {r}%. The total cost to the importer, including duty, is:", v * (100 + r) / 100, [v * r / 100, v * (100 - r) / 100, v],
          f"Duty = {r}% of {d(v)} = {rs(v * r / 100)}.", f"Total cost = Value + Duty = {d(v)} + {d(v * r / 100)} = {rs(v * (100 + r) / 100)}.", "A duty charged as a percentage of value is called an ad valorem duty.", fmt=rs)
    for s, r in ((180000, 5), (450000, 4), (96000, 7.5), (320000, 2.5), (75000, 8), (640000, 3)):
        q(T, "e", f"An agent sells goods worth {rs(s)} and receives commission at {r}%. His commission is:", s * r / 100, [s * r / 1000, s * (100 - r) / 100, s * r / 100 + 1000],
          "Commission = Sales x Rate / 100.", f"= {d(s)} x {r} / 100 = {rs(s * r / 100)}.", f"The owner of the goods receives the rest, {rs(s * (100 - r) / 100)}, less any other expenses.", fmt=rs)
    for p, r, t in ((50000, 10, 2), (80000, 12, 3), (24000, 15, 4), (120000, 8, 5), (36000, 9, 3), (65000, 14, 2)):
        i = p * r * t / 100
        q(B, "e", f"A bank gives simple return at {r}% a year. The return on {rs(p)} for {t} years is:", i, [p * r / 100, p + i, i * 2, i / 2],
          "Simple return = Principal x Rate x Time / 100.", f"= {d(p)} x {r} x {t} / 100 = {rs(i)}.", f"The total amount after {t} years would be {d(p)} + {d(i)} = {rs(p + i)}.", fmt=rs)
    for p, r in ((100000, 10), (50000, 20), (200000, 5), (80000, 10), (40000, 15), (150000, 20)):
        a = p * (1 + r / 100) ** 2
        q(B, "h", f"{rs(p)} is deposited at {r}% a year, compounded yearly. The amount after two years is:", round(a, 2), [p * (100 + 2 * r) / 100, p * (100 + r) / 100, round(a - p, 2)],
          f"After one year: {d(p)} + {r}% = {rs(p * (100 + r) / 100)}.", f"In the second year the return is earned on this larger sum: {r}% of {d(p * (100 + r) / 100)} = {rs(p * (100 + r) / 100 * r / 100)}.", f"Amount = {rs(round(a, 2))}.", f"Simple return would give only {rs(p * (100 + 2 * r) / 100)}.", fmt=rs)
    for dep, r in ((10000, 20), (50000, 10), (8000, 25), (20000, 5), (60000, 12.5), (15000, 10)):
        q(B, "h", f"A new cash deposit of {rs(dep)} is made and banks must keep a cash reserve of {r}%. The largest total of deposits that the banking system can create is:", dep * 100 / r, [dep * r / 100, dep * (100 - r) / 100, dep * (100 + r) / 100],
          f"Credit multiplier = 1 / Reserve ratio = 100 / {r} = {d(100 / r)}.", f"Total deposits = {d(dep)} x {d(100 / r)} = {rs(dep * 100 / r)}.", "This is the theoretical maximum: all extra money is lent and returns to the banks each time.", fmt=rs)
    for val, ins, loss in ((1000000, 600000, 200000), (500000, 400000, 100000), (800000, 200000, 160000), (1200000, 900000, 400000), (400000, 300000, 80000), (2000000, 1500000, 600000)):
        cl = loss * ins / val
        q(INS, "h", f"Property worth {rs(val)} is insured for {rs(ins)}. Fire causes a loss of {rs(loss)}. Under the average clause the claim is:", cl, [loss, ins, loss - cl, ins - loss],
          "Claim = Loss x (Sum insured / Value of property).", f"= {d(loss)} x ({d(ins)} / {d(val)}) = {d(loss)} x {d(ins / val)}.", f"= {rs(cl)}.", f"The owner bears the remaining {rs(loss - cl)}, because the property was under-insured.", fmt=rs)
    for s, r in ((500000, 2), (1200000, 1.5), (300000, 3), (800000, 0.5), (2000000, 1.25), (650000, 2)):
        q(INS, "e", f"A shop is insured for {rs(s)} at a yearly premium of {r}%. The premium is:", s * r / 100, [s * r / 1000, s * r / 10, s * r / 50, s * r / 100 + 500],
          "Premium = Sum insured x Rate / 100.", f"= {d(s)} x {r} / 100 = {rs(s * r / 100)} a year.", "This small certain cost replaces the risk of a very large uncertain loss.", fmt=rs)
    for a, b, loss in ((300000, 200000, 100000), (400000, 100000, 50000), (600000, 300000, 180000), (250000, 750000, 200000), (500000, 300000, 160000), (900000, 600000, 250000)):
        q(INS, "h", f"A building is insured with Company A for {rs(a)} and Company B for {rs(b)}. A covered loss of {rs(loss)} occurs. By the principle of contribution Company A pays:", loss * a / (a + b), [loss, loss * b / (a + b), loss / 2, loss * a / (a + b) / 2],
          "Each insurer pays in the ratio of the sums insured.", f"Ratio = {d(a)} : {d(b)}, and the total is {d(a + b)}.", f"Company A pays {d(loss)} x {d(a)} / {d(a + b)} = {rs(loss * a / (a + b))}.", f"Company B pays the remaining {rs(loss * b / (a + b))}, so the insured gets his loss only once.", fmt=rs)
    for cost, pc in ((400, 25), (1500, 20), (80, 50), (2400, 15), (650, 40), (320, 30)):
        q(M, "e", f"An article costs Rs. {cost:,} and the seller adds a profit of {pc}% on cost. The selling price is:", cost * (100 + pc) / 100, [cost * pc / 100, cost + pc, cost * (100 - pc) / 100],
          f"Profit = {pc}% of {cost:,} = {rs(cost * pc / 100)}.", f"Selling price = Cost + Profit = {cost:,} + {d(cost * pc / 100)} = {rs(cost * (100 + pc) / 100)}.", "Adding a fixed percentage to the cost is called cost-plus or mark-up pricing.", fmt=rs)
    for cost, sp in ((400, 500), (150, 180), (800, 1000), (60, 75), (1200, 1500), (250, 400)):
        q(M, "h", f"An article bought for Rs. {cost:,} is sold for Rs. {sp:,}. The profit as a percentage of the selling price is:", round((sp - cost) / sp * 100, 2), [round((sp - cost) / cost * 100, 2), sp - cost, round(cost / sp * 100, 2)],
          f"Profit = {sp:,} - {cost:,} = Rs. {sp - cost:,}.", f"On the selling price: ({sp - cost:,} / {sp:,}) x 100 = {d(round((sp - cost) / sp * 100, 2), 2)}%. This is called the margin.", f"On cost it would be {d(round((sp - cost) / cost * 100, 2), 2)}%, called the mark-up. Read carefully which one is asked.", fmt=lambda x: d(x, 2) + "%")
    for fc, sp, vc in ((60000, 50, 30), (120000, 200, 140), (45000, 25, 10), (250000, 500, 300), (90000, 80, 50), (36000, 15, 6)):
        be = fc / (sp - vc)
        q(M, "h", f"Fixed cost is {rs(fc)}, selling price Rs. {sp} per unit and variable cost Rs. {vc} per unit. How many units must be sold to break even?", be, [fc / sp, fc / vc, be * 2, fc / (sp + vc)],
          f"Each unit leaves {sp} - {vc} = Rs. {sp - vc} to cover the fixed cost. This is called contribution.", f"Break-even units = Fixed cost / Contribution = {d(fc)} / {sp - vc} = {d(be)}.", "At this level there is neither profit nor loss; every further unit adds to profit.", fmt=lambda x: d(x, 0) + " units")
    for own, tot in ((30, 120), (45, 300), (80, 200), (12, 150), (54, 180), (25, 500)):
        q(M, "e", f"A firm sells goods worth Rs. {own} million in a market whose total sales are Rs. {tot} million. Its market share is:", own / tot * 100, [tot / own, own, 100 - own / tot * 100, own / tot * 100 + 5],
          "Market share = (Firm's sales / Total market sales) x 100.", f"= ({own} / {tot}) x 100 = {d(own / tot * 100)}%.", "It shows how strong the firm is compared with its competitors.", fmt=lambda x: d(x, 2) + "%")
    return c.out
