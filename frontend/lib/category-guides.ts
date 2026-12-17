// Public guide pages for each HAT and USAT category. Section sizes and topics mirror
// the official structure seeded in backend/scripts/seed.py.

export interface GuideSectionInfo {
  name: string;
  mcqs: number;
  topics: string[];
}

export interface CategoryGuide {
  slug: string;
  exam: "HAT" | "USAT";
  code: string;
  name: string;
  /** Who sits this category, in one sentence. */
  who: string;
  disciplines: string[];
  sections: GuideSectionInfo[];
  tips: string[];
}

const T = {
  verbal: ["Vocabulary", "Synonyms", "Antonyms", "Sentence completion", "Reading comprehension", "Grammar", "Analogies"],
  analytical: ["Logical puzzles", "Seating and arrangements", "Ordering", "Conditions", "Statements and arguments", "Deductions"],
  quantitative: ["Arithmetic", "Percentages", "Ratios", "Algebra", "Equations", "Geometry", "Probability", "Statistics", "Word problems"],
  physics: ["Measurements", "Kinematics", "Dynamics", "Work, energy and power", "Circular motion", "Waves and oscillations", "Thermodynamics", "Electrostatics", "Current electricity", "Magnetism", "Optics", "Modern physics"],
  chemistry: ["Atomic structure", "Chemical bonding", "States of matter", "Stoichiometry", "Thermochemistry", "Chemical equilibrium", "Acids, bases and salts", "Electrochemistry", "Periodic table", "Organic chemistry"],
  mathematics: ["Algebra", "Functions and graphs", "Trigonometry", "Coordinate geometry", "Calculus", "Matrices and determinants", "Sequences and series", "Permutations and combinations"],
  biology: ["Cell biology", "Biomolecules", "Enzymes", "Genetics", "Evolution", "Human physiology", "Plant biology", "Ecology", "Microbiology"],
  cs: ["Computer fundamentals", "Number systems", "Programming concepts", "Data structures", "Algorithms", "Databases", "Networking", "Operating systems", "Digital logic"],
  statistics: ["Descriptive statistics", "Probability", "Probability distributions", "Sampling", "Correlation and regression", "Hypothesis testing"],
  economics: ["Basic concepts", "Demand and supply", "Market structures", "National income", "Money and banking", "Public finance", "International trade", "Economy of Pakistan"],
  accounting: ["Accounting principles", "Journal and ledger", "Trial balance", "Financial statements", "Depreciation", "Bank reconciliation", "Partnership accounts"],
  commerce: ["Business organisation", "Trade", "Banking", "Insurance", "Marketing", "Business communication"],
  islamiat: ["Quran and Hadith", "Pillars of Islam", "Seerah", "Islamic history", "Ethics and morality"],
  pakStudies: ["Pakistan Movement", "Constitutional history", "Geography of Pakistan", "Economy of Pakistan", "Foreign policy", "Culture and society"],
  gk: ["Current affairs", "World geography", "Science and technology", "International organisations", "Sports", "Famous personalities"],
};

function hat(v: number, a: number, q: number): GuideSectionInfo[] {
  return [
    { name: "Verbal Reasoning (English)", mcqs: v, topics: T.verbal },
    { name: "Analytical Reasoning", mcqs: a, topics: T.analytical },
    { name: "Quantitative Reasoning", mcqs: q, topics: T.quantitative },
  ];
}

function usat(subjects: [string, number, string[]][]): GuideSectionInfo[] {
  return [
    { name: "Verbal Reasoning (English)", mcqs: 20, topics: T.verbal },
    { name: "Quantitative Reasoning (Mathematics)", mcqs: 25, topics: T.quantitative },
    ...subjects.map(([name, mcqs, topics]) => ({ name, mcqs, topics })),
  ];
}

