from content.usat.builder import Lesson, Topic

S = "biology"

LESSONS = [
    Lesson(
        S,
        "Cells, enzymes and energy",
        "Cell organelles, how enzymes work, photosynthesis and respiration.",
        [
            Topic(
                "The cell and its organelles",
                concept="Each organelle has one main job, like departments in a factory.",
                definition="**Organelle**: a specialised structure inside a cell that does a particular job.",
                explain=[
                    [
                        "**Mitochondria**: aerobic respiration (Krebs cycle) and ATP production",
                        "**Golgi apparatus**: packaging and secretion of proteins",
                        "**Lysosomes**: 'suicide bags', they contain digestive (hydrolytic) enzymes",
                        "**Ribosomes**: make proteins",
                        "**Fungal cell wall** is made of chitin; plant cell wall of cellulose",
                        "Human body cells have 46 chromosomes; gametes have 23",
                    ],
                ],
                example=(
                    "Why are lysosomes called 'suicide bags'?",
                    "They contain digestive enzymes; if they burst, the enzymes digest the cell itself.",
                ),
                tip=(
                    "Pair each organelle with one word: mitochondria = energy, Golgi = packing, ribosome = protein.",
                    "ہر حصے کے ساتھ ایک لفظ جوڑ کر یاد کریں۔",
                ),
                remember="Mitochondria: the powerhouse of the cell.",
                analogy="The cell is a factory: mitochondria are the power plant, ribosomes the workers, Golgi the packing department.",
            ),
            Topic(
                "Enzymes",
                concept="Enzymes are biological catalysts: they speed up reactions without being used up.",
                definition="**Enzyme**: a protein that lowers the activation energy of a reaction.",
                explain=[
                    "Each enzyme fits only its own substrate (lock and key model).",
                    "A competitive inhibitor looks like the substrate and blocks the active site; adding more substrate can overcome it.",
                    "High temperature or the wrong pH denatures enzymes.",
                ],
                example=(
                    "How do enzymes speed up reactions?",
                    "By lowering the activation energy, so more molecules can react.",
                ),
                tip=(
                    "Most enzymes are proteins, so anything that damages proteins (heat, pH) stops them.",
                    "انزائم زیادہ تر پروٹین ہوتے ہیں۔",
                ),
                remember="Competitive inhibitor = competes for the same seat (active site).",
                analogy="An enzyme is a key that only opens its own lock.",
            ),
            Topic(
                "Photosynthesis and respiration",
                concept="Photosynthesis stores energy in glucose; respiration releases it as ATP.",
                explain=[
                    [
                        "Plants absorb CO₂ and release O₂; the oxygen comes from splitting water",
                        "Light reactions make ATP and NADPH, which the Calvin cycle uses",
                        "Glycolysis happens in the cytoplasm; the Krebs cycle in the mitochondria",
                        "Complete aerobic oxidation of one glucose gives about 38 ATP (36–38)",
                    ],
                ],
                formula="6CO₂ + 6H₂O → (light) → C₆H₁₂O₆ + 6O₂",
                example=(
                    "Where does the oxygen released in photosynthesis come from?",
                    "From water (photolysis of H₂O), not from CO₂.",
                ),
                tip=(
                    "Photosynthesis and respiration are the same equation in reverse.",
                    "ضیائی تالیف اور تنفس ایک دوسرے کے الٹ ہیں۔",
                ),
                remember="Glycolysis = Cytoplasm (G and C sit together). Krebs = Mitochondria.",
                analogy="Photosynthesis charges the battery (glucose); respiration uses the battery to power the cell.",
            ),
        ],
    ),
    Lesson(
        S,
        "Human body systems",
        "Heart, lungs, kidneys, glands and the nervous system.",
        [
            Topic(
                "Heart, blood and breathing",
                concept="The heart pumps blood through two circuits: to the lungs and to the body.",
                explain=[
                    [
                        "The SA node is the natural pacemaker",
                        "The bicuspid (mitral) valve is between the left atrium and left ventricle",
                        "Blood group O negative is the universal donor; AB is the universal recipient",
                        "Gas exchange happens in the alveoli of the lungs",
                        "Antibodies are made by lymphocytes (B cells)",
                    ],
                ],
                example=(
                    "Which blood group is the universal donor?",
                    "O, because its red cells carry no A or B antigens.",
                ),
                tip=(
                    "Donor O (zero antigens), recipient AB (accepts all).",
                    "او گروپ سب کو خون دے سکتا ہے۔",
                ),
                remember="SA node = Starts Action (the heartbeat).",
                analogy="The heart is a two-sided pump: the right side sends blood to the lungs, the left to the whole body.",
            ),
            Topic(
                "Kidneys, liver and glands",
                concept="Organs keep the body balanced: glands release hormones, kidneys and liver clean the blood.",
                explain=[
                    [
                        "Nephron is the functional unit of the kidney",
                        "Urea is made in the liver; bile is made in the liver and stored in the gall bladder",
                        "The liver is the largest gland",
                        "Insulin comes from beta cells of the islets of Langerhans (pancreas)",
                        "Growth hormone comes from the pituitary gland",
                        "Iodine deficiency causes goitre",
                        "A synapse is the junction between two neurons; reflex actions are controlled by the spinal cord",
                    ],
                ],
                example=(
                    "Where is urea produced?",
                    "In the liver, from excess amino acids. The kidneys only remove it.",
                ),
                tip=(
                    "Liver makes, kidney removes: urea and bile are both made in the liver.",
                    "یوریا جگر بناتا ہے، گردے خارج کرتے ہیں۔",
                ),
                remember="Beta cells → insulin (B for blood-sugar down).",
                analogy="The kidney is a water filter; each nephron is one tiny filter tube.",
            ),
        ],
    ),
    Lesson(
        S,
        "Genetics, evolution and microbes",
        "Mendel's crosses, DNA, evolution and the diseases and organisms USAT asks about.",
        [
            Topic(
                "Genetics and evolution",
                concept="Genes come in pairs; a cross shows which combinations the offspring can get.",
                definition="**Genotype**: the gene pair (TT, Tt, tt). **Phenotype**: the visible trait.",
                explain=[
                    "Tt × Tt gives TT : Tt : tt = 1 : 2 : 1 (genotype) and 3 tall : 1 short (phenotype).",
                    "Colour blindness and haemophilia are X-linked recessive disorders, more common in males.",
                    "Watson and Crick proposed the double helix of DNA. Darwin explained evolution by natural selection.",
                ],
                formula="Monohybrid Tt × Tt → genotype 1 : 2 : 1, phenotype 3 : 1",
                example=(
                    "What is the genotypic ratio of the offspring of Tt × Tt?",
                    "Punnett square: TT, Tt, Tt, tt → 1 : 2 : 1.",
                ),
                tip=(
                    "Genotype ratio 1 : 2 : 1, phenotype ratio 3 : 1. Read which one is asked.",
                    "سوال میں جینوٹائپ پوچھا ہے یا فینوٹائپ، غور سے پڑھیں۔",
                ),
                remember="Males have one X, so a single faulty X gene shows up.",
                analogy="Genes are like two cards dealt from each parent; the Punnett square lists every possible hand.",
            ),
            Topic(
                "Microbes, plants and disease",
                concept="Know who causes each disease and how it spreads.",
                explain=[
                    [
                        "AIDS is caused by HIV, a virus; dengue is spread by the Aedes mosquito",
                        "A bacteriophage is a virus that infects bacteria",
                        "Bacteria reproduce asexually by binary fission",
                        "Penicillin comes from the fungus Penicillium; mushrooms are in the kingdom Fungi",
                        "Mosses are bryophytes",
                        "Cuscuta (amarbel) is a parasitic plant; the pitcher plant traps insects in jug-shaped leaves",
                    ],
                ],
                example=(
                    "Dengue fever is transmitted by which mosquito?",
                    "The Aedes mosquito, which bites in the daytime.",
                ),
                tip=(
                    "Dengue = Aedes (daytime); malaria = female Anopheles (night).",
                    "ڈینگی کا مچھر دن میں کاٹتا ہے۔",
                ),
                remember="Phage = 'eater': bacteriophage eats bacteria.",
                analogy="A virus is a pirate: it takes over a cell's machinery to make copies of itself.",
            ),
        ],
    ),
]
