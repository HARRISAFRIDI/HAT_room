from content.usat.builder import Lesson, Topic

S = "english-verbal"

LESSONS = [
    Lesson(
        S,
        "Synonyms and antonyms",
        "How USAT tests word meaning, and a calm method for words you have never seen.",
        [
            Topic(
                "Synonyms: same meaning",
                concept="A synonym question asks which option means MOST NEARLY the same as the word in capitals.",
                definition="**Synonym**: a word with the same or nearly the same meaning. ERUDITE ≈ learned, LUCID ≈ clear.",
                explain=[
                    "USAT often puts the word inside a sentence: 'The professor was an ERUDITE scholar.' The sentence is a clue. A professor who is a scholar is most likely learned, so pick the option that fits the sentence.",
                    "Words that come up again and again in the mocks:",
                    [
                        "**Erudite**: learned, scholarly",
                        "**Lucid**: clear, easy to understand",
                        "**Profound**: deep, very thoughtful",
                        "**Candid**: frank, honest",
                        "**Specious**: looks true but is false",
                        "**Definitive**: final, conclusive",
                        "**Tyrannical**: cruel and unjust in ruling",
                        "**Hostile**: unfriendly, aggressive",
                    ],
                ],
                example=(
                    "Her explanation of the experiment was LUCID. LUCID most nearly means: (a) long (b) clear (c) boring (d) wrong",
                    "An explanation of an experiment that is praised is one that is easy to follow. LUCID means clear. Answer: (b).",
                ),
                tip=(
                    "Cover the options, guess the meaning from the sentence, then look for the option closest to your guess.",
                    "پہلے جملے سے خود معنی سوچیں، پھر آپشن دیکھیں۔",
                ),
                remember="Lucid has 'luc', like 'lux' (light). A lucid answer throws light on the idea, so it is clear.",
                analogy="A synonym is like a twin: two different names, almost the same face.",
            ),
            Topic(
                "Antonyms: opposite meaning",
                concept="An antonym question asks for the word MOST NEARLY OPPOSITE in meaning.",
                definition="**Antonym**: a word with the opposite meaning. ABUNDANT ↔ scarce, FRUGAL ↔ extravagant.",
                explain=[
                    "Read the question twice. The most common mistake is choosing the synonym, because it 'feels' right when you see a familiar word.",
                    "USAT also writes antonyms as sentence completions: 'Glass is TRANSPARENT, but wood is ______.' The word 'but' signals the opposite, so the answer is opaque.",
                    [
                        "**Abundant / plentiful** ↔ scarce",
                        "**Frugal** (careful with money) ↔ extravagant, wasteful",
                        "**Prudent** (wise, careful) ↔ rash, reckless",
                        "**Perishable** ↔ durable, long-lasting",
                        "**Compulsory** ↔ optional, voluntary",
                        "**Transparent** ↔ opaque",
                        "**Expand** ↔ contract",
                    ],
                ],
                example=(
                    "PRUDENT is MOST NEARLY OPPOSITE in meaning to: (a) careful (b) wise (c) reckless (d) calm",
                    "Prudent means careful and wise, so (a) and (b) are synonyms and are traps. The opposite of careful is reckless. Answer: (c).",
                ),
                tip=(
                    "First write the meaning of the word, then write its opposite, then find that opposite in the options.",
                    "دھیان رہے: سوال الٹ معنی پوچھ رہا ہے، ہم معنی نہیں۔",
                ),
                remember="Signal words: 'but', 'not', 'whereas', 'while' point to an opposite.",
                analogy="An antonym is like the other end of a see-saw: when one side goes up, the other goes down.",
                mistake="Picking the synonym. In antonym questions, at least one option is a synonym on purpose.",
            ),
            Topic(
                "Guessing an unknown word",
                concept="You can often find the meaning of a new word from its parts and its sentence.",
                definition="**Prefix**: a part added to the start of a word that changes its meaning (un-, dis-, mal-, bene-).",
                explain=[
                    "Common prefixes and roots:",
                    [
                        "**bene** = good (benefit, benevolent)",
                        "**mal** = bad (malnutrition, malicious)",
                        "**dis / un / in** = not (dishonest, unhappy, invisible)",
                        "**pre** = before (predict), **post** = after (postpone)",
                        "**luc / lum** = light (lucid, luminous)",
                    ],
                    "Then check the tone: is the sentence praising or criticising? A positive sentence needs a positive word.",
                ],
                example=(
                    "A MALEVOLENT person is: (a) kind (b) wishing harm (c) clever (d) shy",
                    "'Mal' means bad and 'vol' means wish (like volunteer, a willing person). So malevolent means wishing harm. Answer: (b).",
                ),
                tip="Decide if the word feels positive or negative. That alone removes half the options.",
                remember="BENE is good (benefit), MAL is bad (malaria was once thought to come from 'bad air').",
                analogy="Word roots are like Lego pieces: learn a few pieces and you can build or break many words.",
            ),
        ],
    ),
    Lesson(
        S,
        "Analogies made simple",
        "Find the relationship between the first pair, then find the pair that has the same relationship.",
        [
            Topic(
                "The bridge sentence method",
                concept="An analogy (A : B :: C : D) asks you to copy a relationship, not to match the topic.",
                definition="**Analogy**: two pairs of words that are related in the same way. PEN : WRITE :: KNIFE : CUT.",
                explain=[
                    "Make a short 'bridge sentence' for the first pair, then test each option with the same sentence.",
                    "NURSE : HOSPITAL becomes 'A nurse works in a hospital.' Now test TEACHER : CLASSROOM: 'A teacher works in a classroom.' It fits.",
                    "If two options fit, make the sentence more exact. 'A nurse works in a hospital to care for patients.'",
                ],
                example=(
                    "SCALPEL : SURGERY :: ? (a) brush : painting (b) book : library (c) water : river (d) bat : ball",
                    "Bridge: 'A scalpel is a tool used for surgery.' Test: a brush is a tool used for painting. Yes. A book is not a tool for a library. Answer: (a).",
                ),
                tip=(
                    "Always say the bridge sentence in the same order: A to B, then C to D.",
                    "پہلے جوڑے کا رشتہ ایک چھوٹے جملے میں بولیں، پھر وہی جملہ ہر آپشن پر آزمائیں۔",
                ),
                remember="Same relationship, same order. PAINTER : BRUSH is not BRUSH : PAINTER.",
                analogy="An analogy is a recipe: you are not copying the ingredients, you are copying the steps.",
                mistake="Choosing the pair from the same subject area (two medical words) instead of the same relationship.",
            ),
            Topic(
                "Relationship types USAT uses",
                concept="Most USAT analogies come from about eight relationship types. Learn them and the questions become quick.",
                explain=[
                    [
                        "**Worker : workplace**: NURSE : HOSPITAL, TEACHER : CLASSROOM",
                        "**Worker : tool**: PAINTER : BRUSH, DOCTOR : STETHOSCOPE",
                        "**Maker : product**: AUTHOR : NOVEL, BEE : HONEY, SING : SONG",
                        "**Young : adult**: KITTEN : CAT, SAPLING : TREE, SEED : TREE",
                        "**Part : whole**: TOE : FOOT, CHAPTER : BOOK, STAR : CONSTELLATION",
                        "**Item : category**: GOLD : METAL",
                        "**Opposites**: DAY : NIGHT, WHISPER : SHOUT, QUICK : SLOW",
                        "**Degree (mild : strong)**: HUNGRY : STARVING, RAIN : FLOOD",
                        "**Tool : purpose**: KNIFE : CUT, SPEEDOMETER : SPEED, KEYBOARD : INPUT",
                    ],
                ],
                example=(
                    "HUNGRY : STARVING :: ? (a) warm : hot (b) cold : warm (c) eat : food (d) happy : sad",
                    "Starving is a much stronger form of hungry, so the relationship is degree. Hot is a stronger form of warm. Answer: (a).",
                ),
                tip=(
                    "Name the type first (part : whole, worker : tool). The right option will share that name.",
                    "رشتے کا نام رکھیں، جواب خود سامنے آ جائے گا۔",
                ),
                remember="Watch direction in part : whole. TOE : FOOT is part to whole; CONSTELLATION : STAR is whole to part.",
                analogy="Relationship types are like family titles: once you know 'cousin', you can spot cousins in any family.",
            ),
        ],
    ),
    Lesson(
        S,
        "Grammar that USAT tests",
        "Tenses, subject-verb agreement, prepositions and the fixed patterns that appear in sentence completions.",
        [
            Topic(
                "Tenses in sentence completion",
                concept="Time words in the sentence tell you which tense to use.",
                definition="**Tense**: the form of a verb that shows when an action happens (past, present, future).",
                explain=[
                    "Look for the time signal before you look at the options:",
                    [
                        "**Facts and habits** → simple present: 'The sun rises in the east.' 'Water boils at 100 °C.'",
                        "**last week, yesterday, in 2010** → simple past: 'She went to Lahore last week.'",
                        "**yet, already, just** → present perfect: 'I have not finished my homework yet.'",
                        "**since / for + a time** → present perfect continuous: 'She has been working here since 2015.'",
                        "**If + present, … will** → first conditional: 'If it rains tomorrow, we will cancel the picnic.'",
                    ],
                ],
                formula="Present perfect = has / have + past participle (has gone, have finished)",
                example=(
                    "She ______ English since her childhood. (a) learns (b) learned (c) has been learning (d) will learn",
                    "'Since her childhood' shows an action that started in the past and is still going on. That needs the present perfect continuous. Answer: (c).",
                ),
                tip=(
                    "Underline the time word (since, yet, last, tomorrow) before reading the options.",
                    "وقت بتانے والا لفظ ہی صحیح tense بتاتا ہے۔",
                ),
                remember="SINCE is a starting point (since 2015), FOR is a length of time (for five years).",
                analogy="Time words are traffic signs for verbs: 'yesterday' means turn into the past.",
                mistake="Using simple present for a universal fact in the past tense: write 'Water boils', not 'Water boiled'.",
            ),
            Topic(
                "Subject-verb agreement",
                concept="A singular subject takes a singular verb; a plural subject takes a plural verb.",
                definition="**Subject-verb agreement**: the verb matches its subject in number (is / are, has / have, goes / go).",
                explain=[
                    "The tricky part is finding the real subject. Words added with 'as well as', 'along with' and 'together with' do not change it.",
                    [
                        "'Ali, as well as his friends, **is** coming.' The subject is Ali (one person).",
                        "'Each of the students **has** a book.' Each is singular.",
                        "'Neither the teacher nor the students **were** late.' With neither … nor, the verb follows the nearer subject.",
                    ],
                ],
                example=(
                    "Ali, as well as his friends, ______ coming to the party. (a) are (b) is (c) were (d) have",
                    "Ignore 'as well as his friends'. The subject is Ali, who is one person, so the verb is 'is'. Answer: (b).",
                ),
                tip=(
                    "Cover the words between commas and read the sentence again. The real subject is now easy to see.",
                    "کوما کے درمیان والا حصہ چھپا کر جملہ دوبارہ پڑھیں۔",
                ),
                remember="As well as, along with, together with, in addition to: these never make a subject plural.",
                analogy="The extra phrase is a passenger. The verb only listens to the driver, the real subject.",
            ),
            Topic(
                "Prepositions and fixed patterns",
                concept="Many blanks test a fixed pairing of words that you simply need to know.",
                explain=[
                    "Prepositions of time and place:",
                    [
                        "**on** + day or date: on Monday, on 14 August",
                        "**in** + month, year, season: in May, in 2025",
                        "**at** + clock time or a point: at 9 o'clock, at the airport",
                        "**by** + deadline: by the end of the week",
                        "**throughout** the night (the whole night)",
                    ],
                    "Fixed patterns that appear often:",
                    [
                        "No sooner had … **than** …",
                        "Hardly / Scarcely had … **when** …",
                        "too + adjective + **to**: too weak to walk",
                        "taller **than**, advised him **to stop / against** smoking",
                        "was made **to read** (passive of 'make' takes 'to')",
                        "**whose** for possession: the boy whose father is a pilot",
                    ],
                ],
                example=(
                    "No sooner had she reached the hospital ______ the baby was born. (a) when (b) then (c) than (d) that",
                    "'No sooner' is always followed by 'than'. Answer: (c).",
                ),
                tip=(
                    "NO SOONER goes with THAN; HARDLY goes with WHEN. Learn them as pairs.",
                    "یہ جوڑے رٹ لیں: No sooner … than، Hardly … when۔",
                ),
                remember="ON a day, IN a month, AT a time: think of a calendar: day box, month page, clock.",
                analogy="Fixed patterns are like a lock and key: only one key (word) fits each lock.",
            ),
        ],
    ),
    Lesson(
        S,
        "Reading comprehension strategy",
        "A step-by-step way to read USAT passages and answer main-idea, detail and vocabulary questions.",
        [
            Topic(
                "Reading the passage the smart way",
                concept="Read for the main idea first; you can always return for details.",
                definition="**Main idea**: the one point the whole passage is trying to make. It is usually in the first or last sentence.",
                explain=[
                    "USAT passages are short (Mughal history, kidneys, dengue, coral reefs, sleep, plastic). Use three steps:",
                    [
                        "Read the questions first, so you know what to look for.",
                        "Read the passage once, and after each paragraph tell yourself in five words what it said.",
                        "For each question, go back and find the line that proves the answer.",
                    ],
                ],
                example=(
                    "A passage says that sleep was once thought passive, but scientists now know the brain sorts memories during sleep. What is the main idea? (a) Sleep is passive (b) Sleep is an active, useful process (c) Scientists dislike sleep (d) Memories are lost in sleep",
                    "The passage moves from the old view to the new one, and the new view is the point. Answer: (b). Option (a) is the old idea the passage disagrees with.",
                ),
                tip=(
                    "The answer must be proved by the passage, not by your general knowledge.",
                    "جواب وہی جو عبارت میں لکھا ہو، اپنی معلومات سے نہیں۔",
                ),
                remember="Words like 'however', 'but' and 'now' often mark the writer's real point.",
                analogy="The main idea is the roof; details are the pillars holding it up.",
            ),
            Topic(
                "Question types and traps",
                concept="Each question type has its own trap. Knowing the trap protects your marks.",
                explain=[
                    [
                        "**Detail**: find the exact line. Trap: an option that uses passage words but changes the meaning.",
                        "**Vocabulary in context**: replace the word with each option and read the sentence. Trap: the most common meaning of the word.",
                        "**Inference**: what must be true from the passage. Trap: something that could be true but is not supported.",
                        "**Title / purpose**: the option that covers the whole passage. Trap: a title about one paragraph only.",
                    ],
                ],
                example=(
                    "In 'Blood is often called the river of life', why does the writer call blood a river? (a) It is made of water (b) It flows and carries things around the body (c) It is red (d) It is found in rivers",
                    "The comparison is about movement and transport: a river flows and carries things, and so does blood. Answer: (b).",
                ),
                tip="Options with 'always', 'never' or 'all' are usually too extreme for an inference question.",
                remember="Detail = find it. Inference = it must follow. Title = covers everything.",
                analogy="Answering an inference question is like being a detective: you can only arrest someone with evidence.",
                mistake="Choosing an option because it is true in real life even though the passage never says it.",
            ),
        ],
    ),
]
