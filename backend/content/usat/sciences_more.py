from content.usat.builder import Lesson, Topic

LESSONS = [
    # ------------------------------------------------------------ Computer Science
    Lesson(
        "computer-science",
        "Inside the computer",
        "CPU, ALU, registers, memory, booting and system software.",
        [
            Topic(
                "CPU, memory and storage",
                concept="The CPU processes, memory holds what is being used now, storage keeps everything for later.",
                definition="**CPU** (Central Processing Unit): the 'brain' of the computer. **ALU** (Arithmetic Logic Unit): does calculations and comparisons inside the CPU.",
                explain=[
                    [
                        "**Registers**: tiny, fastest storage inside the CPU, holding data being processed right now",
                        "**Cache**: very fast memory between the CPU and RAM",
                        "**RAM**: main memory, volatile (loses data when power is off); holds the programs in use",
                        "**ROM**: non-volatile; holds the startup program (BIOS)",
                        "Speed: registers > cache > RAM > hard disk",
                        "1 KB = 1024 bytes",
                    ],
                ],
                example=(
                    "Which unit performs arithmetic and logical operations inside the CPU?",
                    "The ALU (Arithmetic Logic Unit).",
                ),
                tip=(
                    "Closer to the CPU means faster and smaller: registers, then cache, then RAM.",
                    "سی پی یو کے جتنا قریب، میموری اتنی تیز۔",
                ),
                remember="RAM forgets (volatile), ROM remembers.",
                analogy="Registers are what is in your hands, cache is your desk, RAM is the bookshelf, the hard disk is the library.",
            ),
            Topic(
                "Booting and software",
                concept="Booting loads the operating system into memory when the computer is switched on.",
                definition="**Bootstrap loader**: a small program in ROM that starts the computer and loads the OS.",
                explain=[
                    [
                        "**System software** runs the computer: operating system, device drivers, utilities",
                        "**Application software** does user tasks: word processor, browser",
                        "The OS manages memory and processes, files and devices",
                        "A **compiler** translates a whole high-level program into machine code before running; an **interpreter** translates line by line",
                        "Input devices: keyboard, mouse, scanner. Output: monitor, printer",
                    ],
                ],
                example=(
                    "Which is an example of system software? (a) MS Word (b) Windows (c) Chrome (d) Excel",
                    "Windows is an operating system, which is system software. Answer: (b).",
                ),
                tip=(
                    "If the software runs the computer itself, it is system software.",
                    "جو سافٹ ویئر کمپیوٹر کو چلائے، وہ سسٹم سافٹ ویئر ہے۔",
                ),
                remember="Compiler = Complete translation first. Interpreter = In-line, one line at a time.",
                analogy="A compiler translates a whole book before you read it; an interpreter is a live translator, sentence by sentence.",
            ),
        ],
    ),
    Lesson(
        "computer-science",
        "Networks and topologies",
        "How devices are connected, and what routers, switches and hubs do.",
        [
            Topic(
                "Network topologies",
                concept="A topology is the shape in which devices on a network are connected.",
                explain=[
                    [
                        "**Bus**: one central cable connects all devices",
                        "**Star**: every device connects to a central hub or switch",
                        "**Ring**: devices form a closed loop",
                        "**Mesh**: every node connects directly to every other node",
                        "**Tree**: star networks joined in a hierarchy",
                    ],
                ],
                formula="Links in a full mesh of n nodes = n(n − 1) ÷ 2",
                example=(
                    "In which topology are all nodes connected to a central hub?",
                    "Star topology.",
                ),
                tip=(
                    "The name is the shape: a star has a centre, a ring has a loop, a bus has one main road.",
                    "ٹوپولوجی کا نام ہی اس کی شکل بتاتا ہے۔",
                ),
                remember="Mesh = Most links, most reliable, most expensive.",
                analogy="A bus topology is a single road with houses on it; a star is roads from every house to one roundabout.",
            ),
            Topic(
                "Network devices",
                concept="Different devices connect machines at different levels.",
                explain=[
                    [
                        "**Router**: connects different networks and chooses the best path for data packets",
                        "**Switch**: connects devices in one network and sends data only to the right device",
                        "**Hub**: sends data to every device (simple, less efficient)",
                        "**Modem**: converts digital signals to analogue and back",
                        "WWW stands for World Wide Web",
                    ],
                ],
                example=(
                    "Which device forwards data packets between different networks?",
                    "A router.",
                ),
                tip="Router = Route between networks. Switch = inside one network.",
                remember=(
                    "A hub shouts to everyone; a switch whispers to one.",
                    "ہب سب کو بھیجتا ہے، سوئچ صرف ایک کو۔",
                ),
                analogy="A router is the post office that decides the route for each letter between cities.",
            ),
        ],
    ),
    # ------------------------------------------------------------ Statistics
    Lesson(
        "statistics",
        "Dispersion and coefficient of variation",
        "Variance, standard deviation and the CV that USAT asks again and again.",
        [
            Topic(
                "Variance and standard deviation",
                concept="Dispersion measures how spread out data is around the mean.",
                definition="**Standard deviation (σ)**: the square root of the variance. Variance = σ².",
                explain=[
                    "If the variance is 36, the standard deviation is 6. If every value is the same, σ = 0.",
                    "SD has the same unit as the data, which is why it is used more than variance.",
                ],
                formula="σ = √variance",
                example=(
                    "The variance of a data set is 100. What is its standard deviation?",
                    "σ = √100 = 10.",
                ),
                tip=(
                    "When a question gives variance, take the square root before anything else.",
                    "ویری اینس دیا ہو تو پہلے جذر نکالیں۔",
                ),
                remember="Variance = SD². SD = √variance. Go one way by squaring, the other by square root.",
                analogy="Standard deviation is the typical distance of students from the class average.",
            ),
            Topic(
                "Coefficient of variation",
                concept="CV compares spread with the mean as a percentage, so different data sets can be compared.",
                definition="**Coefficient of variation (CV)**: (σ ÷ mean) × 100.",
                formula="CV = σ ÷ x̄ × 100",
                example=(
                    "The variance is 36 and the mean is 60. Find the CV.",
                    "σ = √36 = 6. CV = 6 ÷ 60 × 100 = 10%.",
                ),
                tip=(
                    "Check whether you were given SD or variance. That is where most marks are lost.",
                    "دیا گیا عدد ایس ڈی ہے یا ویری اینس، یہ ضرور دیکھیں۔",
                ),
                remember="Lower CV = more consistent data.",
                analogy="CV is like comparing mistakes per 100 words instead of total mistakes: fair for short and long essays.",
                mistake="Dividing the variance by the mean. Always use the standard deviation.",
            ),
        ],
    ),
    Lesson(
        "statistics",
        "Index numbers and summation formulas",
        "Laspeyres, Paasche and Fisher indices, and the standard sums.",
        [
            Topic(
                "Index numbers",
                concept="An index number shows how prices changed compared with a base year, with the base set to 100.",
                definition="**Index number**: (current value ÷ base value) × 100.",
                explain=[
                    [
                        "**Simple aggregative index**: Σp₁ ÷ Σp₀ × 100",
                        "**Laspeyres**: weights are base-year quantities (q₀)",
                        "**Paasche**: weights are current-year quantities (q₁)",
                        "**Fisher's ideal index**: the geometric mean of Laspeyres and Paasche",
                    ],
                ],
                formula="Laspeyres = Σp₁q₀ ÷ Σp₀q₀ × 100      Paasche = Σp₁q₁ ÷ Σp₀q₁ × 100      Fisher = √(L × P)",
                example=(
                    "Which index uses current-period quantities as weights?",
                    "The Paasche index.",
                ),
                tip=(
                    "Laspeyres looks back (base year), Paasche looks at the Present.",
                    "لاسپیئر بنیادی سال، پاشے موجودہ سال کی مقدار لیتا ہے۔",
                ),
                remember="L = Last (base) quantities, P = Present quantities, Fisher = the fair middle.",
                analogy="An index number is like a height chart where your height at age 10 is marked as 100.",
            ),
            Topic(
                "Summation formulas",
                concept="A few standard sums answer most Σ questions directly.",
                explain=[
                    [
                        "Σk = n(n + 1)/2",
                        "Σk² = n(n + 1)(2n + 1)/6",
                        "Σk³ = [n(n + 1)/2]²",
                        "Σ(2k − 1) = n² (sum of the first n odd numbers)",
                        "Σ2k = n(n + 1); Σ(k + 1) = n(n + 1)/2 + n",
                        "Σk(k + 1) = n(n + 1)(n + 2)/3",
                    ],
                ],
                formula="Σk = n(n + 1)/2      Σk² = n(n + 1)(2n + 1)/6      Σk³ = (Σk)²",
                example=(
                    "Find Σ(2k − 1) from k = 1 to n.",
                    "1 + 3 + 5 + … gives n². For n = 4: 1 + 3 + 5 + 7 = 16.",
                ),
                tip=(
                    "Test any formula with n = 2; it takes seconds and catches wrong options.",
                    "فارمولا n = 2 رکھ کر جلدی چیک کریں۔",
                ),
                remember="The sum of cubes is the square of the sum.",
                analogy="Adding odd numbers builds squares, like adding L-shaped rows of tiles.",
            ),
        ],
    ),
]
