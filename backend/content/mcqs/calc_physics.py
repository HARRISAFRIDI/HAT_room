"""Physics questions; every answer is computed here, and wrong options are the usual mistakes."""

from math import sqrt

from content.mcqs.calc import Calc, d, r2, unit

ME, KI, DY, WE, CI, WA, TH, ES, CU, MG, OP, MO = (
    "Measurements", "Kinematics", "Dynamics", "Work, Energy and Power", "Circular Motion", "Waves and Oscillations",
    "Thermodynamics", "Electrostatics", "Current Electricity", "Magnetism", "Optics", "Modern Physics",
)
UP = str.maketrans("0123456789-", "⁰¹²³⁴⁵⁶⁷⁸⁹⁻")


def p10(n):
    return "10" + str(n).translate(UP)


def mechanics(c):
    q, p = c.ask, c.pick
    for v in (36, 54, 72, 90, 108, 126):
        q(ME, "e", f"A speed of {v} km/h is equal to:", v / 3.6, [v * 3.6, v / 60, v * 1000 / 60, v / 3.6 + 5], "1 km = 1,000 m and 1 hour = 3,600 s, so 1 km/h = 5/18 m/s.", f"{v} x 5 / 18 = {d(v / 3.6)} m/s.", "To change m/s into km/h, multiply by 18/5 instead. The value in m/s is always the smaller one.", fmt=unit("m/s", r2))
    for name, a, dim in (("velocity", "distance / time", "[L T⁻¹]"), ("acceleration", "velocity / time", "[L T⁻²]"), ("force", "mass x acceleration", "[M L T⁻²]"), ("work", "force x distance", "[M L² T⁻²]"), ("power", "work / time", "[M L² T⁻³]"), ("pressure", "force / area", "[M L⁻¹ T⁻²]"), ("momentum", "mass x velocity", "[M L T⁻¹]"), ("density", "mass / volume", "[M L⁻³]")):
        pool = ["[M L T⁻²]", "[M L² T⁻²]", "[M L² T⁻³]", "[M L⁻¹ T⁻²]", "[M L T⁻¹]", "[L T⁻²]", "[L T⁻¹]", "[M L⁻³]"]
        k = pool.index(dim)
        p(ME, "medium", f"What are the dimensions of {name}?", dim, [pool[(k + j) % 8] for j in (1, 3, 6)], f"{name[0].upper()}{name[1:]} = {a}.", "Write each quantity in terms of mass [M], length [L] and time [T], and then combine the powers.", f"This gives {dim}. Dimensions help to check whether an equation can be correct.")
    for x, n in (("0.00450", 3), ("1200.5", 5), ("0.0306", 3), ("7.00", 3), ("60.07", 4), ("0.5", 1)):
        q(ME, "m", f"How many significant figures are there in {x}?", n, [len(x.replace(".", "")) if len(x.replace(".", "")) != n else n + 1, n - 1, n + 2, n + 1], "All non-zero digits count, and so do zeros between them.", "Zeros at the beginning do not count, but zeros at the end after a decimal point do.", f"So {x} has {n} significant figure{'s' if n > 1 else ''}.")
    for sym, name, e in (("k", "kilo", 3), ("M", "mega", 6), ("G", "giga", 9), ("m", "milli", -3), ("μ", "micro", -6), ("n", "nano", -9)):
        p(ME, "easy", f"The prefix \"{name}\" ({sym}) stands for a factor of:", p10(e), [p10(x) for x in (e + 3, e - 3, -e)], f"{name[0].upper()}{name[1:]} means {p10(e)}.", "Prefixes usually change in steps of a thousand: milli, micro, nano, or kilo, mega, giga.", f"Its symbol is {sym}. Take care with capital M (mega) and small m (milli), which are very different.")
    for main, vs, coin in ((3.2, 4, 0.01), (2.5, 7, 0.01), (1.8, 3, 0.01), (4.6, 9, 0.01), (0.9, 5, 0.01)):
        q(ME, "h", f"A vernier calliper with least count 0.01 cm shows {main} cm on the main scale, and division {vs} of the vernier matches. There is no zero error. The reading is:", main + vs * coin, [main + vs, main + vs * 0.1, main - vs * coin, main + vs * 0.001], "Reading = Main scale reading + Matching division x Least count.", f"= {main} + {vs} x 0.01 = {main} + {d(vs * coin)}.", f"= {d(main + vs * coin)} cm. If there were a zero error, it would have to be corrected as well.", fmt=unit("cm"))
    # kinematics
    for u, a, t in ((5, 2, 6), (0, 4, 8), (10, 3, 5), (20, -2, 7), (12, 1.5, 4), (30, -5, 4)):
        q(KI, "e", f"A car with an initial velocity of {u} m/s has an acceleration of {a} m/s². Its velocity after {t} s is:", u + a * t, [u - a * t, a * t if u else a * t * t, u + a, (u + a) * t], "First equation of motion: v = u + at.", f"= {u} + ({a}) x {t} = {d(u + a * t)} m/s.", "A negative acceleration means that the car is slowing down. Multiply before adding.", fmt=unit("m/s"))
        q(KI, "m", f"A body with initial velocity {u} m/s and acceleration {a} m/s² covers what distance in {t} s?", u * t + a * t * t / 2, [u * t + a * t * t, u * t if u else a * t, (u + a) * t, a * t * t / 2 if u else a * t * t * 2], "Second equation of motion: s = ut + ½at².", f"= {u} x {t} + ½ x ({a}) x {t * t} = {d(u * t)} + ({d(a * t * t / 2)}).", f"= {d(u * t + a * t * t / 2)} m. Forgetting the ½ is the usual mistake.", fmt=unit("m"))
    for u, v, s in ((0, 20, 50), (10, 30, 80), (5, 15, 25), (20, 0, 40), (0, 12, 36), (25, 5, 60)):
        a = (v * v - u * u) / (2 * s)
        q(KI, "h", f"The velocity of a body changes from {u} m/s to {v} m/s in a distance of {s} m. Its acceleration is:", a, [(v * v - u * u) / s, -a, (v - u) / s if v > u else -(v - u) / s, a * 3], "Time is not given in the question, so use the third equation of motion: 2as = v² - u².", f"2 x a x {s} = {v * v} - {u * u} = {v * v - u * u}.", f"a = {v * v - u * u} / {2 * s} = {d(a)} m/s²." + (" The minus sign shows that the body slows down." if a < 0 else ""), fmt=unit("m/s²"), neg=a < 0)
    for t in (2, 3, 4, 5, 6, 1):
        q(KI, "m", f"A stone is dropped from rest and reaches the ground in {t} s (g = 10 m/s², no air resistance). The height is:", 5 * t * t, [10 * t * t, 10 * t, 5 * t if t > 1 else 15, 20 * t], "The stone starts from rest, so h = ½gt².", f"= ½ x 10 x {t}² = 5 x {t * t} = {5 * t * t} m.", f"Its speed on reaching the ground would be gt = {10 * t} m/s. The mass of the stone does not matter.", fmt=unit("m"))
    for u in (10, 20, 30, 40, 50):
        q(KI, "m", f"A ball is thrown straight up at {u} m/s (g = 10 m/s², no air resistance). The greatest height it reaches is:", u * u / 20, [u * u / 10, u / 10, u * 2 if u * 2 != u * u / 20 else u * 3, u * u / 40], "At the highest point the velocity is zero, so h = u² / 2g.", f"= {u * u} / 20 = {d(u * u / 20)} m.", f"It takes u/g = {u // 10} s to go up and the same time to come down.", fmt=unit("m"))
    for d1, v1, d2, v2 in ((60, 30, 60, 60), (120, 40, 120, 60), (100, 50, 200, 40), (90, 45, 60, 30), (80, 20, 80, 80)):
        t = d1 / v1 + d2 / v2
        q(KI, "h", f"A bus covers {d1} km at {v1} km/h and then {d2} km at {v2} km/h. Its average speed is:", (d1 + d2) / t, [(v1 + v2) / 2, v1 + v2, (d1 + d2) / 2, (d1 + d2) / t + 4], "Average speed = Total distance / Total time.", f"Total time = {d1}/{v1} + {d2}/{v2} = {r2(d1 / v1)} + {r2(d2 / v2)} = {r2(t)} h.", f"Average speed = {d1 + d2} / {r2(t)} = {r2((d1 + d2) / t)} km/h. The average of the two speeds is not generally the correct answer.", fmt=unit("km/h", r2))
    for u in (10, 20, 30, 40):
        q(KI, "h", f"A ball is thrown at {u} m/s at an angle of 45° to the ground (g = 10 m/s²). Its horizontal range is:", u * u / 10, [u * u / 20, u * u / 5, u * 45 / 10, u], "Range = u² sin 2θ / g.", f"At 45°, sin 2θ = sin 90° = 1, so Range = {u * u} / 10 = {u * u // 10} m.", "This is the greatest possible range for the given speed when air resistance is ignored.", fmt=unit("m"))
    # dynamics
    for m, a in ((5, 3), (12, 2.5), (0.4, 10), (1500, 2), (60, 1.5), (8, 0.75)):
        q(DY, "e", f"What net force gives a body of mass {d(m)} kg an acceleration of {a} m/s²?", m * a, [m / a, a / m, m + a, m * a * 10], "Newton's second law: F = ma.", f"= {d(m)} x {a} = {d(m * a)} N.", "This is the net force, which means the total of all the forces, including friction.", fmt=unit("N"))
    for f, fr_, m in ((50, 20, 6), (100, 40, 12), (30, 6, 8), (200, 50, 25), (75, 15, 20), (48, 12, 9)):
        q(DY, "m", f"A block of {m} kg is pulled by a force of {f} N against a friction of {fr_} N. Its acceleration is:", (f - fr_) / m, [f / m, (f + fr_) / m, fr_ / m, (f - fr_) * m], f"Net force = {f} - {fr_} = {f - fr_} N, because friction acts against the motion.", f"a = F/m = {f - fr_} / {m} = {r2((f - fr_) / m)} m/s².", f"Using {f} N without subtracting friction is the usual mistake.", fmt=unit("m/s²", r2))
    for m, v in ((2, 15), (0.5, 40), (1000, 20), (70, 4), (0.02, 300), (6, 2.5)):
        q(DY, "e", f"The momentum of a body of mass {d(m)} kg moving at {v} m/s is:", m * v, [m * v * v / 2, v / m, m + v, m * v * 10], "Momentum = Mass x Velocity.", f"= {d(m)} x {v} = {d(m * v)} kg m/s.", "It is a vector and points in the direction of the velocity. Its unit is also written as N s.", fmt=unit("kg m/s"))
    for m, u, v, t in ((0.15, 20, 0, 0.1), (2, 5, 15, 4), (1200, 10, 25, 6), (0.5, 0, 12, 0.02), (3, 4, 10, 2)):
        f = m * abs(v - u) / t
        q(DY, "m", f"A body of mass {d(m)} kg changes its velocity from {u} m/s to {v} m/s in {t} s. The size of the average force on it is:", f, [m * abs(v - u), m * (v + u) / t if u and v else f * 2, m * max(u, v), f / 10], "Force = Change of momentum / Time.", f"Change of momentum = {d(m)} x {abs(v - u)} = {d(m * abs(v - u))} kg m/s.", f"Force = {d(m * abs(v - u))} / {t} = {d(f)} N. A longer time makes the force smaller, which is why a fielder pulls the hands back.", fmt=unit("N"))
    for m1, u1, m2, u2 in ((2, 6, 1, 0), (3, 4, 1, 0), (4, 5, 6, 0), (1000, 15, 500, 0), (2, 8, 2, 4)):
        v = (m1 * u1 + m2 * u2) / (m1 + m2)
        q(DY, "h", f"A trolley of {d(m1)} kg moving at {u1} m/s hits a trolley of {d(m2)} kg {'at rest' if u2 == 0 else f'moving at {u2} m/s in the same direction'}, and they stick together. Their common velocity is:", v, [u1, (u1 + u2) / 2, m1 * u1 / m2, v / 2], "Momentum is conserved: total before = total after.", f"Total before = {d(m1)} x {u1} + {d(m2)} x {u2} = {d(m1 * u1 + m2 * u2)} kg m/s.", f"Velocity = {d(m1 * u1 + m2 * u2)} / {d(m1 + m2)} = {r2(v)} m/s. Some kinetic energy is lost, because the collision is inelastic.", fmt=unit("m/s", r2))
    for m in (5, 60, 0.5, 12, 75):
        q(DY, "e", f"The weight of a body of mass {m} kg on the earth (g = 10 m/s²) is:", m * 10, [m, m / 10, m * 100, m * 5], "Weight = Mass x g.", f"= {m} x 10 = {d(m * 10)} N.", "Mass is in kilograms and stays the same everywhere. Weight is a force in newtons, and on the moon it is about one sixth.", fmt=unit("N"))
    # work, energy, power
    for f, s, ang in ((20, 5, 0), (50, 4, 60), (100, 3, 60), (30, 10, 90), (80, 2.5, 0), (40, 6, 60)):
        cos = {0: 1, 60: 0.5, 90: 0}[ang]
        q(WE, "m", f"A force of {f} N moves a body {s} m, and the angle between the force and the motion is {ang}°. The work done is:", f * s * cos, [f * s if cos != 1 else f * s / 2, f + s, f / s, f * s * 2], "Work = Force x Distance x cos θ.", f"cos {ang}° = {cos}, so Work = {f} x {s} x {cos} = {d(f * s * cos)} J.", "Only the part of the force along the motion does work. At 90° no work is done.", fmt=unit("J"))
    for m, v in ((2, 6), (4, 5), (0.5, 20), (1000, 10), (10, 3), (0.1, 40)):
        q(WE, "e", f"The kinetic energy of a body of mass {d(m)} kg moving at {v} m/s is:", m * v * v / 2, [m * v * v, m * v, m * v / 2, m * v * v / 4], "Kinetic energy = ½mv².", f"= ½ x {d(m)} x {v}² = ½ x {d(m)} x {v * v}.", f"= {d(m * v * v / 2)} J. If the speed is doubled, this energy becomes four times as large.", fmt=unit("J"))
    for m, hh in ((5, 8), (0.2, 50), (60, 3), (1500, 4), (12, 2.5), (2, 15)):
        q(WE, "e", f"A body of mass {d(m)} kg is raised {hh} m (g = 10 m/s²). The gain in its potential energy is:", m * 10 * hh, [m * hh, m * 10 * hh / 2, m * 10 + hh, m * 10], "Gravitational potential energy = mgh.", f"= {d(m)} x 10 x {hh} = {d(m * 10 * hh)} J.", "It depends only on the height gained and not on the path taken.", fmt=unit("J"))
    for w, t in ((600, 20), (4500, 30), (12000, 60), (900, 45), (150000, 120), (240, 8)):
        q(WE, "e", f"A machine does {d(w)} J of work in {t} s. Its power is:", w / t, [w * t, t / w if t > w else w / t * 2, w / 60 if t != 60 else w / 30, w - t], "Power is the rate of doing work: Power = Work / Time.", f"= {d(w)} / {t} = {d(w / t)} W.", "One watt is one joule per second. One horsepower is about 746 W.", fmt=unit("W"))
    for hh in (5, 20, 45, 80, 1.8):
        v = sqrt(20 * hh)
        q(WE, "h", f"A stone falls freely from a height of {hh} m (g = 10 m/s², no air resistance). By conservation of energy, its speed at the ground is:", v, [20 * hh, 10 * hh, v / 2, v + 5], "Potential energy changes into kinetic energy: mgh = ½mv².", f"So v = √(2gh) = √(2 x 10 x {hh}) = √{d(20 * hh)}.", f"= {d(v)} m/s. The mass cancels, so all stones reach the same speed.", fmt=unit("m/s"))
    for i, o in ((500, 400), (2000, 1500), (800, 200), (1200, 900), (250, 150)):
        q(WE, "m", f"A machine takes in {d(i)} J of energy and gives {d(o)} J of useful work. Its efficiency is:", o / i * 100, [i / o * 100, (i - o) / i * 100, i - o, o / i * 50], "Efficiency = Useful output / Total input x 100.", f"= {d(o)} / {d(i)} x 100 = {d(o / i * 100)}%.", "It is always less than 100%, because some energy is lost as heat, mainly through friction.", fmt=lambda v: d(v, 2) + "%")
    # circular motion
    for m, v, r in ((2, 4, 8), (1000, 20, 50), (0.5, 6, 3), (3, 10, 15), (0.2, 5, 1), (60, 2, 4)):
        q(CI, "m", f"A body of mass {d(m)} kg moves at {v} m/s in a circle of radius {r} m. The centripetal force is:", m * v * v / r, [m * v / r, m * v * v, m * v * v * r, m * v * v / r / 2], "Centripetal force = mv² / r, directed towards the centre.", f"= {d(m)} x {v * v} / {r} = {d(m * v * v / r)} N.", "If the speed is doubled, the force needed becomes four times as large.", fmt=unit("N"))
    for v, r in ((10, 5), (6, 12), (20, 40), (3, 1.5), (15, 25)):
        q(CI, "e", f"A body moves in a circle of radius {r} m with a constant speed of {v} m/s. Its centripetal acceleration is:", v * v / r, [v / r, v * r, 0, v * v * r], "Centripetal acceleration = v² / r.", f"= {v * v} / {r} = {d(v * v / r)} m/s².", "The speed is constant, but the direction changes all the time, so the acceleration is not zero.", fmt=unit("m/s²"))
        q(CI, "e", f"The angular velocity of a body moving at {v} m/s in a circle of radius {r} m is:", v / r, [v * r, v * v / r, r / v, v / r + 1], "v = rω, so ω = v / r.", f"= {v} / {r} = {d(v / r)} rad/s.", "All points of a rotating wheel have the same angular velocity, but the outer points move faster.", fmt=unit("rad/s"))
    for n, t in ((30, 60), (120, 60), (10, 5), (45, 90), (300, 60)):
        q(CI, "m", f"A wheel makes {n} turns in {t} s. Its time period is:", t / n, [n / t, t * n, t / n * 2, n / t + 1], "Time period = Time for one complete turn = Total time / Number of turns.", f"= {t} / {n} = {d(t / n)} s.", f"The frequency is the reverse: {n} / {t} = {d(n / t)} turns per second.", fmt=unit("s"))
    for i, w in ((2, 5), (0.5, 12), (4, 3), (10, 1.5), (0.8, 10)):
        q(CI, "m", f"A body with moment of inertia {i} kg m² rotates at {w} rad/s. Its angular momentum is:", i * w, [i * w * w / 2, i / w, i + w, i * w * 2], "Angular momentum is the rotational form of mv: L = Iω.", f"= {i} x {w} = {d(i * w)} kg m²/s.", f"Its rotational kinetic energy is ½Iω² = {d(i * w * w / 2)} J, which is a different quantity.", fmt=unit("kg m²/s"))


