from content.usat.builder import Lesson, Topic

LESSONS = [
    # ------------------------------------------------------------ Economics
    Lesson(
        "economics",
        "Economics basics: scarcity, utility and demand",
        "What economics studies, opportunity cost, utility and elasticity of demand.",
        [
            Topic(
                "Scarcity and opportunity cost",
                concept="Wants are unlimited but resources are limited, so every choice gives something up.",
                definition="**Opportunity cost**: the value of the next best alternative given up.",
                explain=[
                    [
                        "Economics studies how people use scarce resources to satisfy unlimited wants",
                        "**Microeconomics**: individual units such as a household or a firm",
                        "**Macroeconomics**: the whole economy, such as national income, inflation and growth",
                        "**Barter**: exchanging goods without money",
                    ],
                ],
                example=(
                    "You can spend an evening studying or working for Rs. 1,000. You study. What is the opportunity cost?",
                    "The Rs. 1,000 you could have earned: the next best alternative you gave up.",
                ),
                tip=(
                    "Micro = small units (one firm). Macro = the whole country.",
                    "مائیکرو ایک فرد یا فرم، میکرو پوری معیشت۔",
                ),
                remember="Opportunity cost is about the NEXT BEST option, not all the options.",
                analogy="Choosing one dish from a menu: the opportunity cost is the second dish you wanted most.",
            ),
            Topic(
                "Utility and demand",
                concept="Each extra unit of a good gives less extra satisfaction than the one before.",
                definition="**Marginal utility**: extra satisfaction from one more unit. **Utility**: satisfaction from consuming a good.",
                explain=[
                    [
                        "**Law of diminishing marginal utility**: marginal utility falls as you consume more",
                        "**Law of diminishing returns**: adding more of one input to fixed inputs gives smaller and smaller extra output",
                        "**Price elasticity of demand**: how much quantity demanded responds to a price change",
                        "**Veblen good**: demand rises as price rises because it shows status",
                    ],
                ],
                formula="Price elasticity = % change in quantity demanded ÷ % change in price",
                example=(
                    "The first glass of water on a hot day is wonderful, the fourth much less so. Which law is this?",
                    "The law of diminishing marginal utility.",
                ),
                tip=(
                    "'Marginal' always means 'one more unit'.",
                    "مارجنل کا مطلب ہے ایک اضافی اکائی۔",
                ),
                remember="Veblen = Very expensive is better (status goods).",
                analogy="Marginal utility is the extra happiness from each extra slice of pizza: the third slice is never as good as the first.",
            ),
        ],
    ),
    Lesson(
        "economics",
        "Costs, revenue, markets and money",
        "Fixed, variable, average, marginal and sunk costs, market structures and money terms.",
        [
            Topic(
                "Types of cost and revenue",
                concept="Some costs change with output and some do not; firms decide by looking at the next unit.",
                explain=[
                    [
                        "**Fixed cost**: does not change with output in the short run (rent)",
                        "**Variable cost**: changes directly with output (raw materials)",
                        "**Average cost**: total cost ÷ output",
                        "**Marginal cost**: cost of producing one more unit",
                        "**Sunk cost**: already spent and cannot be recovered",
                        "**Marginal revenue**: extra revenue from selling one more unit",
                    ],
                ],
                formula="Total cost = fixed + variable      Average cost = TC ÷ Q      MC = change in TC ÷ change in Q",
                example=(
                    "A factory pays Rs. 50,000 rent whether it makes 10 or 1,000 shirts. What type of cost is the rent?",
                    "A fixed cost, because it does not change with output.",
                ),
                tip=(
                    "Ask: if output becomes zero, do I still pay it? Yes → fixed. No → variable.",
                    "پیداوار صفر ہو کر بھی خرچ دینا پڑے تو وہ مقررہ لاگت ہے۔",
                ),
                remember="Sunk cost: money already sunk, like a stone in a lake. It should not affect future decisions.",
                analogy="Shop rent is fixed; the flour a baker uses for each extra loaf is variable.",
            ),
            Topic(
                "Market structures and money",
                concept="Markets are classified by the number of sellers and how similar the products are.",
                explain=[
                    [
                        "**Monopoly**: one seller, no close substitutes",
                        "**Oligopoly**: a few sellers",
                        "**Perfect competition**: many sellers of an identical product",
                        "**Demand deposits**: money in current accounts that can be withdrawn on demand",
                        "**Promissory note**: a written promise to pay a set sum at a future date",
                        "**Invoice**: a document from seller to buyer showing the amount due",
                    ],
                ],
                example=(
                    "A market with only a few sellers is called?",
                    "Oligopoly ('oligo' means few).",
                ),
                tip=(
                    "Mono = one, Oligo = few, Poly = many.",
                    "مونو ایک، اولیگو چند۔",
                ),
                remember="Promissory note = a PROMISE on paper to pay later.",
                analogy="A monopoly is the only well in a village: everyone must buy water from it.",
            ),
        ],
    ),
    # ------------------------------------------------------------ Accounting
    Lesson(
        "accounting",
        "Accounting equation and double entry",
        "Assets, liabilities, capital, and how debit and credit work.",
        [
            Topic(
                "The accounting equation",
                concept="Everything a business owns is financed either by its owner or by outsiders.",
                definition="**Assets**: what the business owns. **Liabilities**: what it owes to outsiders. **Capital**: the owner's claim.",
                explain=[
                    [
                        "**Debtors** owe money to the business: they are an asset",
                        "**Creditors** are owed money by the business (suppliers on credit): a liability",
                        "**Current assets**: cash, stock, debtors (turn into cash within a year)",
                        "**Drawings** (owner taking money out) are deducted from capital",
                        "Goods bought for resale are called **purchases**",
                    ],
                ],
                formula="Assets = Liabilities + Capital      Capital = Assets − Liabilities      Liabilities = Assets − Capital",
                example=(
                    "Assets are Rs. 500,000 and liabilities are Rs. 200,000. What is the capital?",
                    "Capital = Assets − Liabilities = Rs. 300,000.",
                ),
                tip=(
                    "Rearrange A = L + C for whatever the question asks; it is always the same equation.",
                    "ایک ہی مساوات کو ہر سوال کے لیے الٹ پلٹ کریں۔",
                ),
                remember="DEbtors DEpend on us (they owe us). CREDitors gave us CREDit (we owe them).",
                analogy="Assets are your house; liabilities are the loan from the bank; capital is the part you paid yourself.",
            ),
            Topic(
                "Debit and credit",
                concept="Every transaction affects at least two accounts, with equal debit and credit.",
                definition="**Double entry**: each transaction is recorded as a debit in one account and a credit in another.",
                explain=[
                    [
                        "Assets and expenses increase with a **debit**",
                        "Liabilities, capital and income increase with a **credit**",
                        "Goods purchased on credit: debit Purchases, credit the Creditor",
                        "Cash received from a debtor: debit Cash, credit the Debtor",
                    ],
                ],
                example=(
                    "When cash is received from a debtor, is the Cash account debited or credited?",
                    "Cash (an asset) increases, so it is debited. The debtor's account is credited.",
                ),
                tip=(
                    "Debit what comes in, credit what goes out.",
                    "جو آئے اسے ڈیبٹ، جو جائے اسے کریڈٹ کریں۔",
                ),
                remember="DEAD CLIC: Debits = Expenses, Assets, Drawings; Credits = Liabilities, Income, Capital.",
                analogy="Double entry is like a see-saw: every push down on one side lifts the other by the same amount.",
            ),
            Topic(
                "Books of original entry",
                concept="Transactions are first recorded in a book (journal) chosen by their type.",
                explain=[
                    [
                        "**Sales book**: credit sales of goods",
                        "**Purchases book**: credit purchases of goods",
                        "**Sales returns (returns inward) book**: goods returned by customers",
                        "**Purchases returns (returns outward) book**: goods returned to suppliers",
                        "**General journal**: everything else, e.g. buying machinery on credit",
                        "**Cash book**: all cash and bank transactions",
                    ],
                ],
                example=(
                    "Machinery is purchased on credit. Which book records it?",
                    "The general journal. The purchases book is only for goods bought for resale.",
                ),
                tip=(
                    "Only GOODS for resale go in the purchases and sales books.",
                    "خریداری بک میں صرف دوبارہ بیچنے والا مال لکھا جاتا ہے۔",
                ),
                remember="Returns INward = customers send goods IN to us.",
                analogy="The books are like separate drawers: sales in one, purchases in another, odd items in the general drawer.",
            ),
        ],
    ),
    # ------------------------------------------------------------ Commerce
    Lesson(
        "commerce",
        "Trade, commerce and business organisations",
        "Kinds of trade, aids to trade, and sole traders, partnerships and companies.",
        [
            Topic(
                "Kinds of trade and aids to trade",
                concept="Commerce is trade plus all the services that help trade happen.",
                definition="**Aids to trade**: services that support trade, such as banking, transport, warehousing, insurance and advertising.",
                explain=[
                    [
                        "**Home (internal) trade**: within a country",
                        "**Foreign trade**: between countries (import and export)",
                        "**Entrepot trade**: imported goods are re-exported",
                        "**Wholesale trade**: selling in bulk to retailers",
                        "**Retail trade**: selling in small quantities to consumers",
                        "**Industry**: production of goods, e.g. cars and textiles",
                    ],
                ],
                example=(
                    "Goods are imported to a port, stored and re-exported. What is this called?",
                    "Entrepot trade.",
                ),
                tip=(
                    "Industry makes, trade sells, aids to trade help.",
                    "صنعت بناتی ہے، تجارت بیچتی ہے۔",
                ),
                remember="Entrepot = Enter and Exit: goods come in, then go out again.",
                analogy="Trade is the car; banking, transport and insurance are the roads, fuel and seat belts.",
            ),
            Topic(
                "Forms of business organisation",
                concept="Businesses differ by who owns them, who carries the risk and how they are formed.",
                explain=[
                    [
                        "**Sole proprietor**: owned and run by one person; unlimited liability",
                        "**Partnership**: 2 or more partners; a partnership deed sets out the terms (capital, profit sharing, duties)",
                        "**Joint stock company**: owned by shareholders; limited liability is its main advantage",
                        "A company needs a **Memorandum of Association** (and Articles) to be formed",
                    ],
                ],
                example=(
                    "What is a main advantage of a joint stock company?",
                    "Limited liability: shareholders can lose only what they invested.",
                ),
                tip=(
                    "Limited liability is the key word for companies; unlimited liability for sole traders.",
                    "کمپنی کی سب سے بڑی خوبی محدود ذمہ داری ہے۔",
                ),
                remember="Memorandum = the company's birth certificate.",
                analogy="A sole trader is a one-person boat, a partnership a rowing team, a company a ship with many owners.",
            ),
        ],
    ),
]
