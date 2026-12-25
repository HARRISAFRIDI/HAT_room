"""Order-of-events and figures questions for Pakistan Studies, built from one checked list of dates."""

from content.mcqs.calc import Calc, d

M, C, F, G, S = "Pakistan Movement", "Constitutional History", "Foreign Policy", "Geography of Pakistan", "Culture and Society"

EVENTS = {
    M: [
        (1857, "the War of Independence"), (1875, "the start of the M.A.O. School at Aligarh"), (1885, "the founding of the Congress"),
        (1905, "the Partition of Bengal"), (1906, "the founding of the Muslim League"), (1909, "the Minto-Morley Reforms"),
        (1911, "the annulment of the Partition of Bengal"), (1916, "the Lucknow Pact"), (1919, "the Montagu-Chelmsford Reforms"),
        (1927, "the appointment of the Simon Commission"), (1928, "the Nehru Report"), (1929, "Mr Jinnah's Fourteen Points"),
        (1930, "the Allahabad Address"), (1935, "the Government of India Act that gave provincial autonomy"), (1940, "the Lahore Resolution"),
        (1942, "the Cripps Mission"), (1944, "the Gandhi-Jinnah Talks"), (1945, "the Simla Conference"), (1946, "the Cabinet Mission Plan"),
        (1947, "the 3 June Plan"),
    ],
    C: [
        (1949, "the Objectives Resolution"), (1956, "the first Constitution"), (1958, "the first countrywide Martial Law"),
        (1962, "the second Constitution"), (1970, "the first general elections on adult franchise"), (1973, "the third Constitution"),
        (1977, "the Martial Law of General Zia-ul-Haq"), (1985, "the Eighth Amendment"), (1997, "the Thirteenth Amendment"),
        (1999, "the military takeover of General Musharraf"), (2010, "the Eighteenth Amendment"), (2018, "the merger of FATA with Khyber Pakhtunkhwa"),
    ],
    F: [
        (1947, "Pakistan's entry into the United Nations"), (1954, "the joining of SEATO"), (1955, "the joining of the Baghdad Pact"),
        (1960, "the Indus Waters Treaty"), (1965, "the September war with India"), (1966, "the Tashkent Declaration"),
        (1971, "the separation of East Pakistan"), (1972, "the Simla Agreement"), (1974, "the Lahore Islamic Summit"),
        (1985, "the founding of SAARC"), (1998, "the nuclear tests at Chagai"), (2015, "the launch of CPEC agreements in Islamabad"),
    ],
}

AREAS = [("Balochistan", 347190), ("Punjab", 205344), ("Sindh", 140914), ("Khyber Pakhtunkhwa", 101741)]


def questions():
    c = Calc()
    for topic, ev in EVENTS.items():
        n = len(ev)
        sets = []
        for i in range(n):
            for gap in ((1, 2, 3), (2, 5, 7), (3, 4, 9)):
                ids = tuple(sorted({i, (i + gap[0]) % n, (i + gap[1]) % n, (i + gap[2]) % n}))
                if len(ids) == 4 and ids not in sets:
                    sets.append(ids)
        want = 34 if topic == M else 20
        step = max(1, len(sets) // want)
        for k, ids in enumerate(sets[::step][:want]):
            four = [ev[j] for j in ids]
            line = "; ".join(f"{t} ({y})" for y, t in four)
            first = k % 2 == 0
            right = four[0] if first else four[-1]
            names = [t[0].upper() + t[1:] for _, t in four]
            rn = right[1][0].upper() + right[1][1:]
            listed = ", ".join(t for _, t in sorted(four, key=lambda e: e[1]))
            c.pick(topic, "hard" if k % 3 else "medium", f"Which of these events took place {'first' if first else 'last'}: {listed}?", rn, [x for x in names if x != rn], f"The correct order is: {line}.", f"So the {'earliest' if first else 'latest'} of the four is {right[1]}, in {right[0]}.", "Learning events in order of their years makes such questions easy.")
    pairs = [
        (M, 1857, "the War of Independence", 1947, "the creation of Pakistan"), (M, 1906, "the founding of the Muslim League", 1940, "the Lahore Resolution"),
        (M, 1930, "the Allahabad Address", 1947, "the creation of Pakistan"), (M, 1940, "the Lahore Resolution", 1947, "the creation of Pakistan"),
        (M, 1905, "the Partition of Bengal", 1911, "its annulment"), (C, 1947, "the creation of Pakistan", 1956, "its first Constitution"),
        (C, 1956, "the first Constitution", 1962, "the second Constitution"), (C, 1962, "the second Constitution", 1973, "the third Constitution"),
        (C, 1947, "the creation of Pakistan", 1970, "its first general elections"), (F, 1965, "the September war", 1971, "the separation of East Pakistan"),
        (F, 1947, "the creation of Pakistan", 1998, "its nuclear tests"),
    ]
    for topic, y1, a, y2, z in pairs:
        g = y2 - y1
        c.ask(topic, "m", f"How many years passed between {a} and {z}?", g, [g + 2, g - 1, g + 5, g + 3], f"{a[0].upper()}{a[1:]} was in {y1}, and {z} came in {y2}.", f"{y2} - {y1} = {g} years.", "Remember both years, because each of them is often asked alone as well.", fmt=lambda v: d(v) + " years")
    for i, (name, area) in enumerate(AREAS):
        rest = [x for x in AREAS if x[0] != name]
        order = ["largest", "second largest", "third largest", "smallest"]
        c.pick(G, "easy", f"Which is the {order[i]} province of Pakistan by area?", name, [x[0] for x in rest], f"{name} has an area of about {d(area)} square kilometres.", "In order of area: " + ", ".join(f"{a} ({d(b)})" for a, b in AREAS) + ".", "By population the order is different: Punjab is first and Balochistan is last.")
        c.pick(G, "medium", f"The area of {name}, in square kilometres, is about:", d(area), [d(x[1]) for x in rest], f"{name} covers about {d(area)} square kilometres and is the {order[i]} province by area.", "The figures for Khyber Pakhtunkhwa include the tribal districts merged in 2018.", "The total area of Pakistan is 796,096 square kilometres.")
    for h, kids in ((8611, "K2"), (8126, "Nanga Parbat"), (7708, "Tirich Mir")):
        c.ask(G, "m", f"What is the height of {kids} above sea level?", h, [8848, 8051 if h != 8051 else 1, 7788, 8516], f"{kids} is {d(h)} metres high.", "The height of Mount Everest, the highest peak in the world, is about 8,848 metres.", "Pakistan has five peaks above 8,000 metres: K2, Nanga Parbat, Gasherbrum I, Broad Peak and Gasherbrum II.", fmt=lambda v: d(v) + " metres")
    return c.out