def waves_heat(c):
    q = c.ask
    for f, lam in ((50, 2), (256, 1.25), (10, 0.4), (500, 0.68), (2, 3.5), (1000, 0.34)):
        q(WA, "e", f"A wave has a frequency of {d(f)} Hz and a wavelength of {lam} m. Its speed is:", f * lam, [f / lam, lam / f, f + lam, f * lam * 2], "Speed of a wave = Frequency x Wavelength (v = fλ).", f"= {d(f)} x {lam} = {d(f * lam)} m/s.", "When a wave enters another medium, its speed and wavelength change, but its frequency does not.", fmt=unit("m/s"))
    for t in (0.02, 0.5, 0.004, 0.25, 2, 0.1):
        q(WA, "e", f"The time period of a vibration is {t} s. Its frequency is:", 1 / t, [t, 10 / t, 1 / t / 2, 60 / t], "Frequency = 1 / Time period.", f"= 1 / {t} = {d(1 / t)} Hz.", "Frequency is the number of vibrations in one second, while the time period is the time for one vibration.", fmt=unit("Hz"))
    for a, b in ((4, 2), (9, 3), (16, 4), (25, 5), (0.25, 0.5)):
        q(WA, "m", f"The length of a simple pendulum is made {a} times its old value. Its time period becomes:", b, [a, a * a, 1 / b, b * 3], "T = 2π√(l/g), so the time period is proportional to the square root of the length.", f"√{a} = {b}, so the period becomes {b} times the old one.", "The mass of the bob has no effect on the period, and for small swings neither has the amplitude.", fmt=lambda v: d(v, 4) + " times")
    for t in (2, 3, 4, 5, 1.5):
        q(WA, "m", f"An echo is heard {t} s after a shout in front of a cliff. If sound travels at 340 m/s, how far away is the cliff?", 340 * t / 2, [340 * t, 340 / t if (340 / t) == round(340 / t, 4) else 340, 340 * t / 4, 340 * t * 2], "The sound goes to the cliff and comes back, so it covers twice the distance.", f"Total path = 340 x {t} = {d(340 * t)} m.", f"Distance of the cliff = {d(340 * t)} / 2 = {d(170 * t)} m. Forgetting to divide by 2 is the usual mistake.", fmt=unit("m"))
    for f1, n in ((100, 3), (220, 2), (150, 4), (256, 2), (80, 5)):
        q(WA, "m", f"The fundamental frequency of a stretched string is {f1} Hz. The frequency of its harmonic number {n} is:", f1 * n, [f1 / n if (f1 / n) == round(f1 / n, 4) else f1, f1 + n, f1 * (n + 1), f1 * n * n], "A string fixed at both ends gives all whole-number multiples of its fundamental frequency.", f"Frequency of harmonic {n} = {n} x {f1} = {f1 * n} Hz.", f"In this harmonic the string vibrates in {n} loops.", fmt=unit("Hz"))
    for a, b in ((256, 260), (440, 443), (300, 294), (512, 517), (200, 192)):
        q(WA, "m", f"Two tuning forks of {a} Hz and {b} Hz are sounded together. The number of beats heard per second is:", abs(a - b), [a + b, (a + b) / 2, abs(a - b) * 2, abs(a - b) + 1], "Number of beats per second = Difference of the two frequencies.", f"= |{a} - {b}| = {abs(a - b)}.", "Beats are the regular rise and fall of loudness. Musicians use them to tune instruments: no beats means equal frequencies.")
    for t in (27, 100, -73, 37, 127, -23):
        q(TH, "e", f"A temperature of {t} °C on the Kelvin scale is:", t + 273, [273 - t, t + 100, abs(t), t + 212], "Kelvin temperature = Celsius temperature + 273 (more exactly 273.15).", f"= {t} + 273 = {t + 273} K.", "Zero kelvin is called absolute zero. The size of one degree is the same on both scales.", fmt=unit("K"))
    for t in (20, 100, 35, 40, -10, 60):
        q(TH, "m", f"A temperature of {t} °C on the Fahrenheit scale is:", t * 1.8 + 32, [t * 1.8, t + 32, (t + 32) * 1.8, t * 5 / 9 + 32 if t % 9 == 0 else t * 2 + 32], "°F = (9/5) x °C + 32.", f"= 1.8 x {t} + 32 = {d(t * 1.8)} + 32 = {d(t * 1.8 + 32)} °F.", "Multiply first and add 32 afterwards. Water freezes at 32 °F and boils at 212 °F.", fmt=unit("°F"))
    for th, tc in ((400, 300), (500, 300), (600, 300), (800, 400), (1000, 250), (500, 400)):
        q(TH, "h", f"A Carnot engine works between {th} K and {tc} K. Its efficiency is:", (1 - tc / th) * 100, [tc / th * 100, (th - tc) / tc * 100 if (th - tc) % tc == 0 or (th - tc) / tc * 100 == round((th - tc) / tc * 100, 2) else 90, (th - tc) / 10 + 3, 100], "Efficiency = (1 - T cold / T hot) x 100, with temperatures in kelvin.", f"= (1 - {tc}/{th}) x 100 = {d((1 - tc / th) * 100)}%.", "No real engine working between the same temperatures can do better than this.", fmt=lambda v: d(v, 2) + "%")
    for qq, w in ((500, 200), (800, 300), (150, 50), (1200, 700), (400, 160)):
        q(TH, "m", f"A gas is given {d(qq)} J of heat and does {w} J of work on its surroundings. The change in its internal energy is:", qq - w, [qq + w, w, qq, (qq - w) / 2], "First law of thermodynamics: Q = ΔU + W, so ΔU = Q - W.", f"= {d(qq)} - {w} = {d(qq - w)} J.", "The work uses a part of the heat, and the rest stays in the gas. This is conservation of energy.", fmt=unit("J"))
    for p1, v1, t1, p2, t2 in ((1, 6, 300, 2, 600), (2, 3, 300, 1, 400), (1, 10, 250, 5, 500), (3, 4, 400, 2, 200), (1, 9, 300, 3, 500)):
        v2 = p1 * v1 * t2 / (t1 * p2)
        q(TH, "h", f"A gas at {p1} atm and {t1} K has a volume of {v1} litres. Its volume at {p2} atm and {t2} K is:", v2, [p1 * v1 / p2 if t1 != t2 else v2 + 1, v1 * t2 / t1, p2 * v1 * t2 / (t1 * p1), v2 + 1], "General gas law: P1V1/T1 = P2V2/T2.", f"V2 = ({p1} x {v1} x {t2}) / ({t1} x {p2}).", f"= {d(v2)} litres. The temperature must always be in kelvin in this law.", fmt=unit("litres", r2))


