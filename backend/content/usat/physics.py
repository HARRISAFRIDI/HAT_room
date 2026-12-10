from content.usat.builder import Lesson, Topic

S = "physics"

LESSONS = [
    Lesson(
        S,
        "Motion and Newton's laws",
        "Vectors, equations of motion, free fall and the three laws of motion.",
        [
            Topic(
                "Scalars, vectors and units",
                concept="A scalar has only size; a vector has size and direction.",
                definition="**Vector**: a quantity with magnitude and direction, such as velocity, force, displacement and momentum.",
                explain=[
                    [
                        "Scalars: mass, speed, distance, time, work, energy, power",
                        "Vectors: displacement, velocity, acceleration, force, momentum, torque",
                        "Two perpendicular forces 3 N and 4 N give a resultant of √(9 + 16) = 5 N",
                        "The dot product of two perpendicular vectors is 0 (cos 90° = 0)",
                    ],
                    "Dimensions of force: [MLT⁻²]. 1 N = 1 kg m s⁻². Nano = 10⁻⁹.",
                ],
                formula="Resultant of perpendicular vectors R = √(A² + B²)      A · B = AB cos θ",
                example=(
                    "How many significant figures are in 0.00450?",
                    "Leading zeros do not count; the trailing zero after 5 does. The figures are 4, 5, 0. Answer: 3.",
                ),
                tip=(
                    "If a quantity needs 'which way', it is a vector. Energy and work never need a direction.",
                    "جس مقدار کے ساتھ سمت بتانی پڑے، وہ ویکٹر ہے۔",
                ),
                remember="3-4-5: perpendicular 3 and 4 always give 5.",
                analogy="Speed is how fast the car goes; velocity is how fast AND which road it is on.",
            ),
            Topic(
                "Equations of motion and free fall",
                concept="For constant acceleration, three equations link u, v, a, t and S.",
                definition="**Acceleration**: rate of change of velocity, a = (v − u) ÷ t, unit m s⁻².",
                explain=[
                    "The area under a velocity–time graph is the distance (displacement); its slope is the acceleration.",
                    "In free fall from rest, u = 0 and a = g ≈ 10 m s⁻². At the top of an upward throw the velocity is zero, but the acceleration is still g.",
                ],
                formula="v = u + at      S = ut + ½at²      v² − u² = 2aS",
                example=(
                    "A stone is dropped from rest and falls freely for 3 s. How far does it fall? (g = 10 m s⁻²)",
                    "S = ut + ½gt² = 0 + ½ × 10 × 9 = 45 m.",
                ),
                tip=(
                    "'Dropped' or 'starts from rest' means u = 0. Write it down first.",
                    "ساکن حالت سے گرنے کا مطلب ہے ابتدائی رفتار صفر۔",
                ),
                remember="Velocity-time graph: slope = acceleration, area = distance.",
                analogy="Acceleration is how quickly you press the car's pedal; velocity is where the speedometer needle points.",
                mistake="Saying acceleration is zero at the highest point. Only velocity is zero there.",
            ),
            Topic(
                "Newton's laws and momentum",
                concept="Forces change motion: no net force, no change in velocity.",
                definition="**Inertia**: the tendency of a body to stay at rest or keep moving. It depends only on mass.",
                explain=[
                    [
                        "**First law (law of inertia)**: a body stays at rest or in uniform motion unless a net force acts. Zero acceleration means constant velocity.",
                        "**Second law**: F = ma. A 5 kg body accelerating at 2 m s⁻² needs 10 N.",
                        "**Third law**: action and reaction are equal and opposite and act on different bodies. A swimmer pushes water back; water pushes the swimmer forward.",
                    ],
                    "Momentum p = mv (unit kg m s⁻¹). Total momentum stays constant when no external force acts. In an elastic collision both momentum and kinetic energy are conserved.",
                ],
                formula="F = ma      p = mv      Centripetal force = mv² ÷ r",
                example=(
                    "What is the momentum of a 2 kg body moving at 3 m/s?",
                    "p = mv = 2 × 3 = 6 kg m s⁻¹.",
                ),
                tip=(
                    "Action and reaction never cancel, because they act on two different bodies.",
                    "عمل اور ردِ عمل دو مختلف اجسام پر لگتے ہیں۔",
                ),
                remember="1st = Inertia, 2nd = F = ma, 3rd = Pair of forces. 'I Feel Pairs.'",
                analogy="A gun recoils when fired: the bullet goes forward, the gun kicks back. That is Newton's third law.",
            ),
        ],
    ),
    Lesson(
        S,
        "Work, energy, power and circular motion",
        "When work is done, kinetic and potential energy, power, efficiency and gravitation.",
        [
            Topic(
                "Work, energy and power",
                concept="Work is done only when a force moves something in the direction of the force.",
                definition="**Work** W = Fd cos θ, unit joule (J). **Power** = work ÷ time, unit watt (W).",
                explain=[
                    "At θ = 90° (force perpendicular to motion) the work is zero.",
                    "Kinetic energy depends on v², so doubling the speed makes KE four times.",
                    "Real machines are less than 100% efficient because some energy is lost to friction as heat.",
                ],
                formula="W = Fd cos θ      KE = ½mv²      PE = mgh      P = W ÷ t",
                example=(
                    "A machine does 600 J of work in 20 s. What is its power?",
                    "P = W ÷ t = 600 ÷ 20 = 30 W.",
                ),
                tip=(
                    "When speed doubles, KE becomes 4 times; when speed triples, 9 times.",
                    "رفتار دگنی تو حرکی توانائی چار گنا۔",
                ),
                remember="PE of 2 kg at 10 m = 2 × 10 × 10 = 200 J. 'mgh' = 'my great height'.",
                analogy="Power is how fast you climb the stairs; work is the same whether you run or walk up.",
            ),
            Topic(
                "Rotation, gravitation and satellites",
                concept="Circular motion needs a force towards the centre; for satellites that force is gravity.",
                explain=[
                    [
                        "In rotation, moment of inertia plays the role of mass; torque = force × perpendicular distance (unit N m).",
                        "Angular velocity is measured in rad s⁻¹.",
                        "Escape velocity from Earth ≈ 11.2 km/s; orbital velocity close to Earth ≈ 7.9 km/s.",
                        "Astronauts feel weightless because they and their spacecraft are falling freely together.",
                    ],
                    "Bernoulli's equation is based on conservation of energy; the first law of thermodynamics is also conservation of energy.",
                ],
                formula="τ = F × r      Pressure = F ÷ A (1 Pa = 1 N m⁻²)",
                example=(
                    "A force of 100 N acts on an area of 2 m². What is the pressure?",
                    "P = F ÷ A = 100 ÷ 2 = 50 Pa.",
                ),
                tip="Escape 11.2, orbit 7.9 km/s: escape is always the bigger number.",
                remember=(
                    "Weightless does not mean no gravity; it means falling freely.",
                    "بے وزنی کا مطلب کششِ ثقل کا نہ ہونا نہیں۔",
                ),
                analogy="A satellite is a ball thrown so fast that it keeps falling around the Earth instead of onto it.",
            ),
        ],
    ),
    Lesson(
        S,
        "Electricity and magnetism",
        "Ohm's law, resistors and capacitors, magnetic force, induction and AC.",
        [
            Topic(
                "Ohm's law and resistors",
                concept="Current through a conductor is proportional to the voltage across it, if temperature stays constant.",
                definition="**Resistance**: opposition to current, R = V ÷ I, unit ohm (Ω).",
                explain=[
                    "Series: resistors add. Parallel: reciprocals add, so the total is smaller than the smallest resistor.",
                    "Stretching a wire to twice its length (same volume) halves its area, so resistance becomes 4R.",
                    "A fuse wire has a low melting point, so it melts and breaks the circuit when the current is too large.",
                ],
                formula="V = IR      Series: R = R₁ + R₂ + …      Parallel: 1/R = 1/R₁ + 1/R₂",
                example=(
                    "Two resistors of 6 Ω and 3 Ω are connected in parallel. Find the equivalent resistance.",
                    "For two resistors, R = product ÷ sum = 18 ÷ 9 = 2 Ω.",
                ),
                tip=(
                    "Two resistors in parallel: product over sum. Two equal ones: half of one.",
                    "متوازی میں کل مزاحمت سب سے چھوٹی مزاحمت سے بھی کم ہوتی ہے۔",
                ),
                remember="VIR: 'Virat' — V = I × R.",
                analogy="Voltage is water pressure, current is the flow, resistance is how narrow the pipe is.",
            ),
            Topic(
                "Capacitors, charges and units",
                concept="Capacitors combine in the opposite way to resistors.",
                definition="**Capacitance**: charge stored per volt, C = Q ÷ V, unit farad (F).",
                explain=[
                    [
                        "Capacitors in parallel add; in series, reciprocals add. Two 4 μF in series = 2 μF.",
                        "Coulomb's law: F ∝ 1/r², so doubling the distance makes the force one quarter.",
                        "Units: charge coulomb (C), current ampere (A), potential volt (V), magnetic flux weber (Wb), power watt (W).",
                    ],
                ],
                formula="F = kq₁q₂ ÷ r²      C(parallel) = C₁ + C₂      1/C(series) = 1/C₁ + 1/C₂",
                example=(
                    "If the distance between two point charges is doubled, what happens to the force?",
                    "F ∝ 1/r². r → 2r gives F → F/4. The force becomes one quarter.",
                ),
                tip="Capacitors are the 'opposite twins' of resistors: series ↔ parallel rules swap.",
                remember="Inverse square: double the distance → ¼ force; triple → 1/9.",
                analogy="A capacitor is a small water tank that fills up with charge and can empty it quickly.",
            ),
            Topic(
                "Magnetism, induction and AC",
                concept="A changing magnetic field produces a current; this is electromagnetic induction.",
                definition="**Lenz's law**: the induced current opposes the change that caused it, a result of conservation of energy.",
                explain=[
                    [
                        "A charge moving parallel to a magnetic field feels no magnetic force (F = qvB sin θ, sin 0° = 0).",
                        "A transformer works on mutual induction and only works with AC.",
                        "A rectifier converts AC into DC.",
                        "In Pakistan AC frequency is 50 Hz, so the time period is 1/50 = 0.02 s.",
                        "RMS value = peak ÷ √2 ≈ 0.707 × peak. A 325 V peak gives about 230 V RMS.",
                    ],
                ],
                formula="F = qvB sin θ      T = 1 ÷ f      V(rms) = V₀ ÷ √2",
                example=(
                    "The peak value of an AC voltage is 325 V. What is its RMS value?",
                    "V(rms) = 325 × 0.707 ≈ 230 V.",
                ),
                tip=(
                    "RMS is always about 70% of the peak.",
                    "آر ایم ایس قدر چوٹی کی قدر کا تقریباً ستر فیصد ہوتی ہے۔",
                ),
                remember="Lenz = 'Lazy': the induced current resists any change.",
                analogy="A transformer is a gearbox for voltage: it steps voltage up or down, but needs AC to turn.",
            ),
        ],
    ),
    Lesson(
        S,
        "Waves, sound and light",
        "Wave basics, sound, reflection, refraction, interference and diffraction.",
        [
            Topic(
                "Waves and sound",
                concept="A wave carries energy from one place to another without carrying matter.",
                definition="**Frequency**: waves per second, unit hertz (Hz). **Time period** T = 1/f.",
                explain=[
                    [
                        "Sound waves in air are longitudinal; light waves are transverse.",
                        "Sound travels fastest in solids, slower in liquids, slowest in gases; it cannot travel in a vacuum.",
                        "Human hearing: about 20 Hz to 20,000 Hz. Ultrasound is above 20 kHz.",
                        "Loudness (intensity level) is measured in decibels (dB).",
                        "Distance between two consecutive nodes in a stationary wave = λ/2.",
                        "Doppler effect: change in observed frequency due to relative motion.",
                    ],
                ],
                formula="v = fλ      T = 1/f",
                example=(
                    "What is the time period of a wave of frequency 50 Hz?",
                    "T = 1/f = 1/50 = 0.02 s.",
                ),
                tip=(
                    "Sound: Solid > Liquid > Gas. Light: the opposite (fastest in vacuum).",
                    "آواز ٹھوس میں سب سے تیز چلتی ہے، خلا میں بالکل نہیں۔",
                ),
                remember="Node to node = half a wavelength.",
                analogy="A stadium wave moves around the ground, but each person just stands up and sits down.",
            ),
            Topic(
                "Light: refraction, interference, diffraction",
                concept="Light bends, spreads and overlaps; each effect has its own name.",
                explain=[
                    [
                        "**Refraction**: bending when light enters a new medium (a pencil looks bent in water; a rainbow).",
                        "**Total internal reflection**: the principle of optical fibres.",
                        "**Interference**: overlapping waves make bright and dark bands (Young's double slit, colours in an oil film).",
                        "**Diffraction**: bending around obstacles or through narrow openings (sound heard round a corner).",
                    ],
                    "Speed of light in glass = c ÷ n = 3 × 10⁸ ÷ 1.5 = 2 × 10⁸ m/s. Lens power is measured in dioptres; myopia is corrected with a concave lens, hypermetropia with a convex lens.",
                ],
                formula="n = c ÷ v      c = 3 × 10⁸ m s⁻¹",
                example=(
                    "Sound bends around a building and is heard behind it. Which effect is this?",
                    "Waves bending around an obstacle is diffraction.",
                ),
                tip=(
                    "Bent pencil = refraction, bands of colour = interference, around corners = diffraction.",
                    "پانی میں ٹیڑھی پنسل انعطاف کی وجہ سے نظر آتی ہے۔",
                ),
                remember="Myopia (short sight) → Minus lens (concave).",
                analogy="Refraction is like a car driving from the road onto sand at an angle: one wheel slows first, so it turns.",
            ),
            Topic(
                "Modern physics",
                concept="Light and matter behave as particles (photons) as well as waves.",
                explain=[
                    [
                        "Photon energy E = hf = hc/λ, so energy is inversely proportional to wavelength.",
                        "In the photoelectric effect, maximum KE of electrons depends on the frequency of light, not its intensity.",
                        "X-rays are produced when fast electrons hit a metal target.",
                        "An alpha particle is a helium nucleus; gamma rays are the most penetrating radiation.",
                        "Cobalt-60 is used in radiotherapy to treat cancer.",
                        "A pentavalent impurity (phosphorus) makes an n-type semiconductor.",
                    ],
                ],
                formula="E = hf      Fraction left after n half-lives = (½)ⁿ",
                example=(
                    "A substance has a half-life of 10 days. What fraction remains after 30 days?",
                    "30 days = 3 half-lives. (½)³ = 1/8.",
                ),
                tip=(
                    "Count half-lives first: time ÷ half-life.",
                    "پہلے یہ دیکھیں کہ کتنی نصف عمریں گزریں۔",
                ),
                remember="Penetration: alpha (paper stops it) < beta (aluminium) < gamma (needs lead).",
                analogy="Half-life is like a cake halved every day: whole, half, quarter, eighth.",
            ),
        ],
    ),
]
