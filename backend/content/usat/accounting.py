"""One lesson for each Accounting topic, covering what content/mcqs/accounting asks."""

from content.builder import Lesson, Topic

LESSONS = [
    Lesson(
        "accounting",
        "Accounting concepts and principles",
        "The rules behind every entry: entity, cost, matching, prudence, and capital or revenue expenditure.",
        [
            Topic(
                "The basic concepts",
                concept="Accountants everywhere follow the same few ideas, so accounts can be trusted and compared.",
                explain=[
                    [
                        "**Business entity**: the business and its owner are separate, so private spending is drawings",
                        "**Money measurement**: only facts with a money value are recorded, not staff skill or loyalty",
                        "**Going concern**: the business is expected to continue, so assets are not shown at sale value",
                        "**Accounting period**: the life of the business is divided into years",
                        "**Cost**: an asset is recorded at the price paid, not at its market price",
                        "**Dual aspect**: every transaction has two sides; this is the base of double entry",
                    ],
                ],
                example=(
                    "The owner pays his child's school fee from the business bank account. Is it an expense?",
                    "No. By the entity concept it is a private payment, so it is recorded as drawings.",
                ),
                tip=("Look for the key word: owner → entity, continue → going concern, price paid → cost.", "سوال میں اہم لفظ تلاش کریں، وہی تصور بتا دیتا ہے۔"),
                remember="Loyal staff are valuable but not in the balance sheet: no money measure.",
            ),
            Topic(
                "Principles used when measuring profit",
                concept="Profit is right only if income and expenses are put in the correct year.",
                definition="**Matching**: expenses are set against the revenue they helped to earn, in the same period.",
                explain=[
                    [
                        "**Realisation**: revenue is earned when goods are sold, not when cash arrives",
                        "**Accrual basis**: record income when earned and expenses when they arise",
                        "**Prudence**: provide for expected losses, but do not record expected gains",
                        "**Consistency**: use the same method every year",
                        "**Materiality**: very small items may be treated simply",
                        "**Full disclosure**: tell the reader every important fact, such as a large court case",
                    ],
                ],
                example=(
                    "December rent is paid in January. Which month's expense is it?",
                    "December, because the building was used in December. At the year end it is an outstanding expense.",
                ),
                tip=("Stock at 'cost or net realisable value, whichever is lower' = prudence.", "ممکنہ نقصان درج کریں، ممکنہ نفع نہیں۔"),
                mistake="Treating the date of payment as the date of the expense. That is the cash basis, not the accrual basis.",
            ),
            Topic(
                "Assets, liabilities and the equation",
                concept="Whatever the business owns was financed by the owner or by outsiders.",
                analogy="The accounting equation is like a pair of scales: whatever you add on one side must be balanced on the other.",
                explain=[
                    [
                        "**Fixed assets**: used for years, such as machinery and vans",
                        "**Current assets**: cash, stock, debtors, prepaid expenses",
                        "**Intangible assets**: goodwill, patents, trademarks",
                        "**Current liabilities**: creditors, bank overdraft, outstanding expenses",
                        "**Contingent liability**: a possible debt that depends on a future event",
                    ],
                    "Each transaction changes at least two items, and the equation always stays in balance.",
                ],
                formula="Assets = Liabilities + Capital      Closing capital = Opening capital + Fresh capital + Profit − Drawings",
                example=(
                    "Opening capital Rs. 200,000, fresh capital Rs. 40,000, profit Rs. 60,000, drawings Rs. 25,000. Find closing capital.",
                    "200,000 + 40,000 + 60,000 − 25,000 = Rs. 275,000.",
                ),
                tip=("The use decides the type: a car is stock for a car dealer but a fixed asset for an office.", "اثاثے کی قسم اس کے استعمال سے طے ہوتی ہے۔"),
                remember="To find profit from capital: add back drawings, take away fresh capital.",
            ),
            Topic(
                "Capital and revenue expenditure",
                concept="Spending that gives benefit for years is an asset; spending used up quickly is an expense.",
                explain=[
                    [
                        "**Capital expenditure**: buying a machine, its freight and installation, adding a room",
                        "**Revenue expenditure**: repairs, wages, rent, fuel",
                    ],
                ],
                example=(
                    "Wages of Rs. 5,000 were paid to fit a new machine. Where do they go?",
                    "They are added to the cost of the machine, because it cannot work until it is fitted.",
                ),
                mistake="Charging capital expenditure as an expense: profit and assets both become too low.",
            ),
        ],
    ),
    Lesson(
        "accounting",
        "Journal, ledger and special books",
        "Rules of debit and credit, common entries, discounts, cash book and petty cash.",
        [
            Topic(
                "Three types of account",
                concept="Decide the type of account first; the rule then tells you which side to use.",
                explain=[
                    [
                        "**Personal** (persons, firms, banks): debit the receiver, credit the giver",
                        "**Real** (assets): debit what comes in, credit what goes out",
                        "**Nominal** (expenses and incomes): debit expenses and losses, credit incomes and gains",
                    ],
                    "Outstanding salaries is a **representative personal** account, since it stands for the employees who must be paid.",
                ],
                example=(
                    "Salaries are paid by cheque. Give the entry.",
                    "Salaries is an expense: debit it. Money leaves the bank: credit Bank.",
                ),
                tip=("Assets, expenses and drawings normally have debit balances; liabilities, capital and income have credit balances.", "اثاثے اور اخراجات ڈیبٹ، واجبات اور آمدنی کریڈٹ۔"),
            ),
            Topic(
                "From journal to ledger",
                concept="The journal records by date; the ledger collects by account.",
                analogy="The journal is like a daily diary, and the ledger is like a cupboard with a separate drawer for each account.",
                definition="**Posting**: carrying each entry from the journal to its account in the ledger.",
                explain=[
                    [
                        "**Narration**: the short explanation under a journal entry",
                        "**L.F.** (ledger folio): the page number of the ledger",
                        "**Compound entry**: more than one debit or credit in one entry",
                        "**Contra entry**: appears on both sides of the cash book, such as cash deposited in the bank",
                        "**Opening entry**: brings forward last year's balances",
                    ],
                ],
                formula="Journal → Ledger → Trial balance → Final accounts",
                example=(
                    "Receipts are Rs. 68,000 and payments Rs. 31,000. What is the cash balance?",
                    "68,000 − 31,000 = Rs. 37,000, a debit balance.",
                ),
                remember="A cash account can never have a credit balance: you cannot pay out more cash than you have.",
            ),
            Topic(
                "Entries students often get wrong",
                concept="Ask two questions: what came in, and who or what gave it?",
                explain=[
                    [
                        "Owner takes goods: debit **Drawings**, credit **Purchases**",
                        "Machinery on credit: debit **Machinery**, credit the **supplier** (not Purchases)",
                        "Debt cannot be collected: debit **Bad Debts**, credit the **debtor**",
                        "Bad debt recovered later: credit **Bad Debts Recovered**, not the debtor",
                        "Goods lost by fire: debit **Loss by Fire**, credit **Purchases**",
                        "Customer's cheque dishonoured: debit the **customer**, credit **Bank**",
                    ],
                ],
                example=(
                    "A debtor of Rs. 10,000 pays Rs. 9,800 in full settlement. Give the entry.",
                    "Debit Cash 9,800 and Discount Allowed 200; credit the debtor 10,000.",
                ),
                mistake="Using the Sales account when goods are given away or taken by the owner. Nothing was sold, so credit Purchases.",
            ),
            Topic(
                "Discounts, day books and petty cash",
                concept="Trade discount is never recorded; cash discount always is.",
                explain=[
                    [
                        "**Trade discount**: off the list price, for bulk buying",
                        "**Cash discount**: off the invoice price, for early payment",
                        "**Purchases and sales day books**: only goods bought or sold on credit",
                        "**Returns inward**: goods customers send back. **Returns outward**: goods we send back",
                        "**Imprest system**: the petty cashier is given back exactly what was spent",
                    ],
                ],
                formula="Invoice price = List price − Trade discount      Cash received = Invoice price − Cash discount",
                example=(
                    "List price Rs. 50,000, trade discount 10%, cash discount 2%. How much is received on early payment?",
                    "Invoice = 45,000. Cash discount = 900. Cash received = Rs. 44,100.",
                ),
                mistake="Adding the two rates and taking 12% off. The second discount applies to the smaller amount.",
            ),
        ],
    ),
    Lesson(
        "accounting",
        "Trial balance and errors",
        "What a trial balance proves, the types of error, and how suspense accounts work.",
        [
            Topic(
                "Purpose of the trial balance",
                concept="If every debit has an equal credit, the totals of all balances must agree.",
                definition="**Trial balance**: a list of all ledger balances on a certain date. It is a statement, not an account.",
                explain=[
                    [
                        "**Debit column**: assets, expenses, losses, drawings, purchases, sales returns",
                        "**Credit column**: liabilities, capital, income, sales, purchases returns, provisions",
                        "Closing stock is usually not in it, because stock is valued after the accounts are balanced",
                    ],
                ],
                example=(
                    "Debit balances total Rs. 172,000. Sales are Rs. 95,000 and creditors Rs. 17,000. Find the capital.",
                    "Credits must also total 172,000, so capital = 172,000 − 95,000 − 17,000 = Rs. 60,000.",
                ),
                remember="Agreement shows equal totals. It does not prove that there are no errors.",
            ),
            Topic(
                "Errors the trial balance does not show",
                concept="If the debit and credit are wrong by the same amount, the totals still agree.",
                analogy="A trial balance is like counting the shoes of a family: an even number does not prove that every pair matches.",
                explain=[
                    [
                        "**Omission**: the transaction was left out completely",
                        "**Commission**: right side and amount, but the wrong person's account",
                        "**Principle**: an asset treated as an expense, or the opposite",
                        "**Original entry**: a wrong amount written in the first book",
                        "**Compensating**: two separate errors cancel each other",
                    ],
                ],
                example=(
                    "Furniture bought was debited to Purchases. What type of error is it?",
                    "An error of principle: a fixed asset was treated as goods for resale.",
                ),
                tip=("Wrong person = commission. Wrong type of account = principle.", "غلط شخص: کمیشن، غلط قسم کا کھاتہ: پرنسپل۔"),
            ),
            Topic(
                "Suspense account and correction",
                concept="One-sided errors make the totals differ; the difference waits in the Suspense account.",
                explain=[
                    [
                        "Put the difference on the **smaller** side",
                        "Posting to the wrong side gives a difference of **twice** the amount",
                        "A difference divisible by **9** suggests that two digits were interchanged",
                        "Use Suspense only to correct one-sided errors",
                    ],
                ],
                example=(
                    "Rent of Rs. 450 was posted to the credit side of the Rent account. What is the difference?",
                    "Debits are 450 short and credits 450 too high, so the difference is Rs. 900.",
                ),
                mistake="Using Suspense to correct an error of principle. That error never upset the totals.",
            ),
        ],
    ),
    Lesson(
        "accounting",
        "Final accounts, adjustments and ratios",
        "Gross and net profit, year-end adjustments, the balance sheet and simple ratios.",
        [
            Topic(
                "Gross profit and net profit",
                concept="Gross profit looks at goods only; net profit is what remains after all other expenses.",
                explain=[
                    [
                        "**Trading account**: sales, opening stock, purchases, carriage inward, closing stock",
                        "**Profit and loss account**: rent, salaries, advertising, carriage outward, discounts, other incomes",
                    ],
                ],
                formula="Cost of goods sold = Opening stock + Net purchases + Carriage inward − Closing stock      Gross profit = Net sales − Cost of goods sold      Net profit = Gross profit + Other incomes − Indirect expenses",
                example=(
                    "Net sales Rs. 240,000, cost of goods sold Rs. 170,000, expenses Rs. 45,000. Find the net profit.",
                    "Gross profit = 70,000. Net profit = 70,000 − 45,000 = Rs. 25,000.",
                ),
                tip=("Carriage INward goes IN the trading account; carriage OUTward goes out to profit and loss.", "کیرج ان ورڈ ٹریڈنگ میں، کیرج آؤٹ ورڈ نفع نقصان میں۔"),
                remember="Closing stock too high → profit too high. Opening stock too high → profit too low.",
            ),
            Topic(
                "Year-end adjustments",
                concept="An adjustment outside the trial balance always has two effects.",
                explain=[
                    [
                        "**Outstanding expense**: add to the expense; show as a liability",
                        "**Prepaid expense**: deduct from the expense; show as an asset",
                        "**Accrued income**: add to the income; show as an asset",
                        "**Income received in advance**: deduct from the income; show as a liability",
                        "**Closing stock**: credit the trading account; show as an asset",
                    ],
                ],
                example=(
                    "Salaries paid Rs. 44,000, outstanding Rs. 6,000, paid in advance Rs. 2,000. What is this year's expense?",
                    "44,000 + 6,000 − 2,000 = Rs. 48,000.",
                ),
                note="If an adjustment is already inside the trial balance, it has only one effect left. Closing stock then goes only to the balance sheet.",
            ),
            Topic(
                "Bad debts and provision",
                concept="Debtors are shown at the amount we really expect to collect.",
                explain=[["Write off debts that are certainly lost", "Then calculate the provision on the debtors that remain", "Deduct the provision from debtors in the balance sheet"]],
                formula="Provision = (Debtors − Bad debts written off) × Rate",
                example=(
                    "Debtors Rs. 80,000, bad debts Rs. 5,000, provision 4%. Find net debtors.",
                    "80,000 − 5,000 = 75,000. Provision = 3,000. Net debtors = Rs. 72,000.",
                ),
                mistake="Taking the percentage on the original total, before the bad debts are removed.",
            ),
            Topic(
                "Balance sheet and ratios",
                concept="The balance sheet is a photograph of the business on one date; ratios help to read it.",
                explain=[
                    [
                        "**Working capital** = current assets − current liabilities",
                        "**Current ratio** tests the ability to pay short-term debts",
                        "**Quick ratio** leaves out stock, because stock must first be sold",
                        "**Stock turnover** shows how fast goods are sold",
                    ],
                ],
                formula="Current ratio = Current assets ÷ Current liabilities      Quick ratio = (Current assets − Stock) ÷ Current liabilities      Stock turnover = Cost of goods sold ÷ Average stock",
                example=(
                    "Cash Rs. 20,000, debtors Rs. 40,000, stock Rs. 50,000, current liabilities Rs. 40,000. Find the quick ratio.",
                    "(20,000 + 40,000) ÷ 40,000 = 1.5 : 1.",
                ),
                analogy="Profit and loss is a video of the whole year; the balance sheet is a photo of its last day.",
            ),
        ],
    ),
    Lesson(
        "accounting",
        "Depreciation",
        "Why assets lose value, the two main methods, and profit or loss when an asset is sold.",
        [
            Topic(
                "Meaning and causes",
                concept="An asset helps for many years, so its cost is shared among those years.",
                analogy="Depreciation is like a prepaid bus card: you pay once, but the value is used up trip by trip.",
                definition="**Depreciation**: the gradual fall in the value of a fixed asset through use, time or becoming outdated.",
                explain=[
                    [
                        "**Wear and tear**: loss through use",
                        "**Obsolescence**: a better model or a change in demand",
                        "**Depletion**: used for mines and oil wells",
                        "**Amortisation**: used for intangible assets such as patents",
                        "Land is normally not depreciated",
                    ],
                    "Depreciation reduces profit, but no cash is paid when it is recorded.",
                ],
                remember="No depreciation charged → profit too high and assets too high.",
            ),
            Topic(
                "Straight line method",
                concept="The same amount is charged every year.",
                formula="Yearly depreciation = (Cost − Scrap value) ÷ Useful life",
                example=(
                    "A machine costs Rs. 110,000, plus Rs. 10,000 for freight and installation. Scrap value is Rs. 20,000 and life 5 years.",
                    "Total cost = 120,000. Depreciation = (120,000 − 20,000) ÷ 5 = Rs. 20,000 a year.",
                ),
                mistake="Forgetting to add freight and installation to the cost, or forgetting to deduct the scrap value.",
            ),
            Topic(
                "Reducing balance method",
                concept="A fixed percentage is taken from the book value, so the charge falls every year.",
                formula="Depreciation = Book value at the start of the year × Rate",
                explain=["It suits machines and vehicles: depreciation falls while repairs rise, so the total cost stays fairly even."],
                example=(
                    "A machine of Rs. 100,000 is depreciated at 10%. Find its book value after two years.",
                    "Year 1: 10,000, leaving 90,000. Year 2: 9,000, leaving Rs. 81,000.",
                ),
                tip=("Shortcut: multiply by 0.9 for each year at 10%, or by 0.8 at 20%.", "ہر سال باقی قیمت پر فیصد نکالیں، اصل قیمت پر نہیں۔"),
                remember="Under this method the book value never becomes exactly zero.",
            ),
            Topic(
                "Selling an asset",
                concept="Compare the selling price with the book value, not with the original cost.",
                formula="Book value = Cost − Accumulated depreciation      Profit or loss = Selling price − Book value",
                example=(
                    "Cost Rs. 100,000, depreciated Rs. 10,000 a year for 3 years, then sold for Rs. 76,000.",
                    "Book value = 70,000. Profit = 76,000 − 70,000 = Rs. 6,000.",
                ),
                mistake="Calling it a loss because the price is below the original cost.",
            ),
        ],
    ),
    Lesson(
        "accounting",
        "Bank reconciliation",
        "Why the cash book and pass book differ, and how to move from one balance to the other.",
        [
            Topic(
                "Two records of the same money",
                concept="The business writes the cash book and the bank writes the pass book; one is often ahead of the other.",
                remember="A difference between the two balances is usually a matter of timing, not of theft.",
                analogy="You and a friend both write down what you lend each other. If the two lists differ, one of you has not written something yet.",
                explain=[
                    [
                        "Money in the bank: **debit** balance in the cash book, **credit** balance in the pass book",
                        "Overdraft: **credit** balance in the cash book, **debit** balance in the pass book",
                        "The statement is prepared by the customer, not by the bank",
                    ],
                ],
                tip=("The bank writes from its own side: your money is the bank's debt.", "آپ کی رقم بینک کے لیے قرض ہے، اس لیے پاس بک میں کریڈٹ۔"),
            ),
            Topic(
                "Causes of difference",
                concept="Some items are known first to the business, others first to the bank.",
                explain=[
                    [
                        "**Unpresented cheques**: we issued them, the bank has not paid yet → pass book is higher",
                        "**Uncollected cheques**: we deposited them, the bank has not collected yet → pass book is lower",
                        "**Bank charges, standing orders, dishonoured cheques**: known first to the bank → pass book is lower",
                        "**Interest allowed, direct deposits**: known first to the bank → pass book is higher",
                    ],
                    "The first two are only timing differences and need no entry. The others must be entered in our cash book.",
                ],
            ),
            Topic(
                "Preparing the statement",
                concept="Start from one balance, then add or deduct each item to reach the other.",
                formula="Pass book = Cash book + Unpresented − Uncollected − Bank charges + Interest allowed",
                example=(
                    "Cash book Rs. 40,000, unpresented cheques Rs. 6,000, uncollected cheques Rs. 4,000, bank charges Rs. 200, interest Rs. 500.",
                    "40,000 + 6,000 − 4,000 − 200 + 500 = Rs. 42,300.",
                ),
                tip=("For each item ask: does this make the bank's figure higher or lower?", "ہر رقم پر پوچھیں: بینک کا بیلنس زیادہ ہو گا یا کم؟"),
                mistake="Using the same signs when starting from the pass book or from an overdraft. In both cases every sign is reversed.",
            ),
        ],
    ),
    Lesson(
        "accounting",
        "Partnership accounts",
        "Sharing profit, the Partnership Act rules, goodwill, and changes in partners.",
        [
            Topic(
                "Rules when there is no agreement",
                concept="A partnership deed decides everything. If it is silent, the Partnership Act, 1932 applies.",
                explain=[
                    [
                        "Profits and losses are shared **equally**",
                        "**No** interest on capital",
                        "**No** salary to any partner",
                        "A partner's **loan** to the firm earns **6%** a year",
                        "Partners' liability is **unlimited**",
                    ],
                ],
                example=(
                    "A invested Rs. 300,000 and B Rs. 100,000, with no agreement. Profit is Rs. 80,000. What is A's share?",
                    "Rs. 40,000. Without an agreement profit is shared equally, whatever the capitals.",
                ),
                remember="6% is for loans, never for capital.",
            ),
            Topic(
                "Dividing the profit",
                concept="Net profit first covers salary and interest due to partners; the rest is shared in the agreed ratio.",
                analogy="Dividing the profit is like sharing the catch of a fishing trip: the shares are agreed before the boat leaves.",
                explain=[
                    [
                        "This is done in the **profit and loss appropriation account**",
                        "**Fixed capital method**: yearly items go to a separate current account",
                        "**Fluctuating method**: all items go to the capital account",
                        "Interest on a partner's **loan** is an ordinary expense, not a division of profit",
                    ],
                ],
                formula="Share = Profit × Partner's parts ÷ Total parts      Interest on equal mid-month drawings = Total drawings × Rate × 6/12",
                example=(
                    "Profit Rs. 100,000 is shared 3 : 2. Find each share.",
                    "One part = 100,000 ÷ 5 = 20,000. The shares are Rs. 60,000 and Rs. 40,000.",
                ),
            ),
            Topic(
                "Goodwill",
                concept="Goodwill is the value of a good name that brings in more profit.",
                definition="**Super profit**: average profit less the normal profit on the same capital.",
                formula="Goodwill = Average profit × Years' purchase      or      Goodwill = Super profit × Years' purchase",
                example=(
                    "Capital Rs. 500,000, normal return 10%, average profit Rs. 70,000. Find goodwill at 3 years' purchase of super profit.",
                    "Normal profit = 50,000. Super profit = 20,000. Goodwill = 20,000 × 3 = Rs. 60,000.",
                ),
            ),
            Topic(
                "Admission, retirement and dissolution",
                concept="Gains and losses belong to those who were partners when they took place.",
                explain=[
                    [
                        "**Admission**: revaluation profit and old reserves go to the old partners in the old ratio",
                        "**Sacrificing ratio** (admission) = old share − new share",
                        "**Gaining ratio** (retirement) = new share − old share",
                        "**Dissolution**: the business closes; a realisation account is opened",
                        "Order of payment: outside creditors, partners' loans, partners' capitals, then any surplus",
                    ],
                ],
                example=(
                    "A's share falls from 3/5 to 4/10 when C joins. What does A sacrifice?",
                    "3/5 − 4/10 = 6/10 − 4/10 = 1/5.",
                ),
                tip=("New partner: Revaluation account. Closing the firm: Realisation account.", "نیا شراکت دار: ری ویلیوایشن، فرم بند: ریئلائزیشن۔"),
            ),
        ],
    ),
]
