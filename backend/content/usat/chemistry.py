from content.usat.builder import Lesson, Topic

S = "chemistry"

LESSONS = [
    Lesson(
        S,
        "Atomic structure and the periodic table",
        "Protons, electrons and shells, quantum numbers, isotopes and periodic trends.",
        [
            Topic(
                "Atoms, shells and configuration",
                concept="Electrons fill shells and orbitals in a fixed order, and that order decides how an element reacts.",
                definition="**Atomic number (Z)**: the number of protons in an atom. Carbon is 6, sodium 11, chlorine 17.",
                explain=[
                    [
                        "Maximum electrons in a shell = 2n². The third shell (n = 3) holds 18.",
                        "Order of filling: 1s 2s 2p 3s 3p 4s 3d …",
                        "Sodium (11): 1s² 2s² 2p⁶ 3s¹. Chlorine (17) has 7 electrons in its outer shell.",
                        "Nitrogen (1s² 2s² 2p³) has 3 unpaired electrons (Hund's rule: fill singly first).",
                        "The azimuthal quantum number (l) gives the shape of an orbital.",
                    ],
                ],
                formula="Maximum electrons in shell n = 2n²",
                example=(
                    "How many electrons are in the outermost shell of chlorine (Z = 17)?",
                    "2, 8, 7. The outermost shell has 7 electrons.",
                ),
                tip=(
                    "Write the 2, 8, 8 pattern for the first 20 elements; it answers most valence questions.",
                    "پہلے بیس عناصر کی ترتیب 2، 8، 8 سے لکھیں۔",
                ),
                remember="Quantum numbers: n = size, l = shape, m = orientation, s = spin.",
                analogy="Shells are floors of a building; electrons fill the lowest floor first.",
            ),
            Topic(
                "Isotopes and periodic trends",
                concept="Isotopes are the same element with different masses; trends describe how properties change across the table.",
                definition="**Isotopes**: atoms with the same number of protons but different numbers of neutrons.",
                explain=[
                    [
                        "Hydrogen isotopes: protium (0 neutrons), deuterium (1), tritium (2).",
                        "Fluorine has the highest electronegativity.",
                        "Reactivity of alkali metals increases down Group 1: caesium is more reactive than sodium.",
                        "Group 2 elements are the alkaline earth metals; Group 18 are the noble gases (He, Ne, Ar …).",
                        "K stands for potassium (from Latin kalium).",
                    ],
                ],
                example=(
                    "The isotope of hydrogen that contains one neutron is called?",
                    "Deuterium (¹H has no neutron, ²H deuterium has one, ³H tritium has two).",
                ),
                tip=(
                    "Isotopes: same protons, same chemistry; only the neutrons differ.",
                    "آئسوٹوپس میں پروٹون برابر، نیوٹران مختلف ہوتے ہیں۔",
                ),
                remember="Electronegativity rises to the top right: F is the champion.",
                analogy="Isotopes are siblings with the same name and face but different weights.",
            ),
        ],
    ),
    Lesson(
        S,
        "Chemical bonding and shapes",
        "Ionic, covalent and coordinate bonds, hybridisation, shapes and intermolecular forces.",
        [
            Topic(
                "Types of bonds",
                concept="Atoms bond to reach a stable outer shell, by giving, taking or sharing electrons.",
                definition="**Ionic bond**: transfer of electrons (NaCl). **Covalent bond**: sharing (H₂). **Coordinate bond**: both shared electrons come from one atom (NH₄⁺).",
                explain=[
                    [
                        "A single bond is one σ bond; a double bond is σ + π; a triple bond is σ + 2π.",
                        "Ethene (C₂H₄) has 5 σ and 1 π bond.",
                        "Diamond: each carbon is covalently bonded to four others in a giant network.",
                    ],
                ],
                example=(
                    "What type of bond is present in sodium chloride?",
                    "Sodium gives one electron to chlorine, forming Na⁺ and Cl⁻ ions. The bond is ionic.",
                ),
                tip=(
                    "Metal + non-metal → ionic. Non-metal + non-metal → covalent.",
                    "دھات اور غیر دھات کے درمیان آئنی بانڈ بنتا ہے۔",
                ),
                remember="Ammonium (NH₄⁺) and H₃O⁺ contain a coordinate bond.",
                analogy="Ionic bonding is giving a gift; covalent bonding is sharing a lunch.",
            ),
            Topic(
                "Hybridisation, shapes and forces",
                concept="The number of electron pairs around an atom decides its shape and bond angle.",
                explain=[
                    [
                        "Methane CH₄: sp³, tetrahedral, 109.5°",
                        "Water H₂O: bent, about 104.5° (lone pairs squeeze the angle)",
                        "Ethene: sp², 120°. Ethyne C₂H₂: sp, linear, 180°",
                        "CO₂ is linear, so its dipoles cancel: zero dipole moment",
                        "Hydrogen bonding in water raises its boiling point",
                    ],
                ],
                example=(
                    "What is the hybridisation of carbon in ethyne (C₂H₂)?",
                    "A triple bond leaves each carbon with two regions, so it is sp, and the molecule is linear.",
                ),
                tip=(
                    "Single bonds sp³, double sp², triple sp.",
                    "بانڈ جتنا زیادہ، ہائبرڈائزیشن اتنی کم۔",
                ),
                remember="109.5 (CH₄) > 107 (NH₃) > 104.5 (H₂O): each lone pair squeezes the angle.",
                analogy="Electron pairs are balloons tied together: they push apart as far as they can.",
            ),
        ],
    ),
    Lesson(
        S,
        "Moles, gases, pH and equilibrium",
        "Mole calculations, gas laws, acids and bases, equilibrium and thermochemistry.",
        [
            Topic(
                "The mole",
                concept="A mole is a counting unit: 6.02 × 10²³ particles, just as a dozen means 12.",
                definition="**Molar mass**: mass of one mole in grams. H₂O = 18 g, CO₂ = 44 g, NaCl = 58.5 g, CaCO₃ = 100 g, glucose = 180 g.",
                explain=[
                    "One mole of any ideal gas at STP occupies 22.4 dm³ (litres).",
                    "Empirical formula is the simplest ratio: glucose C₆H₁₂O₆ → CH₂O.",
                ],
                formula="Moles = mass ÷ molar mass      Avogadro's number Nₐ = 6.02 × 10²³",
                example=(
                    "How many moles are in 22 g of CO₂?",
                    "Molar mass of CO₂ = 12 + 32 = 44 g. Moles = 22 ÷ 44 = 0.5 mol.",
                ),
                tip=(
                    "Learn the molar masses of H₂O (18), CO₂ (44), NaCl (58.5); they appear again and again.",
                    "عام مرکبات کی مولر کمیت زبانی یاد رکھیں۔",
                ),
                remember="36 g of water = 2 mol; 4 g of H₂ = 2 mol.",
                analogy="A mole is the chemist's 'dozen': a fixed count that makes huge numbers easy.",
            ),
            Topic(
                "Gas laws",
                concept="Pressure, volume and temperature of a gas are linked; hold one fixed to see the other two.",
                explain=[
                    [
                        "**Boyle's law**: PV = constant at constant temperature.",
                        "**Charles's law**: V ∝ T (in kelvin) at constant pressure.",
                        "At constant volume, P ∝ T: doubling absolute temperature doubles the pressure.",
                        "Lighter gases diffuse faster (Graham's law): H₂ diffuses fastest.",
                        "Water boils below 100 °C on a mountain because air pressure is lower.",
                    ],
                ],
                formula="P₁V₁ = P₂V₂      V₁/T₁ = V₂/T₂      PV = nRT",
                example=(
                    "At constant volume, the absolute temperature of a gas is doubled. What happens to its pressure?",
                    "P ∝ T at constant volume, so the pressure also doubles.",
                ),
                tip=(
                    "Always use kelvin: K = °C + 273.",
                    "گیس کے قوانین میں درجہ حرارت ہمیشہ کیلون میں لیں۔",
                ),
                remember="Boyle = Bottle squeezed (P up, V down). Charles = Cake rises when heated (T up, V up).",
                analogy="A balloon in a hot car grows (Charles); squeezing it makes it harder inside (Boyle).",
            ),
            Topic(
                "pH, acids, equilibrium and energy",
                concept="pH measures acidity; equilibrium shifts to undo any change you make.",
                definition="**pH** = −log[H⁺]. Neutral water at 25 °C has pH 7. Below 7 is acidic, above 7 basic.",
                explain=[
                    [
                        "Normal human blood pH is about 7.4 (slightly basic).",
                        "Larger Ka means a stronger acid. HCl and H₂SO₄ are strong acids.",
                        "Phenolphthalein turns pink in a basic solution.",
                        "**Le Chatelier**: adding reactant shifts equilibrium forward. For N₂ + 3H₂ ⇌ 2NH₃, higher pressure shifts to the side with fewer gas molecules (forward).",
                        "A catalyst lowers activation energy; it does not change the position of equilibrium.",
                        "Exothermic: ΔH negative. Endothermic: ΔH positive. Hess's law: ΔH is the same by any route.",
                    ],
                ],
                example=(
                    "For N₂ + 3H₂ ⇌ 2NH₃, which way does equilibrium shift if pressure is increased?",
                    "Left side has 4 gas molecules, right side 2. Higher pressure favours fewer molecules, so it shifts forward, towards NH₃.",
                ),
                tip=(
                    "Pressure up → side with fewer gas moles.",
                    "دباؤ بڑھے تو توازن کم مالیکیولوں کی طرف جاتا ہے۔",
                ),
                remember="EXOthermic = heat EXits (ΔH < 0).",
                analogy="Equilibrium is a see-saw that always pushes back against whoever sits on it.",
            ),
        ],
    ),
    Lesson(
        S,
        "Organic chemistry and everyday chemistry",
        "Hydrocarbons, functional groups, isomers, electrochemistry and chemistry around us.",
        [
            Topic(
                "Hydrocarbons and functional groups",
                concept="A functional group is the reactive part of an organic molecule; it decides the family.",
                definition="**Isomers**: compounds with the same molecular formula but different structures.",
                explain=[
                    [
                        "Alkanes CₙH₂ₙ₊₂ (single bonds), alkenes CₙH₂ₙ (C=C), alkynes CₙH₂ₙ₋₂ (C≡C)",
                        "Alcohol –OH; ethanol CH₃CH₂OH (C₂H₅OH)",
                        "Aldehyde –CHO; ketone C=O inside the chain",
                        "Carboxylic acid –COOH",
                        "Benzene is aromatic. The monomer of polythene is ethene.",
                        "Aspirin is acetylsalicylic acid; urea is CO(NH₂)₂.",
                    ],
                ],
                formula="Alkane CₙH₂ₙ₊₂      Alkene CₙH₂ₙ      Alkyne CₙH₂ₙ₋₂",
                example=(
                    "What is the IUPAC name of CH₃CH₂OH?",
                    "Two carbons (eth-), only single bonds (-an-), an –OH group (-ol): ethanol.",
                ),
                tip=(
                    "Meth 1, Eth 2, Prop 3, But 4 carbons.",
                    "کاربن کی گنتی کی یہ ترتیب زبانی یاد کر لیں۔",
                ),
                remember="'Monkeys Eat Peeled Bananas' = Meth, Eth, Prop, But.",
                analogy="The carbon chain is a car's body; the functional group is the engine that decides how it behaves.",
            ),
            Topic(
                "Redox, electrolysis and the environment",
                concept="Oxidation is losing electrons; reduction is gaining them. They always happen together.",
                explain=[
                    [
                        "Oxidation number of Mn in KMnO₄ is +7; of S in H₂SO₄ is +6.",
                        "In electrolysis, oxidation happens at the anode. Brine electrolysis gives chlorine at the anode.",
                        "Rusting of iron is an oxidation (redox) reaction.",
                        "Nitrogen is about 78% of air. CO₂ is the main human-made greenhouse gas; CFCs damage the ozone layer.",
                        "Permanent hardness of water comes from chlorides and sulphates of Ca and Mg.",
                        "Sublimation: solid → gas directly. Evaporation causes cooling.",
                    ],
                ],
                example=(
                    "Find the oxidation number of Mn in KMnO₄.",
                    "K = +1, O = −2 × 4 = −8. Sum is 0: +1 + Mn − 8 = 0, so Mn = +7.",
                ),
                tip=(
                    "Oxidation numbers in a neutral compound add up to zero.",
                    "غیر جانبدار مرکب میں آکسیڈیشن نمبرز کا مجموعہ صفر ہوتا ہے۔",
                ),
                remember="OIL RIG: Oxidation Is Loss, Reduction Is Gain. AN OX: ANode = OXidation.",
                analogy="In redox, one atom hands over electrons like a payment and the other receives them.",
            ),
        ],
    ),
]
