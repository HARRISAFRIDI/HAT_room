from content.builder import Lesson, Topic

S = "english-verbal"

LESSONS = [
    Lesson(
        S,
        "Tenses HAT asks most",
        "Simple present, simple past, past perfect and future perfect: the time words that give each one away.",
        [
            Topic(
                "Simple present and simple past",
                concept="The time word in the sentence tells you the tense. Find it first, then choose the verb.",
                definition="**Simple present**: habits and facts (he walks). **Simple past**: an action finished at a known past time (he walked).",
                explain=[
                    "Words that call for the simple present: usually, always, often, every day, every morning.",
                    "Words that call for the simple past: yesterday, last week, two years ago, in 2019.",
                    "With he, she, it or a single name, the simple present verb takes -s or -es: Faisal usually flies a kite.",
                ],
                formula="Present: subject + V1 (+s/es)      Past: subject + V2",
                example=(
                    "Faisal usually ______ a kite every morning. (fly / flies / flew / has flown)",
                    "'Usually' and 'every morning' show a habit, so use the simple present. Faisal is one person: flies.",
                ),
                tip=(
                    "Underline the time word before reading the options.",
                    "پہلے وقت بتانے والا لفظ تلاش کریں، پھر فعل چنیں۔",
                ),
                remember="'Ago' and 'last' always point to the simple past, never the present perfect.",
                analogy="Time words are road signs: 'last week' points back, 'every day' points to routine.",
                mistake="Writing 'Two years ago he has built the bridge'. 'Ago' needs the simple past: he built.",
            ),
            Topic(
                "Past perfect",
                concept="When two things happened in the past, the earlier one takes the past perfect.",
                definition="**Past perfect**: had + past participle (V3). It shows an action completed before another past action.",
                explain=[
                    "Signal words: by the time, already, before, after, when (with two past actions).",
                    "The later action is in the simple past; the earlier one is in the past perfect.",
                ],
                formula="had + V3      (By the time + simple past, … had + V3)",
                example=(
                    "By the time we arrived, Faisal had already ______ the ball. (kick / kicked / kicking / kicks)",
                    "After 'had' always comes the past participle (V3): had already kicked.",
                ),
                tip="After 'had', 'has' or 'have' the verb is always V3: gone, written, seen, kicked.",
                remember=(
                    "Earlier past = had + V3.",
                    "پہلے ہونے والا کام ہمیشہ had کے ساتھ آتا ہے۔",
                ),
                analogy="The past perfect is the 'before' photo; the simple past is the 'after' photo.",
                mistake="'Had went' is wrong. The V3 of go is gone: had gone.",
            ),
            Topic(
                "Future perfect",
                concept="The future perfect describes an action that will be finished before a point in the future.",
                definition="**Future perfect**: will have + V3.",
                explain=[
                    "Signal words: by the end of this month, by next year, by 2030, within five years, by then.",
                    "Compare: 'I will finish the report tomorrow' (simple future) and 'By tomorrow I will have finished the report' (complete before tomorrow).",
                ],
                formula="will have + V3",
                example=(
                    "By the end of this month, Amna ______ the house. (paints / will have painted / painted / had painted)",
                    "'By the end of this month' is a deadline in the future, so use will have + V3: will have painted.",
                ),
                tip=(
                    "'By' + a future time almost always means the future perfect.",
                    "مستقبل کی آخری حد ہو تو will have لگائیں۔",
                ),
                remember="By + past time → had + V3. By + future time → will have + V3.",
                analogy="It is like a delivery promise: by Friday, the parcel will have arrived.",
            ),
        ],
    ),
    Lesson(
        S,
        "Conditionals and verb patterns",
        "Zero, first, second and third conditionals, and the too … to pattern.",
        [
            Topic(
                "Zero, first and second conditionals",
                concept="An if-sentence has two halves, and the tense of the if-half fixes the tense of the other half.",
                definition="**Conditional**: a sentence of the form 'If (condition), (result)'.",
                explain=[
                    [
                        "**Zero** (always true): If you heat ice, it melts.",
                        "**First** (likely future): If it rains, we will stay home.",
                        "**Second** (unreal present): If I had a car, I would drive to work.",
                    ],
                    "In the second conditional use 'were' for every subject: If I were you, I would apologise.",
                ],
                formula="1st: If + present, will + V1      2nd: If + past, would + V1",
                example=(
                    "If he ______ harder, he will pass. (study / studies / studied / had studied)",
                    "The result has 'will', so this is the first conditional: If + simple present. He studies.",
                ),
                tip="Never put 'will' in the if-half: 'If it will rain' is wrong.",
                remember=(
                    "If + present → will. If + past → would.",
                    "if والے حصے میں will کبھی نہیں آتا۔",
                ),
                analogy="The if-half is the key and the result is the lock: each key fits only one lock.",
            ),
            Topic(
                "Third conditional",
                concept="The third conditional imagines a different past that did not happen, and its result.",
                definition="**Third conditional**: If + had + V3, would have + V3.",
                explain=[
                    "It talks about regret or a missed chance: the condition was not met, so the result did not happen.",
                    "'If Asad had revised the notes, he would have passed the exam' means he did not revise and did not pass.",
                ],
                formula="If + had + V3, … would have + V3",
                example=(
                    "If Sara had prepared early, she ______ the exam. (will pass / would pass / would have passed / passed)",
                    "'Had prepared' is the third conditional, so the result is would have + V3: would have passed.",
                ),
                tip=(
                    "See 'had' after 'if'? The answer has 'would have'.",
                    "if کے بعد had ہو تو جواب میں would have آئے گا۔",
                ),
                remember="Third conditional = past regret: had … would have.",
                analogy="It is like rewinding a film and imagining a different ending.",
                mistake="'If she would have prepared' is wrong. The if-half takes 'had', not 'would have'.",
            ),
            Topic(
                "Too … to and enough",
                concept="'Too … to' means something is more than needed, so the action cannot happen.",
                definition="**Too + adjective + to + V1**: 'He is too tired to walk' means he cannot walk because he is very tired.",
                explain=[
                    "After 'to' always use the base verb: too tired to catch, too young to drive.",
                    "'Enough' comes after the adjective: old enough to vote (not 'enough old').",
                ],
                example=(
                    "Hamza is too tired ______ the bus today. (catch / to catch / catching / for catching)",
                    "The pattern is too + adjective + to + V1: too tired to catch.",
                ),
                tip="Too … to has a negative meaning. Do not add 'not': 'too weak to not lift' is wrong.",
                remember="too + adj + to + V1;  adj + enough + to + V1.",
                analogy="'Too' is a closed door: too heavy to lift means the lifting does not happen.",
            ),
        ],
    ),
    Lesson(
        S,
        "Prepositions and subject-verb agreement",
        "Fixed verb + preposition pairs, prepositions of time and contrast, and the agreement rules.",
        [
            Topic(
                "Verbs that take a fixed preposition",
                concept="Many verbs always travel with the same preposition. These pairs must be learned as one unit.",
                definition="**Dependent preposition**: the preposition that a particular verb or adjective always takes.",
                explain=[
                    [
                        "depend **on**, rely **on**, insist **on**",
                        "listen **to**, object **to**, belong **to**, prefer A **to** B",
                        "agree **with** a person, agree **to** a plan, comply **with**",
                        "consist **of**, accuse **of**, approve **of**",
                        "abstain **from**, prevent **from**, differ **from**",
                        "interested **in**, good **at**, afraid **of**, famous **for**",
                    ],
                ],
                example=(
                    "Omar will object ______ the change next week. (on / to / at / with)",
                    "'Object' always takes 'to': object to the change.",
                ),
                tip=(
                    "Learn the verb and its preposition together, as one phrase: 'depend on', 'listen to'.",
                    "فعل اور اس کا حرفِ جار ایک ساتھ یاد کریں۔",
                ),
                remember="Depend ON, listen TO, object TO, consist OF.",
                analogy="These pairs are like a lock and its own key: 'depend' only opens with 'on'.",
                mistake="'Depend upon' is fine, but 'depend of' or 'depend from' is always wrong.",
            ),
            Topic(
                "Prepositions of time and contrast",
                concept="Time prepositions depend on how big the time is; contrast words connect two opposite ideas.",
                explain=[
                    [
                        "**at** a clock time (at 5 pm), **on** a day or date (on Monday), **in** a month, year or season (in June)",
                        "**since** a starting point (since 2015), **for** a length of time (for three years)",
                        "**during** + a noun: during the storm, during the lecture",
                        "**despite / in spite of** + a noun: despite the rain. **Although** + a full clause: although it rained",
                    ],
                ],
                example=(
                    "______ the heavy rain, the match continued. (Although / Despite / Because / During)",
                    "'The heavy rain' is a noun phrase and the idea is contrast, so use 'Despite'. 'Although' needs a verb: Although it rained.",
                ),
                tip="Since = a point in time, for = an amount of time.",
                remember=(
                    "At time, on day, in month.",
                    "وقت کے لیے at، دن کے لیے on، مہینے اور سال کے لیے in۔",
                ),
                analogy="At, on, in go from small to big, like a dot, a line and a box.",
            ),
            Topic(
                "Subject-verb agreement",
                concept="A singular subject takes a singular verb and a plural subject takes a plural verb.",
                definition="**Agreement**: the verb matches its real subject in number, even when other words come between them.",
                explain=[
                    [
                        "Each, every, either, neither, everyone take a singular verb: Each of the boys **is** ready.",
                        "With 'neither … nor' and 'either … or', the verb agrees with the nearer subject: Neither the teacher nor the students **were** late.",
                        "'Along with', 'as well as', 'together with' do not make the subject plural: The captain, along with his players, **was** present.",
                        "'The number of' is singular; 'a number of' is plural.",
                    ],
                ],
                example=(
                    "The box of chocolates ______ on the table. (is / are / were / have been)",
                    "The real subject is 'box', not 'chocolates', so the verb is singular: is.",
                ),
                tip=(
                    "Cross out the 'of …' phrase and read the sentence again.",
                    "of والا حصہ ہٹا کر اصل فاعل تلاش کریں۔",
                ),
                remember="The verb looks at the real subject, not the nearest noun (except with either/neither … or/nor).",
                analogy="The verb is loyal to its subject, like a shadow that only follows its owner.",
            ),
        ],
    ),
    Lesson(
        S,
        "Synonyms, antonyms and word power",
        "A step-by-step method for word questions, useful roots, and the words HAT keeps repeating.",
        [
            Topic(
                "How to solve a synonym or antonym",
                concept="Decide the word's meaning and its 'charge' (positive or negative) before looking at the options.",
                definition="**Synonym**: a word with nearly the same meaning. **Antonym**: a word with the opposite meaning.",
                explain=[
                    [
                        "Read the question twice: is it SIMILAR or OPPOSITE?",
                        "Make a short sentence with the word to feel its meaning.",
                        "Mark the word + (positive) or − (negative) and drop options with the wrong charge.",
                        "In an antonym question, the synonym is often placed as a trap.",
                    ],
                ],
                example=(
                    "Choose the word most nearly OPPOSITE in meaning to EXPAND. (enlarge / contract / spread / extend)",
                    "Expand means to grow bigger. Enlarge, spread and extend are synonyms (the trap). The opposite is contract.",
                ),
                tip=(
                    "Circle SIMILAR or OPPOSITE first; most mistakes come from misreading this.",
                    "سوال میں SIMILAR ہے یا OPPOSITE، یہ پہلے دیکھیں۔",
                ),
                remember="Antonym questions hide the synonym among the options.",
                analogy="Treat words like magnets: a synonym points the same way, an antonym points the opposite way.",
            ),
            Topic(
                "Roots and prefixes",
                concept="Many hard words are built from small Latin and Greek parts. Knowing the parts lets you guess the meaning.",
                explain=[
                    [
                        "**bene** = good (benevolent, beneficial); **mal** = bad (malicious, malfunction)",
                        "**ver** = truth (verify, veracity); **chron** = time (chronic, chronology)",
                        "**in-, im-, un-, dis-** = not (inactive, impossible, unjust, dishonest)",
                        "**-ous / -ful** = full of (courageous, fearful); **-less** = without (careless)",
                        "**circum** = around (circumference); **trans** = across (transport)",
                    ],
                ],
                example=(
                    "Guess the meaning of MALEVOLENT.",
                    "'Mal' means bad and 'vol' means wish: wishing harm to others. Its antonym is benevolent.",
                ),
                tip="Break a long word into its parts and read it from the root outwards.",
                remember=(
                    "Bene = good, mal = bad.",
                    "bene اچھائی، mal برائی۔",
                ),
                analogy="Roots are like Lego blocks: the same few pieces build hundreds of words.",
            ),
            Topic(
                "Words HAT keeps repeating",
                concept="A small set of words appears again and again in HAT. Learn each with one synonym and one antonym.",
                explain=[
                    [
                        "**compel**: force ↔ allow",
                        "**lenient**: tolerant, mild ↔ strict, harsh",
                        "**meticulous**: very careful ↔ careless",
                        "**abundant**: plentiful ↔ scarce",
                        "**candid**: frank, open ↔ secretive, evasive",
                        "**vulnerable**: exposed, weak ↔ protected, secure",
                        "**immense**: huge ↔ tiny",
                        "**haste**: hurry ↔ delay",
                        "**cautious**: careful ↔ reckless",
                        "**ascend**: climb up ↔ descend",
                        "**frugal**: thrifty ↔ extravagant",
                        "**transient**: short-lived ↔ permanent",
                    ],
                ],
                example=(
                    "Choose the word most nearly SIMILAR in meaning to LENIENT. (strict / tolerant / angry / careless)",
                    "A lenient teacher lets small mistakes go, so the closest word is tolerant.",
                ),
                tip=(
                    "Learn every new word as a trio: word, synonym, antonym.",
                    "ہر نیا لفظ اس کے ہم معنی اور متضاد کے ساتھ یاد کریں۔",
                ),
                remember="Meticulous = more than careful: attentive to every small detail.",
                analogy="A word list is a gym routine: ten words a day, repeated, builds real strength.",
            ),
        ],
    ),
    Lesson(
        S,
        "Analogies, sentence completion and reading",
        "Bridge sentences for analogies, clue words for blanks, and a method for HAT reading passages.",
        [
            Topic(
                "Analogies",
                concept="An analogy tests a relationship. Find the exact relationship of the first pair, then find the pair that has the same one.",
                definition="**Analogy** (A : B :: C : D): A is to B as C is to D.",
                explain=[
                    "Make a bridge sentence: 'A KID is a young GOAT.' Then test each option in the same sentence.",
                    [
                        "Young one: kid : goat, calf : cow, cub : lion, puppy : dog, foal : horse",
                        "Group: flock : sheep, herd : cattle, swarm : bees, pack : wolves",
                        "Worker and tool: carpenter : saw, surgeon : scalpel, painter : brush",
                        "Part and whole: page : book, petal : flower",
                        "Degree: warm : hot, drizzle : downpour",
                    ],
                ],
                example=(
                    "KID : GOAT :: (calf : cow / lamb : wolf / nest : bird / egg : hen)",
                    "Bridge: a kid is a young goat. Only 'a calf is a young cow' fits: calf : cow.",
                ),
                tip=(
                    "Make the bridge sentence specific; a vague bridge fits several options.",
                    "دونوں لفظوں کا تعلق ایک جملے میں بیان کریں۔",
                ),
                remember="Keep the order: if A is the small one in the first pair, C must be the small one too.",
                analogy="An analogy is a pattern copied from one pair of shoes to another: same shape, different size.",
                mistake="Picking a pair that is only on the same topic (animals) but with a different relationship.",
            ),
            Topic(
                "Sentence completion",
                concept="The words around the blank tell you whether the missing word continues the idea or reverses it.",
                explain=[
                    [
                        "**Same direction**: and, because, so, moreover, in fact, similarly",
                        "**Opposite direction**: but, although, however, yet, despite, unlike",
                    ],
                    "Predict your own word for the blank first, then choose the option closest to it.",
                ],
                example=(
                    "Although the task seemed simple, it proved to be quite ______. (easy / difficult / quick / boring)",
                    "'Although' reverses the idea of 'simple', so the blank must be its opposite: difficult.",
                ),
                tip="Cover the options and fill the blank in your own words first.",
                remember=(
                    "But, although, however = turn around.",
                    "but اور although خیال کا رخ بدل دیتے ہیں۔",
                ),
                analogy="Clue words are traffic signals: 'and' means go straight, 'but' means turn.",
            ),
            Topic(
                "Reading comprehension",
                concept="Every answer must be supported by the passage, not by your own knowledge.",
                explain=[
                    "Skim the passage once for its main idea, then read the questions and go back for details.",
                    [
                        "**Main idea**: what the whole passage is mostly about",
                        "**According to the passage**: a fact stated directly; find the line",
                        "**Inference**: what must be true from the text, though not stated",
                        "**Tone**: the author's attitude, e.g. critical, neutral, admiring",
                    ],
                    "Wrong options are often too extreme (always, never, all) or true but not mentioned.",
                ],
                example=(
                    "A passage says tobacco exports made Virginia's colonists rich but exhausted the soil. Which is an inference?",
                    "That the colonists may have needed new land later. It is not stated, but it follows from 'exhausted the soil'.",
                ),
                tip=(
                    "Put your finger on the line that proves your answer.",
                    "جواب کا ثبوت پیراگراف میں انگلی رکھ کر دکھائیں۔",
                ),
                remember="If you cannot point to it in the passage, it is not the answer.",
                analogy="Treat the passage as the only witness in court: believe what it says, nothing more.",
                mistake="Choosing an option because it is true in real life when the passage never says it.",
            ),
        ],
    ),
]
