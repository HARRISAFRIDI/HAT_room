"""Category definitions shared by seeding and full mock validation."""

HAT_CATEGORIES = [
    (
        "HAT-I",
        "HAT-ENGINEERING (MS, MPhil, PhD)",
        ["Engineering and Technology", "Computer Science", "Mathematics", "Statistics", "Physics"],
        (30, 30, 40),
    ),
    (
        "HAT-II",
        "HAT-MANAGEMENT SCIENCES (MS, MPhil, PhD)",
        ["Management Sciences", "Business Education"],
        (30, 40, 30),
    ),
    (
        "HAT-III",
        "HAT-ARTS AND HUMANITIES (MS, MPhil, PhD)",
        ["Arts and Humanities", "Social Sciences", "Psychology (Clinical and Applied)", "Law"],
        (40, 35, 25),
    ),
    (
        "HAT-IV",
        "HAT-MEDICAL (MS, MPhil, PhD)",
        [
            "Agriculture and Veterinary Sciences",
            "Biological and Medical Sciences",
            "Physical Sciences",
            "Education",
            "Media and Mass Communication",
        ],
        (40, 30, 30),
    ),
    ("HAT-GENERAL", "HAT-GENERAL (MS, MPhil, PhD)", ["Religious Studies (Madrassa graduates)"], (40, 30, 30)),
]

USAT_CATEGORIES = [
    ("USAT-E", "USAT-E (Engineering)", [("physics", 10), ("chemistry", 10), ("mathematics", 10)]),
    ("USAT-M", "USAT-M (Medical)", [("physics", 8), ("chemistry", 8), ("biology", 14)]),
    (
        "USAT-CS",
        "USAT-CS (Computer Science)",
        [("physics", 8), ("computer-science", 14), ("mathematics", 8)],
    ),
    (
        "USAT-GS",
        "USAT-GS (General Science)",
        [("mathematics", 10), ("statistics", 10), ("economics", 10)],
    ),
    ("USAT-COM", "USAT-COM (Commerce)", [("accounting", 10), ("commerce", 10), ("economics", 10)]),
    (
        "USAT-A",
        "USAT-A (Arts & Humanities)",
        [("islamiat-ethics", 10), ("pakistan-studies", 10), ("general-knowledge", 10)],
    ),
]