def electricity(c):
    q = c.ask
    for k in (2, 3, 4, 5, 10):
        q(ES, "m", f"The distance between two charges is made {k} times as large. The force between them becomes:", 1 / (k * k), [1 / k, k * k, k, 1 / (2 * k) if k != 2 else 1 / 8], "Coulomb's law: F = kq₁q₂ / r², so the force is inversely proportional to the square of the distance.", f"New force = 1/{k}² = 1/{k * k} of the old force.", "Gravitation follows the same inverse square rule. Taking only 1/r is the usual mistake.", fmt=lambda v: f"1/{round(1 / v)} of the old value" if v < 1 else f"{d(v)} times the old value")
    for q1, q2, r in ((2, 3, 0.3), (4, 5, 0.6), (1, 2, 0.1), (6, 6, 0.9), (5, 8, 2)):
        f = 9e9 * q1 * q2 * 1e-12 / (r * r)
        q(ES, "h", f"The force between charges of {q1} μC and {q2} μC placed {r} m apart in air (k = 9 x 10⁹ N m²/C²) is:", f, [f * r, f * 10, f / 10, f * 2], "Coulomb's law: F = kq₁q₂ / r², with charges in coulombs (1 μC = 10⁻⁶ C).", f"= 9 x 10⁹ x {q1} x 10⁻⁶ x {q2} x 10⁻⁶ / {d(r * r)}.", f"= {d(f)} N. Do not forget to square the distance.", fmt=unit("N"))
    for f, qq in ((0.6, 0.02), (12, 3), (0.05, 0.001), (8, 0.4), (30, 1.5)):
        q(ES, "e", f"A charge of {qq} C feels a force of {f} N at a point. The electric field at that point is:", f / qq, [f * qq, qq / f, f + qq, f / qq / 2], "Electric field = Force on one unit of positive charge = F / q.", f"= {f} / {qq} = {d(f / qq)} N/C.", "It is a vector, and its other unit is volt per metre (V/m).", fmt=unit("N/C"))
    for cc, v in ((5, 12), (10, 100), (2, 50), (0.5, 20), (47, 10), (100, 6)):
        q(ES, "e", f"A capacitor of {cc} μF is joined to a {v} V battery. The charge stored on it is:", cc * v, [v / cc if v % cc == 0 else v * 10, cc + v, cc * v / 2, cc * v * v / 2], "Charge = Capacitance x Potential difference (Q = CV).", f"= {cc} μF x {v} V = {d(cc * v)} μC.", "The capacitance itself does not depend on the charge or voltage; it depends on the plates and the material between them.", fmt=unit("μC"))
    for a, b in ((3, 6), (4, 12), (10, 15), (6, 6), (20, 30)):
        s = a * b / (a + b)
        q(ES, "h", f"Capacitors of {a} μF and {b} μF are joined in series. Their total capacitance is:", s, [a + b, (a + b) / 2, a * b, abs(a - b) or 9], "In series, 1/C = 1/C₁ + 1/C₂, so C = C₁C₂ / (C₁ + C₂).", f"= {a * b} / {a + b} = {d(s)} μF.", f"The answer is smaller than each capacitor. In parallel they would add up to {a + b} μF, which is opposite to the rule for resistors.", fmt=unit("μF"))
    for w, qq in ((60, 5), (24, 2), (900, 7.5), (1.5, 0.3), (220, 1)):
        q(ES, "e", f"{d(w)} J of work is done in moving a charge of {qq} C between two points. The potential difference is:", w / qq, [w * qq if qq != 1 else 440, qq / w, w + qq, w / qq / 2], "Potential difference = Work done / Charge (V = W/q).", f"= {d(w)} / {qq} = {d(w / qq)} V.", "One volt means that one joule of work is done in moving one coulomb of charge.", fmt=unit("V"))
    for v, r in ((12, 4), (220, 44), (9, 18), (6, 1.5), (240, 60), (1.5, 3)):
        q(CU, "e", f"A resistor of {r} Ω is joined across {v} V. The current through it is:", v / r, [v * r, r / v, v + r, v / r * 2], "Ohm's law: V = IR, so I = V / R.", f"= {v} / {r} = {d(v / r)} A.", "The law holds for metals when the temperature stays constant. A larger resistance allows a smaller current.", fmt=unit("A"))
    for a, b, e in ((2, 3, 5), (4, 6, 10), (1, 8, 3), (12, 15, 20), (0.5, 2.5, 7)):
        q(CU, "e", f"Resistors of {a} Ω, {b} Ω and {e} Ω are joined in series. The total resistance is:", a + b + e, [1 / (1 / a + 1 / b + 1 / e), (a + b + e) / 3, a * b * e, max(a, b, e)], "In series the current has only one path, so the resistances add up.", f"R = {a} + {b} + {e} = {d(a + b + e)} Ω.", "The same current passes through each of them, but the voltage is divided. The total is larger than each resistor.", fmt=unit("Ω"))
    for a, b in ((6, 3), (4, 12), (10, 10), (20, 30), (8, 24), (60, 30)):
        s = a * b / (a + b)
        q(CU, "m", f"Resistors of {a} Ω and {b} Ω are joined in parallel. The total resistance is:", s, [a + b, (a + b) / 2, abs(a - b) or 15, a * b], "For two resistors in parallel, R = R₁R₂ / (R₁ + R₂).", f"= {a * b} / {a + b} = {d(s)} Ω.", "The total is always less than the smallest resistor, because the current has more paths. Both have the same voltage.", fmt=unit("Ω"))
    for v, i in ((220, 5), (12, 3), (240, 0.25), (6, 0.5), (110, 10), (1.5, 0.2)):
        q(CU, "e", f"A device works at {v} V and takes a current of {i} A. Its electric power is:", v * i, [v / i, i / v, v + i, v * i * i if i != 1 else 3], "Electric power = Voltage x Current (P = VI).", f"= {v} x {i} = {d(v * i)} W.", "The same power can also be found from I²R or V²/R if the resistance is known.", fmt=unit("W"))
    for w, hh, dd, rate in ((100, 5, 30, 40), (1000, 2, 30, 30), (1500, 4, 10, 50), (60, 10, 30, 25), (2000, 3, 20, 45)):
        u = w * hh * dd / 1000
        q(CU, "h", f"A {d(w)} W appliance is used {hh} hours a day for {dd} days. At Rs. {rate} per unit, the cost is:", u * rate, [u, w * hh * dd * rate / 100, u * rate / 2, w * hh * rate / 100], "One unit is one kilowatt-hour (kWh).", f"Energy = {w / 1000:g} kW x {hh} h x {dd} = {d(u)} units.", f"Cost = {d(u)} x {rate} = Rs. {d(u * rate)}. The power must first be changed from watts to kilowatts.", fmt=lambda v: "Rs. " + d(v))
    for qq, t in ((30, 10), (120, 60), (0.5, 0.1), (900, 300), (4.5, 1.5)):
        q(CU, "e", f"A charge of {d(qq)} C passes a point of a wire in {t} s. The current is:", qq / t, [qq * t if qq * t != qq / t else 9, t / qq, qq + t, qq / t * 2], "Current = Charge / Time (I = Q/t).", f"= {d(qq)} / {t} = {d(qq / t)} A.", "One ampere means that one coulomb passes in one second. In metals the charge is carried by electrons.", fmt=unit("A"))
    for b, i, ln in ((0.5, 4, 2), (0.2, 10, 0.5), (1.5, 3, 0.4), (0.8, 5, 1), (2, 2, 0.25), (0.1, 20, 1.5)):
        q(MG, "m", f"A wire {ln} m long carries {i} A at right angles to a magnetic field of {b} T. The force on it is:", b * i * ln, [i * ln / b, b * i, b * i * ln / 2, 0], "Force on a wire = BIL sin θ, and sin 90° = 1.", f"= {b} x {i} x {ln} = {d(b * i * ln)} N.", "If the wire were parallel to the field, the force would be zero. Electric motors work on this force.", fmt=unit("N"))
    for ns, np_, vp in ((100, 1000, 220), (500, 50, 12), (200, 800, 240), (3000, 200, 10), (60, 600, 120)):
        q(MG, "m", f"A transformer has {d(np_)} turns in the primary and {d(ns)} turns in the secondary coil. If the primary voltage is {vp} V, the secondary voltage is:", vp * ns / np_, [vp * np_ / ns, vp, vp * ns / np_ * 2, abs(ns - np_)], "For an ideal transformer, Vs / Vp = Ns / Np.", f"Vs = {vp} x {d(ns)} / {d(np_)} = {d(vp * ns / np_)} V.", f"It is a step-{'up' if ns > np_ else 'down'} transformer, because the secondary has {'more' if ns > np_ else 'fewer'} turns. It works only with alternating current.", fmt=unit("V"))
    for n, dphi, t in ((100, 0.02, 0.1), (50, 0.4, 2), (200, 0.005, 0.01), (10, 3, 0.5), (500, 0.01, 0.2)):
        q(MG, "h", f"The magnetic flux through a coil of {n} turns changes by {dphi} Wb in {t} s. The size of the induced EMF is:", n * dphi / t, [dphi / t, n * dphi, n * dphi * t, n * t / dphi], "Faraday's law: EMF = Number of turns x Change of flux / Time.", f"= {n} x {dphi} / {t} = {d(n * dphi / t)} V.", "Lenz's law gives its direction: it always opposes the change that causes it.", fmt=unit("V"))
    for ch, v, b in ((2, 5, 0.3), (0.5, 40, 0.1), (3, 10, 0.2), (0.01, 500, 2), (1.5, 8, 0.5)):
        q(MG, "m", f"A charge of {ch} C moves at {v} m/s at right angles to a field of {b} T. The magnetic force on it is:", ch * v * b, [ch * v / b, v * b, ch * v * b * 2, ch * b], "Force on a moving charge = qvB sin θ, and sin 90° = 1.", f"= {ch} x {v} x {b} = {d(ch * v * b)} N.", "This force is always at right angles to the motion, so it changes the direction but not the speed.", fmt=unit("N"))


