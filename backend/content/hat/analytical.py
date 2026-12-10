from content.builder import Lesson, Topic

S = "analytical"

LESSONS = [
    Lesson(
        S,
        "Syllogisms",
        "All, No and Some statements, and how to test any conclusion with a quick Venn diagram.",
        [
            Topic(
                "All, No and Some statements",
                concept="A syllogism gives two statements (premises) and asks what must follow. Only what is forced counts.",
                definition="**Premise**: a statement you accept as true. **Conclusion**: what must be true if the premises are true.",
                explain=[
                    [
                        "**All A are B**: circle A sits completely inside circle B",
                        "**No A are B**: the circles do not touch at all",
                        "**Some A are B**: the circles overlap (at least one A is a B)",
                    ],
                    "Chain the middle term: in 'All farmers are doctors' and 'No doctors are sailors', 'doctors' links the two statements.",
                ],
                formula="All A are B + All B are C → All A are C      All A are B + No B are C → No A are C",
                example=(
                    "No doctors are sailors. All farmers are doctors. Which must be true?",
                    "Every farmer is inside the doctors circle, and the doctors circle never touches sailors. So no farmers are sailors.",
                ),
                tip=(
                    "Ignore real-world facts. Even if a premise sounds silly, accept it as true.",
                    "اپنی معلومات نہیں، صرف دیے گئے بیانات پر یقین کریں۔",
                ),
                remember="All + All = All. All + No = No. Some + Some = nothing certain.",
                analogy="The premises are the walls of a room; a valid conclusion is anything you cannot escape from.",
            ),
            Topic(
                "Testing a conclusion",
                concept="A conclusion is valid only if no possible drawing of the circles breaks it.",
                explain=[
                    "Try to draw a diagram that follows both premises but makes the conclusion false. If you can, the conclusion does not follow.",
                    [
                        "'No A are B' can be reversed: No B are A",
                        "'Some A are B' can be reversed: Some B are A",
                        "'All A are B' can NOT be reversed: all dogs are animals, but not all animals are dogs",
                        "From 'All A are B' you may say 'Some B are A'",
                    ],
                ],
                example=(
                    "All pens are tools. Some tools are red. Does 'Some pens are red' follow?",
                    "No. Draw the red tools in the part of the tools circle outside the pens. Both premises hold and no pen is red.",
                ),
                tip=(
                    "Always try to break the conclusion; if it survives every drawing, it is valid.",
                    "نتیجہ غلط ثابت کرنے کی کوشش کریں، نہ ہو سکے تو وہ درست ہے۔",
                ),
                remember="'Some' never chains: two 'some' premises give no conclusion.",
                analogy="It is like testing a bridge: push it every way you can; if it never falls, it is safe.",
                mistake="Reversing 'All A are B' into 'All B are A'.",
            ),
        ],
    ),
    Lesson(
        S,
        "If-then reasoning",
        "Conditional rules, the contrapositive, and the two traps HAT sets in these questions.",
        [
            Topic(
                "The two valid moves",
                concept="From 'If P, then Q' only two conclusions are safe: P gives Q, and not-Q gives not-P.",
                definition="**Contrapositive**: 'If P then Q' is the same as 'If not Q, then not P'.",
                explain=[
                    "'If the bell rings, students leave' and 'If students do not leave, the bell did not ring' say the same thing.",
                    [
                        "'Only if Q, P' means If P then Q",
                        "'P unless Q' means If not Q, then P",
                        "'All P are Q' can be written as If P then Q",
                    ],
                ],
                formula="P → Q   and   not Q → not P   (equivalent)",
                example=(
                    "If the fuel is low, the engine stops. The engine has not stopped. What must be true?",
                    "Not-Q (the engine has not stopped) gives not-P by the contrapositive: the fuel is not low.",
                ),
                tip=(
                    "Write the rule as an arrow, then flip and negate both sides.",
                    "قاعدے کو تیر کی شکل میں لکھیں، پھر الٹ کر دونوں کی نفی کریں۔",
                ),
                remember="Flip and negate: P → Q becomes not Q → not P.",
                analogy="A smoke alarm: if there is smoke, it rings. If it did not ring, there was no smoke (assuming it works).",
            ),
            Topic(
                "The two traps",
                concept="Two tempting conclusions look logical but do not follow from an if-then rule.",
                definition="**Affirming the consequent**: Q, so P (invalid). **Denying the antecedent**: not P, so not Q (invalid).",
                explain=[
                    "'If it rains, the road is wet. The road is wet.' It may have been washed, so rain is not proved.",
                    "'If it rains, the road is wet. It did not rain.' The road can still be wet for another reason.",
                ],
                example=(
                    "If Ali studies, he passes. Ali passed. Which must be true? (Ali studied / Ali did not study / Cannot be determined)",
                    "Passing is Q. Knowing Q tells us nothing certain about P, so the answer is: cannot be determined.",
                ),
                tip="When the question gives you Q or not-P, the safe answer is usually 'cannot be determined'.",
                remember=(
                    "Only P → Q and not Q → not P are valid.",
                    "صرف یہی دو نتائج درست ہیں، باقی سب جال ہیں۔",
                ),
                analogy="A wet road is a footprint: it shows something happened, not which thing.",
                mistake="Reading 'If P then Q' as 'P if and only if Q'.",
            ),
        ],
    ),
    Lesson(
        S,
        "Ordering and comparison",
        "Turning 'taller than' and 'heavier than' sentences into one line you can read answers from.",
        [
            Topic(
                "Chains of comparison",
                concept="Put every person on one vertical line, the largest at the top, as you read each clue.",
                explain=[
                    "Write each clue with > or <. 'Iqra is taller than Rabia' becomes I > R.",
                    "Join clues that share a person: I > R and R > K give I > R > K.",
                    "When two people are each compared only with a third, their order between themselves is unknown.",
                ],
                example=(
                    "Hamza, Bilal and Imran are each heavier than Usman. Hira is heavier than Bilal. Who is the lightest, and who is the heaviest?",
                    "Usman is below everyone, so he is the lightest. Hira > Bilal, but Hamza and Imran are never compared with Hira, so the heaviest cannot be determined.",
                ),
                tip=(
                    "Draw the line on paper; do not keep it in your head.",
                    "ترتیب ہمیشہ کاغذ پر لکیر بنا کر لکھیں۔",
                ),
                remember="If two people are never linked by a chain, 'cannot be determined' is the answer.",
                analogy="It is like a family tree: you only know who is older if there is a line connecting them.",
                mistake="Assuming the person mentioned first or last is at the top.",
            ),
            Topic(
                "Position words",
                concept="Puzzles describe positions with a few fixed phrases. Translate each into a picture before solving.",
                explain=[
                    [
                        "**Immediately after / before**: the two are next to each other, in that order (a block)",
                        "**Before / after**: anywhere earlier or later, with any gap",
                        "**Next to / adjacent**: either order, no gap",
                        "**Not next to**: at least one place between them",
                    ],
                ],
                example=(
                    "In a row of 5, P is immediately after Q, and Q is in place 3. Where is P?",
                    "Immediately after means the very next place: P is in place 4.",
                ),
                tip="Treat 'immediately after' as one block of two that moves together.",
                remember=(
                    "Before = anywhere earlier. Immediately before = right next to it.",
                    "immediately کا مطلب ہے بالکل ساتھ، بیچ میں کوئی جگہ نہیں۔",
                ),
                analogy="An 'immediately after' pair is like a train engine and its first coach: they never separate.",
            ),
        ],
    ),
    Lesson(
        S,
        "Grouping and ordering puzzles",
        "The six-slot games, colour and grouping rules, and one-way networks, solved step by step.",
        [
            Topic(
                "Setting up the board",
                concept="Every puzzle becomes easy once it is drawn: the slots, the people and every rule in short symbols.",
                explain=[
                    "Draw the slots as numbered boxes: 1 2 3 4 5 6.",
                    [
                        "'R comes immediately after A' → write the block AR",
                        "'K is in slot 2 or 3' → write K = 2/3",
                        "'L and F are not next to each other' → write L ≠ next F",
                        "'D comes before A' → write D … A",
                    ],
                    "Place fixed positions first, then blocks, then the people with the fewest choices.",
                ],
                example=(
                    "Six speakers A–F use slots 1–6. B is immediately after A. C is in slot 5. D is before A. E is not in slot 1. If A is in slot 3, who could be in slot 1?",
                    "A = 3 so B = 4, and C = 5. Slots 1, 2 and 6 are left for D, E and F. D must be before A (1 or 2) and E cannot be 1. So slot 1 is D or F, never E.",
                ),
                tip=(
                    "Spend the first minute drawing; it saves five minutes of guessing.",
                    "پہلے پورا خاکہ بنائیں، پھر سوال حل کریں۔",
                ),
                remember="Fixed places first, blocks second, everyone else last.",
                analogy="It is like setting a dinner table: the fixed seats first, then the couples who must sit together.",
            ),
            Topic(
                "Answering the question types",
                concept="Each question asks for a different kind of truth, and each has its own fastest method.",
                explain=[
                    [
                        "**Must be true**: true in every possible arrangement",
                        "**Could be true**: true in at least one arrangement",
                        "**Cannot be true**: false in every arrangement",
                        "**If … (new condition)**: add the condition, redraw, then answer",
                    ],
                    "For 'could be true', build one valid arrangement and check the options against it. For 'must be true', look for a second arrangement that breaks an option.",
                ],
                example=(
                    "In the speakers puzzle above (A = 3), must F be in slot 6?",
                    "No. D = 1, E = 2, F = 6 works, but so does D = 1, E = 6, F = 2. F is not fixed.",
                ),
                tip="Eliminate options that break a rule before doing any deep thinking.",
                remember=(
                    "Must = every case. Could = one case is enough.",
                    "must ہر صورت میں، could کسی ایک صورت میں۔",
                ),
                analogy="'Could be' is finding one key that opens the lock; 'must be' is proving no key fails.",
            ),
            Topic(
                "Grouping, colouring and networks",
                concept="Some puzzles group things (colours, teams) or connect them (messages, roads) instead of putting them in a line.",
                explain=[
                    [
                        "**Colouring**: adjacent items cannot share a colour. Colour the item with the most neighbours first.",
                        "**Counts**: 'two white, two blue, two green' means count what is left after each placement.",
                        "**One-way networks**: draw arrows. A message can only travel along the arrows, so trace every path.",
                    ],
                ],
                example=(
                    "Messages go F → G, G → J, J → M and M → F only. How does a message get from G to F?",
                    "Follow the arrows: G → J → M → F. It must pass through J and M.",
                ),
                tip="For networks, draw the arrows once and answer every question from the same drawing.",
                remember="Count the leftovers after each step in counting puzzles.",
                analogy="A one-way network is a city of one-way streets: you may need a long route to reach a close place.",
            ),
        ],
    ),
    Lesson(
        S,
        "Arguments: assumptions, strengthen and weaken",
        "Finding the conclusion, the hidden assumption, and what makes an argument stronger or weaker.",
        [
            Topic(
                "Parts of an argument",
                concept="An argument gives reasons (premises) to support a claim (conclusion).",
                definition="**Conclusion**: the main claim. **Premise**: a reason given for it. **Assumption**: an unstated idea the argument needs.",
                explain=[
                    [
                        "Conclusion words: therefore, so, thus, hence, clearly",
                        "Premise words: because, since, as, given that",
                    ],
                    "Ask: 'What is the author trying to make me believe?' That is the conclusion.",
                ],
                example=(
                    "'The library is always crowded, so the city should build a second one.' What is the conclusion?",
                    "'The city should build a second library.' 'Always crowded' is the premise given for it.",
                ),
                tip=(
                    "Look for 'so' and 'therefore': the conclusion usually follows them.",
                    "therefore اور so کے بعد عموماً نتیجہ آتا ہے۔",
                ),
                remember="Premise = why. Conclusion = what.",
                analogy="The conclusion is a table top; the premises are its legs.",
            ),
            Topic(
                "Finding the assumption",
                concept="An assumption is the missing link the author takes for granted. Without it, the argument falls apart.",
                explain=[
                    "Use the negation test: turn the option into its opposite. If the argument then collapses, that option is the assumption.",
                ],
                example=(
                    "'Sana scored highest in the mock test, so she will top the final exam.' Which is assumed?",
                    "That the mock test predicts the final result. Negate it ('the mock test does not predict the final') and the argument fails.",
                ),
                tip=(
                    "Negate the option; if the argument breaks, you found the assumption.",
                    "آپشن کو الٹ دیں، دلیل ٹوٹ جائے تو وہی مفروضہ ہے۔",
                ),
                remember="An assumption is needed, not just helpful.",
                analogy="An assumption is a hidden brick in a wall: pull it out and the wall falls.",
            ),
            Topic(
                "Cause and effect: strengthen and weaken",
                concept="Many HAT arguments say 'A happened, then B happened, so A caused B'. The easiest attack is another cause.",
                explain=[
                    [
                        "**Weaken**: show another cause, show B happened without A, or show the data is not representative",
                        "**Strengthen**: rule out other causes, or show that more A gives more B",
                    ],
                    "Correlation (two things happening together) does not prove causation.",
                ],
                example=(
                    "Bookings at a hotel rose after a new software system was introduced, so the software caused the rise. Which weakens this?",
                    "'A large festival was held in the city during the same months.' It gives another cause for the rise in bookings.",
                ),
                tip="For a cause claim, first ask: what else could have caused this?",
                remember=(
                    "Together does not mean because.",
                    "ساتھ ہونا وجہ ہونا نہیں ہوتا۔",
                ),
                analogy="Ice cream sales and drowning both rise in summer, but ice cream does not cause drowning: the heat causes both.",
                mistake="Choosing an option that is only on the topic but does not touch the link between cause and effect.",
            ),
        ],
    ),
]
