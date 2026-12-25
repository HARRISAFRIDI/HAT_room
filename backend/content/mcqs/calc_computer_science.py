"""Computer Science calculation questions; every answer is computed here."""

from math import ceil, log2

from content.mcqs.calc import Calc, d

N, L, A, DS, NW, CF, DB, P, OS = (
    "Number Systems", "Digital Logic", "Algorithms", "Data Structures", "Networking",
    "Computer Fundamentals", "Databases", "Programming Concepts", "Operating Systems",
)


def b(x):
    return f"{x:b}"


def h(x):
    return f"{x:X}"


def o(x):
    return f"{x:o}"


def questions():
    c = Calc()
    q = c.ask
    for x in (13, 22, 37, 45, 58, 75, 100, 19):
        steps, y = [], x
        while y:
            steps.append(str(y % 2))
            y //= 2
        q(N, "e", f"The decimal number {x} in binary is:", x, [x + 1, x - 1, x + 2, x - 2, x + 4], f"Divide {x} by 2 again and again and write down each remainder.", f"The remainders in order are {', '.join(steps)}.", f"Read them from last to first: {b(x)}.", f"Check: the place values with a 1 add up to {' + '.join(str(2**i) for i in range(7, -1, -1) if x >> i & 1)} = {x}.", fmt=b)
    for x in (11, 26, 43, 54, 77, 90, 29, 101):
        q(N, "e", f"The binary number {b(x)} in decimal is:", x, [x + 2, x - 1, x + 1, x * 2, x // 2], "From the right, the place values are 1, 2, 4, 8, 16, 32, 64 and so on.", f"Add the place values where there is a 1: {' + '.join(str(2**i) for i in range(7, -1, -1) if x >> i & 1)}.", f"= {x}.", fmt=str)
    for x in (47, 171, 255, 92, 200, 314, 59, 126):
        q(N, "m", f"The decimal number {x} in hexadecimal is:", x, [x + 16, x - 1, x + 1, x - 16 if x > 16 else None], f"Divide by 16: {x} = {x // 16} x 16 + {x % 16}." if x < 256 else f"Divide by 16: {x} = {x // 16} x 16 + {x % 16}, and {x // 16} = {x // 256} x 16 + {x // 16 % 16}.", "Remainders 10 to 15 are written as A, B, C, D, E and F.", f"So {x} in decimal = {h(x)} in hexadecimal.", "Remember to read the digits from the last remainder to the first.", fmt=h)
    for x in (0x2F, 0x1A, 0xB4, 0x3C, 0xFF, 0x7E, 0x10, 0xC5):
        q(N, "m", f"The hexadecimal number {h(x)} in decimal is:", x, [x + 16, x - 1, int(h(x)) if h(x).isdigit() else x + 6, x - 16], f"The place values are 16 and 1, and the digits stand for {x // 16} and {x % 16}.", f"= {x // 16} x 16 + {x % 16} x 1 = {x // 16 * 16} + {x % 16}.", f"= {x}. Letters A to F stand for 10 to 15.", fmt=str)
    for x in (0b11010110, 0b10111001, 0b01011110, 0b11110011, 0b10101100, 0b01100111):
        s = f"{x:08b}"
        q(N, "m", f"The binary number {s} in hexadecimal is:", x, [x ^ 0x11, x ^ 0x20, x ^ 0x02, x ^ 0x40], f"Divide the bits into groups of four from the right: {s[:4]} and {s[4:]}.", f"{s[:4]} = {x >> 4} = {h(x >> 4)}, and {s[4:]} = {x & 15} = {h(x & 15)}.", f"So the answer is {h(x)}. This works because 16 is 2 to the power 4.", fmt=h)
    for x in (0o37, 0o52, 0o64, 0o125, 0o71, 0o46):
        q(N, "m", f"The octal number {o(x)} in decimal is:", x, [int(o(x)), x + 8, x - 1, x + 1], "The place values in octal are 1, 8, 64 and so on.", "= " + " + ".join(f"{dg} x {8**i}" for i, dg in reversed(list(enumerate(reversed(o(x)))))) + f" = {x}.", f"Octal {o(x)} is not equal to decimal {o(x)}, because the place values are different.", fmt=str)
    for x, y in ((11, 6), (13, 7), (21, 10), (27, 5), (14, 14), (25, 19), (9, 15), (30, 3)):
        q(N, "m", f"The sum of the binary numbers {b(x)} and {b(y)} is:", x + y, [x + y + 1, x + y - 1, x | y, x + y + 2, x ^ y], "In binary 1 + 1 = 10, so write 0 and carry 1; and 1 + 1 + 1 = 11, so write 1 and carry 1.", f"Adding column by column from the right gives {b(x + y)}.", f"Check in decimal: {x} + {y} = {x + y}, which is {b(x + y)} in binary.", fmt=b)
    for x in (5, 12, 20, 7, 33, 50):
        t = 256 - x
        s = f"{x:08b}"
        inv = f"{255 - x:08b}"
        q(N, "h", f"The 8-bit two's complement representation of -{x} is:", t, [255 - x, x, 128 + x, t + 1], f"Write {x} in 8 bits: {s}.", f"Change every 0 to 1 and every 1 to 0: {inv}. This is the one's complement.", f"Add 1: {t:08b}.", "Stopping at the one's complement is the usual mistake.", fmt=lambda v: f"{v:08b}")
    for n in (4, 6, 8, 10, 5, 12):
        q(N, "m", f"The largest unsigned number that can be stored in {n} bits is:", 2**n - 1, [2**n, 2 ** (n - 1), 2 ** (n - 1) - 1, n * 2], f"With {n} bits there are 2 to the power {n} = {2**n:,} different patterns.", f"They represent the numbers from 0 to {2**n - 1:,}.", f"So the largest is {2**n:,} - 1 = {2**n - 1:,}, because one pattern is used for zero.")
    # fundamentals: storage
    for a, u1, u2 in ((4, "KB", "bytes"), (3, "MB", "KB"), (2, "GB", "MB"), (8, "TB", "GB"), (16, "KB", "bytes"), (5, "GB", "MB")):
        q(CF, "e", f"Using 1 {u1} = 1,024 {u2}, how many {u2} are there in {a} {u1}?", a * 1024, [a * 1000, a * 100, a * 1024 // 2, 1024], "In binary units each step is 1,024 times the one before, because 1,024 = 2 to the power 10.", f"{a} {u1} = {a} x 1,024 {u2} = {a * 1024:,} {u2}.", "Using 1,000 gives the decimal unit, which disk makers often use.", fmt=lambda v, u=u2: d(v) + " " + u)
    for size, sp in ((60, 8), (90, 20), (150, 40), (45, 12), (700, 100), (25, 10)):
        q(NW, "h", f"How long does it take to download a file of {size} megabytes (MB) at {sp} megabits per second (Mbps)?", size * 8 / sp, [size / sp, size * 8, size * sp / 8, size * 8 / sp + 5], f"First change bytes to bits: {size} MB x 8 = {size * 8:,} megabits.", f"Time = {size * 8:,} / {sp} = {d(size * 8 / sp)} seconds.", "Note the letters: capital B means bytes and small b means bits. Forgetting the 8 is the usual mistake.", fmt=lambda v: d(v, 2) + " seconds")
    for w, ht, bits in ((800, 600, 8), (1024, 768, 8), (640, 480, 24), (100, 200, 16), (1000, 500, 24), (320, 240, 8)):
        by = w * ht * bits // 8
        q(CF, "h", f"An uncompressed image is {w} x {ht} pixels with {bits} bits per pixel. Its size in bytes is:", by, [w * ht * bits, w * ht if bits != 8 else w * ht * 2, by // 2, (w + ht) * bits], f"Number of pixels = {w} x {ht} = {w * ht:,}.", f"Total bits = {w * ht:,} x {bits} = {w * ht * bits:,}.", f"Bytes = {w * ht * bits:,} / 8 = {by:,}, because 1 byte has 8 bits.")
    # networking
    for n in (5, 6, 8, 10, 12, 4):
        q(NW, "m", f"How many cables are needed to connect {n} computers in a full mesh topology?", n * (n - 1) // 2, [n * (n - 1), n, n - 1, n * n], f"Each of the {n} computers is linked to the other {n - 1}.", f"That gives {n} x {n - 1} = {n * (n - 1)} ends, but each cable has two ends.", f"Cables = {n * (n - 1)} / 2 = {n * (n - 1) // 2}.")
    for p in (24, 26, 27, 28, 25, 29):
        q(NW, "h", f"How many usable host addresses are there in an IPv4 network with the prefix /{p}?", 2 ** (32 - p) - 2, [2 ** (32 - p), 2 ** (32 - p) - 1, 32 - p, 2 ** (31 - p)], f"An IPv4 address has 32 bits, so {32 - p} bits are left for hosts.", f"Total addresses = 2 to the power {32 - p} = {2 ** (32 - p)}.", f"Two are reserved, one for the network and one for broadcast: {2 ** (32 - p)} - 2 = {2 ** (32 - p) - 2}.")
    # algorithms
    for n in (16, 100, 1000, 64, 500, 5000):
        k = int(log2(n)) + 1
        q(A, "h", f"What is the greatest number of comparisons binary search needs in a sorted list of {n:,} items?", k, [n, n // 2, k - 1, k + 2], "Each comparison removes half of the remaining items.", f"The number of steps is the whole part of log2({n:,}), plus 1.", f"2 to the power {k - 1} = {2 ** (k - 1):,} is not more than {n:,}, and 2 to the power {k} = {2**k:,} is more, so {k} comparisons are enough.", f"Linear search could need all {n:,}.")
    for n in (5, 6, 8, 10, 12, 7):
        q(A, "m", f"In the worst case, how many comparisons does basic bubble sort make for {n} items?", n * (n - 1) // 2, [n * n, n * (n - 1), n, n * (n + 1) // 2], f"The first pass makes {n - 1} comparisons, the next {n - 2}, and so on down to 1.", f"Total = {n - 1} + {n - 2} + ... + 1 = n(n - 1)/2.", f"= {n} x {n - 1} / 2 = {n * (n - 1) // 2}.")
    # data structures
    for ops in (("push 5", "push 8", "pop", "push 3", "push 9", "pop"), ("push 2", "push 4", "push 6", "pop", "pop", "push 7"), ("push 1", "push 9", "push 5", "pop", "push 4"), ("push 10", "push 20", "pop", "pop", "push 30", "push 40"), ("push 7", "push 3", "push 8", "push 6", "pop", "pop"), ("push 15", "push 25", "push 35", "pop", "push 45", "pop")):
        st, vals = [], []
        for op in ops:
            if op == "pop":
                st.pop()
            else:
                st.append(int(op.split()[1]))
                vals.append(st[-1])
        q(DS, "m", f"A stack is empty. These operations are done: {', '.join(ops)}. Which value is now at the top?", st[-1], [v for v in reversed(vals) if v != st[-1]] + [0], "A stack is last in, first out: pop always removes the newest value.", f"After all the operations the stack, from bottom to top, holds {', '.join(map(str, st))}.", f"So the value at the top is {st[-1]}.", fmt=str)
    for seq in ((4, 7, 1, 9), (12, 5, 8, 3), (6, 2, 11, 10), (20, 15, 30, 25), (3, 14, 9, 5), (8, 1, 13, 7)):
        q(DS, "e", f"The values {', '.join(map(str, seq))} are added to an empty queue in this order. Two values are removed. Which value is now at the front?", seq[2], [seq[0], seq[1], seq[3]], "A queue is first in, first out: the earliest value leaves first.", f"The two values removed are {seq[0]} and {seq[1]}.", f"The queue now holds {seq[2]}, {seq[3]}, so {seq[2]} is at the front. In a stack the result would be different.", fmt=str)
    for k in (3, 4, 5, 6, 7, 2):
        q(DS, "m", f"The greatest number of nodes in a binary tree with {k} levels (the root is level 1) is:", 2**k - 1, [2**k, 2 ** (k - 1), k * 2, 2**k + 1], "Each level can have twice as many nodes as the level above.", f"Total = {' + '.join(str(2**i) for i in range(k))} = {2**k - 1}.", f"In short, 2 to the power {k}, minus 1. The last level alone has {2 ** (k - 1)} nodes.")
    for base, size, i in ((1000, 4, 5), (2000, 2, 10), (500, 8, 3), (3200, 4, 12), (100, 1, 25), (6000, 8, 7)):
        q(DS, "h", f"An array starts at memory address {base} and each element takes {size} byte{'s' if size > 1 else ''}. If the first index is 0, the address of element [{i}] is:", base + size * i, [base + size * (i - 1), base + i if size > 1 else base + i + 1, base + size * (i + 1), base * i], "Address = Starting address + Index x Size of one element.", f"= {base} + {i} x {size} = {base + size * i}.", f"There are {i} elements before it, because counting starts from 0.", fmt=str)
    # databases
    for r, k in ((5, 4), (10, 3), (6, 7), (20, 5), (8, 8), (12, 6)):
        q(DB, "h", f"Table A has {r} rows and Table B has {k} rows. How many rows does their Cartesian product (cross join) have?", r * k, [r + k, max(r, k), r * k // 2, r * k + r], "A cross join pairs every row of the first table with every row of the second.", f"Rows = {r} x {k} = {r * k}.", f"An ordinary join then keeps only the pairs that match. Adding {r} + {k} would be a union, not a product.")
    # programming
    for a, bb in ((17, 5), (29, 4), (50, 7), (100, 9), (23, 6), (81, 10)):
        q(P, "e", f"In C, what is the value of {a} % {bb}?", a % bb, [a // bb, a / bb, bb, a % bb + 1, a % bb + 2], "The % operator gives the remainder of a whole-number division.", f"{bb} goes into {a} {a // bb} times: {bb} x {a // bb} = {bb * (a // bb)}.", f"Remainder = {a} - {bb * (a // bb)} = {a % bb}. The expression {a} / {bb} would give {a // bb}.", fmt=lambda v: d(v, 2))
    for a, bb, cc in ((2, 3, 4), (10, 4, 2), (5, 6, 3), (20, 2, 5), (7, 8, 2), (12, 3, 6)):
        q(P, "e", f"What is the value of the expression {a} + {bb} * {cc} in most programming languages?", a + bb * cc, [(a + bb) * cc, a * bb + cc, a + bb + cc, a * bb * cc], "Multiplication has a higher priority than addition, so it is done first.", f"{bb} * {cc} = {bb * cc}, and then {a} + {bb * cc} = {a + bb * cc}.", f"To add first, brackets are needed: ({a} + {bb}) * {cc} = {(a + bb) * cc}.")
    for s, e, st in ((1, 10, 1), (0, 10, 2), (5, 20, 5), (2, 20, 3), (1, 50, 7), (10, 100, 10)):
        vals = list(range(s, e + 1, st))
        q(P, "m", f"How many times does this loop run? for (i = {s}; i <= {e}; i = i + {st})", len(vals), [len(vals) - 1, len(vals) + 1, e, e - s, e // st + 3], f"i takes the values {', '.join(map(str, vals[:4]))} and so on, up to {vals[-1]}.", f"The next value, {vals[-1] + st}, is more than {e}, so the loop stops.", f"Number of values = ({vals[-1]} - {s}) / {st} + 1 = {len(vals)}.")
    for n in (3, 4, 5, 6):
        import math

        f = math.factorial(n)
        q(P, "h", f"A recursive function is defined by f(0) = 1 and f(n) = n * f(n - 1). The value of f({n}) is:", f, [n * n, f // n, n * (n + 1) // 2, f * 2], "The function calls itself with a smaller number until it reaches f(0) = 1.", f"f({n}) = {' x '.join(str(i) for i in range(n, 0, -1))} x 1.", f"= {f}. This is the factorial of {n}.")
    # logic
    for A1, B1, C1 in ((1, 0, 1), (0, 1, 1), (1, 1, 0), (0, 0, 1), (1, 0, 0), (1, 1, 1)):
        for form, fn, txt in (("(A AND B) OR C", lambda a, x, y: a & x | y, "the bracket A AND B is found first, then it is ORed with C"), ("(A OR B) AND C", lambda a, x, y: (a | x) & y, "the bracket A OR B is found first, then it is ANDed with C")):
            v = fn(A1, B1, C1)
            inner = A1 & B1 if form.endswith("OR C") else A1 | B1
            c.pick(L, "medium", f"If A = {A1}, B = {B1} and C = {C1}, what is the value of the Boolean expression {form}?", str(v), [str(1 - v), str(2 + v), "It cannot be found"], f"AND gives 1 only if both parts are 1; OR gives 1 if either part is 1. Here {txt}.", f"First part = {inner}, and C = {C1}.", f"Result = {inner} {'OR' if form.endswith('OR C') else 'AND'} {C1} = {v}. A Boolean result is always 0 or 1.")
    for n in (2, 3, 4, 5, 6):
        q(L, "e", f"How many rows does the truth table of a circuit with {n} inputs have?", 2**n, [2 * n, n * n if n * n != 2**n else n + 3, 2**n - 1, 2 ** (n + 1)], "Each input can be 0 or 1, so every new input doubles the number of rows.", f"Rows = 2 to the power {n} = {2**n}.", "The rows list every possible combination of the inputs.")
    for x, m in ((8, 3), (16, 4), (32, 5), (64, 6), (5, 3), (10, 4)):
        assert ceil(log2(x)) == m
        q(L, "h", f"What is the least number of flip-flops needed for a counter with {x} different states?", m, [x, x // 2, m + 1, m - 1], "Each flip-flop stores one bit, so n flip-flops give 2 to the power n states.", f"{m - 1} flip-flops give only {2 ** (m - 1)} states, while {m} give {2**m}.", f"So at least {m} flip-flops are needed for {x} states.")
    # operating systems
    for bt in ((5, 3, 8), (10, 4, 6), (2, 7, 3), (6, 6, 3), (12, 2, 4), (3, 9, 6)):
        w = [0, bt[0], bt[0] + bt[1]]
        q(OS, "h", f"Three processes arrive together and need {bt[0]}, {bt[1]} and {bt[2]} ms of CPU time. They run in this order by first come first served. The total waiting time of all three is:", sum(w), [sum(bt), sum(bt) + w[2], w[2], sum(w) + 3], "Waiting time is the time a process spends before it starts running.", f"First process waits 0 ms, the second {w[1]} ms and the third {bt[0]} + {bt[1]} = {w[2]} ms.", f"Total = 0 + {w[1]} + {w[2]} = {sum(w)} ms, so the average is {sum(w)} / 3 ms.", fmt=lambda v: d(v) + " ms")
    for mem, pg in ((64, 4), (32, 2), (128, 8), (16, 1), (256, 4), (48, 4)):
        q(OS, "m", f"A process needs {mem} KB of memory and the page size is {pg} KB. How many pages does it need?", mem // pg, [mem * pg, mem, mem // pg + 1, mem // pg // 2], "In paging a process is divided into equal pages.", f"Pages = Size of process / Page size = {mem} / {pg} = {mem // pg}.", "Each page can be placed in any free frame of the same size in main memory.")
    return c.out