def light_modern(c):
    q, p = c.ask, c.pick
    for u, f in ((30, 10), (60, 20), (40, 8), (15, 12), (45, 30), (24, 8)):
        v = u * f / (u - f)
        q(OP, "h", f"An object is {u} cm from a convex lens of focal length {f} cm. The distance of the image from the lens is:", v, [u * f / (u + f), u - f if u - f != v else u + f, u + f if u + f != v else v * 2, v / 2], "Lens formula for a real image: 1/f = 1/u + 1/v.", f"1/v = 1/{f} - 1/{u}, so v = {u} x {f} / ({u} - {f}) = {u * f} / {u - f}.", f"= {d(v)} cm. The object is beyond the focus, so the image is real and upside down.", fmt=unit("cm", r2))
        q(OP, "m", f"An object {u} cm from a lens forms a real image {d(v)} cm from it. The size of the magnification is:", v / u, [u / v, v - u if v > u else u - v, v + u, v / u * 3], "Magnification = Image distance / Object distance.", f"= {d(v)} / {u} = {r2(v / u)}.", f"The image is {'smaller than' if v < u else 'larger than' if v > u else 'equal to'} the object. For a real image it is also upside down.", fmt=lambda x: r2(x) + " times")
    for f in (50, 25, 20, 40, 200, 10):
        q(OP, "e", f"The power of a convex lens of focal length {f} cm is:", 100 / f, [f / 100, f, 100 / f * 2, 10 / f], "Power in dioptres = 1 / Focal length in metres.", f"f = {f} cm = {f / 100:g} m, so Power = 1 / {f / 100:g} = {d(100 / f)} D.", "A lens of short focal length bends light more, so its power is greater. For a concave lens the sign is negative.", fmt=unit("D"))
    for n in (1.5, 1.25, 2, 1.2, 2.5, 1.6):
        q(OP, "m", f"The refractive index of a material is {n}. The speed of light in it is (c = 3 x 10⁸ m/s):", 3 / n, [3 * n, 3, 3 / n / 2, n], "Refractive index = Speed of light in vacuum / Speed of light in the material.", f"v = 3 x 10⁸ / {n} = {d(3 / n)} x 10⁸ m/s.", "Light is always slower in a material than in vacuum, so the refractive index is more than 1.", fmt=lambda x: d(x) + " x 10⁸ m/s")
    for a in (30, 45, 25, 60, 10):
        q(OP, "e", f"A ray of light makes an angle of {a}° with the surface of a plane mirror. The angle of reflection is:", 90 - a, [a, 2 * a, 180 - a, 180 - 2 * a], "The angles of incidence and reflection are measured from the normal, not from the surface.", f"Angle of incidence = 90° - {a}° = {90 - a}°.", f"The angle of reflection is equal to it, so it is {90 - a}°.", fmt=lambda x: d(x) + "°")
    for a in (60, 90, 45, 72, 120, 40):
        q(OP, "h", f"Two plane mirrors are placed at an angle of {a}°. For an object midway between them, how many images are formed?", 360 // a - 1, [360 // a, 360 // a + 1, 180 // a, 360 // a - 2], "Number of images = 360 / θ - 1, for an object placed midway.", f"= 360 / {a} - 1 = {360 // a} - 1 = {360 // a - 1}.", "A smaller angle gives more images, and parallel mirrors give a very large number.")
    for r in (20, 30, 50, 16, 80):
        q(OP, "e", f"The radius of curvature of a concave mirror is {r} cm. Its focal length is:", r / 2, [r, 2 * r, r / 4, r / 2 + 5], "For a spherical mirror, focal length is half of the radius of curvature: f = R/2.", f"= {r} / 2 = {d(r / 2)} cm.", "Rays parallel to the axis meet at this point after reflection from a concave mirror.", fmt=unit("cm"))
    for n0, h_, t in ((80, 5, 15), (1000, 2, 8), (64, 10, 30), (400, 6, 12), (160, 3, 15), (200, 4, 12)):
        k = t // h_
        q(MO, "m", f"A radioactive sample of {d(n0)} g has a half-life of {h_} days. How much of it is left after {t} days?", n0 / 2**k, [n0 / k if k != 2**k and n0 % k == 0 else n0 / 2 ** (k - 1), n0 / 2 ** (k + 1), n0 - n0 / 2**k, n0 / 2], f"Number of half-lives = {t} / {h_} = {k}.", f"After each half-life the amount is halved: {d(n0)} / 2{str(k).translate(UP)} = {d(n0)} / {2**k}.", f"= {d(n0 / 2**k)} g. The amount falls by half each time and not by the same number of grams.", fmt=unit("g"))
    for z, a, name in ((92, 238, "uranium"), (88, 226, "radium"), (90, 232, "thorium"), (84, 210, "polonium"), (86, 222, "radon")):
        p(MO, "hard", f"When a nucleus of {name} (Z = {z}, A = {a}) gives out an alpha particle, the new nucleus has:", f"Z = {z - 2}, A = {a - 4}", [f"Z = {z + 1}, A = {a}", f"Z = {z - 4}, A = {a - 2}", f"Z = {z - 2}, A = {a}"], "An alpha particle is a helium nucleus with 2 protons and 2 neutrons.", f"So Z becomes {z} - 2 = {z - 2}, and A becomes {a} - 4 = {a - 4}.", "In beta decay, in contrast, Z increases by 1 and A does not change.")
    for z, a, name in ((6, 14, "carbon"), (15, 32, "phosphorus"), (27, 60, "cobalt"), (53, 131, "iodine"), (38, 90, "strontium")):
        p(MO, "hard", f"When a nucleus of {name} (Z = {z}, A = {a}) gives out a beta particle (an electron), the new nucleus has:", f"Z = {z + 1}, A = {a}", [f"Z = {z - 2}, A = {a - 4}", f"Z = {z - 1}, A = {a}", f"Z = {z}, A = {a - 1}"], "In beta decay a neutron changes into a proton and an electron, and the electron leaves the nucleus.", f"So Z becomes {z} + 1 = {z + 1}.", f"The total of protons and neutrons is the same, so A stays {a}.")
    for e, w in ((5, 2), (4.5, 2.3), (3.1, 1.9), (6.2, 4.2), (7, 4.7)):
        q(MO, "m", f"Photons of {e} eV fall on a metal with a work function of {w} eV. The greatest kinetic energy of the electrons given out is:", e - w, [e + w, w, e, e / w if round(e / w, 4) == e / w else (e - w) / 2], "Einstein's photoelectric equation: Greatest kinetic energy = Photon energy - Work function.", f"= {e} - {w} = {d(e - w)} eV.", "If the photon energy were less than the work function, no electrons would come out, however bright the light.", fmt=unit("eV"))
    for n in (2, 3, 4, 5):
        q(MO, "h", f"The energy of the electron in the ground state of hydrogen is -13.6 eV. Its energy in the orbit n = {n} is:", -13.6 / (n * n), [-13.6 / n, -13.6 * n, -13.6 * n * n, 13.6 / (n * n)], "For hydrogen, E = -13.6 / n² eV.", f"= -13.6 / {n * n} = {r2(-13.6 / (n * n))} eV.", "The minus sign shows that the electron is bound to the nucleus. Higher orbits have energy closer to zero.", fmt=unit("eV", r2), neg=True)


def questions():
    c = Calc()
    for part in (mechanics, waves_heat, electricity, light_modern):
        part(c)
    return c.out