export const CATEGORY_GUIDES: CategoryGuide[] = [
  {
    slug: "hat-1",
    exam: "HAT",
    code: "HAT-I",
    name: "HAT-I (Engineering)",
    who: "Students applying for MS, MPhil or PhD in engineering, computer science, mathematics, statistics or physics.",
    disciplines: ["Engineering and Technology", "Computer Science", "Mathematics", "Statistics", "Physics"],
    sections: hat(30, 30, 40),
    tips: [
      "Quantitative Reasoning is the largest section (40 MCQs): practise percentages, ratios, algebra and word problems until they are quick.",
      "Analytical Reasoning has 30 MCQs: learn a method for seating, ordering and condition puzzles and draw a small table for each one.",
      "Do not ignore English: 30 Verbal MCQs, so revise vocabulary, analogies and reading passages every day.",
    ],
  },
  {
    slug: "hat-2",
    exam: "HAT",
    code: "HAT-II",
    name: "HAT-II (Management Sciences)",
    who: "Students applying for MS, MPhil or PhD in management sciences and business education.",
    disciplines: ["Management Sciences", "Business Education"],
    sections: hat(30, 40, 30),
    tips: [
      "Analytical Reasoning is the largest section (40 MCQs): practise argument questions (weaken, strengthen, assumption) and logic puzzles.",
      "Quantitative has 30 MCQs: focus on percentages, profit and loss, ratios and data interpretation.",
      "Verbal has 30 MCQs: revise vocabulary and read one passage a day.",
    ],
  },
  {
    slug: "hat-3",
    exam: "HAT",
    code: "HAT-III",
    name: "HAT-III (Arts and Humanities)",
    who: "Students applying for MS, MPhil or PhD in arts and humanities, social sciences, psychology or law.",
    disciplines: ["Arts and Humanities", "Social Sciences", "Psychology", "Law"],
    sections: hat(40, 35, 25),
    tips: [
      "Verbal Reasoning is the largest section (40 MCQs): build vocabulary daily and practise reading comprehension under time.",
      "Analytical Reasoning has 35 MCQs: learn how to read arguments and solve ordering and condition puzzles.",
      "Quantitative has only 25 MCQs: cover the basics (arithmetic, percentages, simple algebra) well rather than everything.",
    ],
  },
  {
    slug: "hat-4",
    exam: "HAT",
    code: "HAT-IV",
    name: "HAT-IV (Medical and Biological Sciences)",
    who: "Students applying for MS, MPhil or PhD in agriculture and veterinary, biological and medical sciences, physical sciences, education or media.",
    disciplines: ["Agriculture and Veterinary Sciences", "Biological and Medical Sciences", "Physical Sciences", "Education", "Media and Mass Communication"],
    sections: hat(40, 30, 30),
    tips: [
      "Verbal Reasoning is the largest section (40 MCQs): vocabulary, analogies and reading passages decide your score.",
      "Analytical and Quantitative have 30 MCQs each: practise both evenly, a little every day.",
      "Sit a full mock every week to learn to finish 100 MCQs in 120 minutes.",
    ],
  },
  {
    slug: "hat-general",
    exam: "HAT",
    code: "HAT-General",
    name: "HAT-General (Religious Studies)",
    who: "Madrassa graduates applying for MS, MPhil or PhD in religious studies.",
    disciplines: ["Religious Studies (Madrassa graduates)"],
    sections: hat(40, 30, 30),
    tips: [
      "Verbal Reasoning (English) is the largest section (40 MCQs): learn common words, synonyms and antonyms every day.",
      "Analytical and Quantitative have 30 MCQs each: start with the basics and build speed with short practice sessions.",
      "Read the worked solution after every question you get wrong.",
    ],
  },
  {
    slug: "usat-e",
    exam: "USAT",
    code: "USAT-E",
    name: "USAT-E (Engineering)",
    who: "FSc pre-engineering (or A-level) students applying for BS engineering and technology programmes.",
    disciplines: ["Engineering", "Technology"],
    sections: usat([
      ["Physics", 10, T.physics],
      ["Chemistry", 10, T.chemistry],
      ["Mathematics", 10, T.mathematics],
    ]),
    tips: [
      "Quantitative Reasoning (25 MCQs) and Mathematics (10) together are a big part of the paper: practise maths daily.",
      "Physics and Chemistry have 10 MCQs each: revise formulas and key definitions from your FSc books.",
      "Practise the two essays too: they are part of the test.",
    ],
  },
  {
    slug: "usat-m",
    exam: "USAT",
    code: "USAT-M",
    name: "USAT-M (Medical)",
    who: "FSc pre-medical (or A-level) students applying for BS programmes in medical and biological sciences.",
    disciplines: ["Medical", "Biological Sciences"],
    sections: usat([
      ["Physics", 8, T.physics],
      ["Chemistry", 8, T.chemistry],
      ["Biology", 14, T.biology],
    ]),
    tips: [
      "Biology is the largest subject (14 MCQs): revise cell biology, genetics and human physiology first.",
      "Quantitative Reasoning has 25 MCQs: do not skip maths just because you are pre-medical.",
      "Practise the two essays: plan for 2 minutes, then write clear paragraphs.",
    ],
  },
  {
    slug: "usat-cs",
    exam: "USAT",
    code: "USAT-CS",
    name: "USAT-CS (Computer Science)",
    who: "ICS (or A-level) students applying for BS computer science, software engineering, IT and related programmes.",
    disciplines: ["Computer Science", "Software Engineering", "Information Technology"],
    sections: usat([
      ["Physics", 8, T.physics],
      ["Computer Science", 14, T.cs],
      ["Mathematics", 8, T.mathematics],
    ]),
    tips: [
      "Computer Science is the largest subject (14 MCQs): revise number systems, programming concepts and databases.",
      "Quantitative Reasoning (25) plus Mathematics (8) means maths matters a lot: practise every day.",
      "Practise the essays: they are marked separately from the MCQs.",
    ],
  },
  {
    slug: "usat-gs",
    exam: "USAT",
    code: "USAT-GS",
    name: "USAT-GS (General Science)",
    who: "General science (or A-level) students applying for BS programmes in mathematics, statistics, economics and related fields.",
    disciplines: ["Mathematics", "Statistics", "Economics"],
    sections: usat([
      ["Mathematics", 10, T.mathematics],
      ["Statistics", 10, T.statistics],
      ["Economics", 10, T.economics],
    ]),
    tips: [
      "Mathematics, Statistics and Economics have 10 MCQs each: spread your time evenly.",
      "Quantitative Reasoning (25 MCQs) overlaps with your maths and statistics, so practise them together.",
      "Practise the two essays with the real 40-minute timer.",
    ],
  },
  {
    slug: "usat-com",
    exam: "USAT",
    code: "USAT-COM",
    name: "USAT-COM (Commerce)",
    who: "ICom (or A-level) students applying for BS commerce, accounting, business and related programmes.",
    disciplines: ["Commerce", "Accounting", "Business"],
    sections: usat([
      ["Accounting", 10, T.accounting],
      ["Commerce", 10, T.commerce],
      ["Economics", 10, T.economics],
    ]),
    tips: [
      "Accounting, Commerce and Economics have 10 MCQs each: revise definitions and the format of financial statements.",
      "Quantitative Reasoning has 25 MCQs: practise percentages, profit and loss and ratios.",
      "Practise the essays: clear structure matters more than long sentences.",
    ],
  },
  {
    slug: "usat-a",
    exam: "USAT",
    code: "USAT-A",
    name: "USAT-A (Arts and Humanities)",
    who: "FA (or A-level) students applying for BS programmes in arts, humanities and social sciences.",
    disciplines: ["Arts", "Humanities", "Social Sciences"],
    sections: usat([
      ["Islamiat / Ethics", 10, T.islamiat],
      ["Pakistan Studies", 10, T.pakStudies],
      ["General Knowledge", 10, T.gk],
    ]),
    tips: [
      "Islamiat/Ethics, Pakistan Studies and General Knowledge have 10 MCQs each: make short notes for dates and facts.",
      "Read the news for current affairs: it helps with General Knowledge.",
      "Quantitative Reasoning has 25 MCQs: practise the basics every day, because it is the largest section.",
    ],
  },
];

export const guideBySlug = (slug: string) => CATEGORY_GUIDES.find((g) => g.slug === slug);
export const guidesFor = (exam: "HAT" | "USAT") => CATEGORY_GUIDES.filter((g) => g.exam === exam);
