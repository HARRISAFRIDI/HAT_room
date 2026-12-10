from content.usat.builder import Lesson, Topic

LESSONS = [
    # ------------------------------------------------------------ Islamiat / Ethics
    Lesson(
        "islamiat-ethics",
        "Pillars of Islam and worship",
        "Salah, Zakat, fasting and Hajj, with the numbers and dates USAT asks.",
        [
            Topic(
                "The five pillars",
                concept="Islam rests on five pillars: Shahadah, Salah, Zakat, Sawm and Hajj.",
                definition="**Fard**: obligatory. There are five fard prayers every day.",
                explain=[
                    [
                        "Fasting in Ramzan became obligatory in 2 AH",
                        "Hajj is performed in Dhul Hijjah; Eid-ul-Adha is on 10 Dhul Hijjah",
                        "Sadaqat-ul-Fitr is paid before the Eid-ul-Fitr prayer",
                    ],
                ],
                example=(
                    "How many obligatory (fard) prayers are there in a day?",
                    "Five: Fajr, Zuhr, Asr, Maghrib and Isha.",
                ),
                tip=(
                    "Link each date to its month: Ramzan → fasting, Dhul Hijjah → Hajj and Eid-ul-Adha.",
                    "ہر عبادت کو اس کے مہینے کے ساتھ یاد کریں۔",
                ),
                remember="Fitrana goes before the Eid prayer, so the poor can also celebrate Eid.",
                analogy="The five pillars hold up Islam the way pillars hold up a building's roof.",
            ),
            Topic(
                "Zakat",
                concept="Zakat purifies wealth: a fixed share of savings given each year to those entitled to it.",
                definition="**Nisab**: the minimum wealth on which Zakat becomes due: 7.5 tolas of gold or 52.5 tolas of silver.",
                explain=[
                    "The rate of Zakat on gold, silver and cash savings is 2.5% (one-fortieth).",
                    "Surah At-Tawbah (verse 60) names eight categories of people who may receive Zakat.",
                ],
                formula="Zakat = 2.5% of savings held for a lunar year above nisab",
                example=(
                    "A person has Rs. 400,000 in savings above nisab for a full year. How much Zakat is due?",
                    "2.5% of 400,000 = Rs. 10,000.",
                ),
                tip=(
                    "2.5% = divide by 40.",
                    "زکوٰۃ نکالنے کے لیے رقم کو چالیس پر تقسیم کریں۔",
                ),
                remember="Zakat: 2.5%, 8 categories, nisab 7.5 tolas gold.",
                analogy="Zakat is like pruning a plant: giving a little helps the whole thing grow healthier.",
            ),
        ],
    ),
    Lesson(
        "islamiat-ethics",
        "Seerah, Caliphs and the Holy Quran",
        "Key events in the life of the Holy Prophet (PBUH), the Rightly Guided Caliphs and the revealed books.",
        [
            Topic(
                "Life of the Holy Prophet (PBUH)",
                concept="USAT asks for the main events in order, with their places and years.",
                explain=[
                    [
                        "Born in Makkah in 571 CE; known as Al-Ameen (the trustworthy) before prophethood",
                        "Hijrah to Madinah in 622 CE; he stayed in the cave of Thaur with Hazrat Abu Bakr (RA)",
                        "First mosque built during the Hijrah: Masjid-e-Quba",
                        "Conquest of Makkah: 8 AH (630 CE)",
                        "Last Sermon (Khutba Hajjat-ul-Wida): at Arafat, 10 AH",
                        "First muezzin: Hazrat Bilal (RA)",
                        "Hadith: 'The best among you are those who have the best manners.' 'Seeking knowledge is obligatory upon every Muslim.'",
                    ],
                ],
                example=(
                    "Where did the Holy Prophet (PBUH) and Hazrat Abu Bakr (RA) stay during the Hijrah?",
                    "In the cave of Thaur.",
                ),
                tip=(
                    "Cave of Hira = first revelation. Cave of Thaur = Hijrah. Do not mix them.",
                    "غارِ حرا وحی، غارِ ثور ہجرت۔",
                ),
                remember="Hijrah 622 CE is year 1 of the Islamic calendar.",
                analogy="The Seerah is a timeline: learn it as a story in order, not as separate facts.",
            ),
            Topic(
                "Caliphs and revealed books",
                concept="Four Rightly Guided Caliphs led after the Holy Prophet (PBUH); four books were revealed to prophets.",
                explain=[
                    [
                        "1st Caliph: Hazrat Abu Bakr (RA); 2nd: Hazrat Umar (RA); 3rd: Hazrat Usman (RA), called Jami-ul-Quran; 4th: Hazrat Ali (RA)",
                        "Ashra Mubashra: 10 companions given glad tidings of Paradise",
                        "Torah (Taurat) to Hazrat Musa (AS), Zabur to Hazrat Dawood (AS), Injeel to Hazrat Isa (AS), Quran to the Holy Prophet (PBUH)",
                        "Angel of revelation: Hazrat Jibrail (AS)",
                        "The Quran has 30 paras (juz) and 114 surahs; the longest surah is Al-Baqarah",
                        "In Surah Al-Hujurat, backbiting is compared to eating the flesh of one's dead brother",
                    ],
                ],
                example=(
                    "Which Caliph is called Jami-ul-Quran?",
                    "Hazrat Usman (RA), who compiled the Quran in one standard copy.",
                ),
                tip=(
                    "Books in time order: Taurat, Zabur, Injeel, Quran (Musa, Dawood, Isa, Muhammad PBUH).",
                    "آسمانی کتابیں ترتیب سے یاد کریں۔",
                ),
                remember="Abu Bakr, Umar, Usman, Ali: 'A U U A'.",
                analogy="Learn the caliphs like the order of the first four overs of a match: fixed and in sequence.",
            ),
        ],
    ),
    # ------------------------------------------------------------ Pakistan Studies
    Lesson(
        "pakistan-studies",
        "The Pakistan Movement",
        "From the Muslim League to independence: the dates and names in order.",
        [
            Topic(
                "1905 to 1930",
                concept="The early movement built a separate political voice for Muslims.",
                explain=[
                    [
                        "1905: Partition of Bengal",
                        "1906: Simla Deputation led by Sir Aga Khan III; All India Muslim League founded at Dhaka",
                        "1916: Lucknow Pact between the Muslim League and the Congress",
                        "Quaid-e-Azam was called the 'Ambassador of Hindu-Muslim Unity' by Sarojini Naidu",
                        "1919: Khilafat Movement, to protect the Ottoman Caliphate (Khilafat)",
                        "1930: Allama Iqbal's Allahabad Address",
                    ],
                ],
                example=(
                    "Where was the All India Muslim League founded in 1906?",
                    "At Dhaka.",
                ),
                tip=(
                    "1906 had two events: the Simla Deputation (October) and the Muslim League (December, Dhaka).",
                    "1906 میں شملہ وفد اور مسلم لیگ دونوں ہوئے۔",
                ),
                remember="'5-6-16': Bengal 1905, League 1906, Lucknow 1916.",
                analogy="The movement is a staircase: each event is one step towards 1947.",
            ),
            Topic(
                "1940 to 1947",
                concept="The demand for a separate homeland became a reality in seven years.",
                explain=[
                    [
                        "23 March 1940: Lahore (Pakistan) Resolution",
                        "1946: Cabinet Mission came to India",
                        "3 June 1947: partition plan announced by Lord Mountbatten",
                        "Boundary drawn by the Radcliffe (Boundary) Commission",
                        "14 August 1947: Pakistan came into being",
                        "1 July 1948: State Bank of Pakistan inaugurated by the Quaid-e-Azam",
                        "First Prime Minister: Liaquat Ali Khan",
                    ],
                ],
                example=(
                    "Who announced the 3rd June Plan?",
                    "Lord Mountbatten, the last Viceroy of India.",
                ),
                tip=(
                    "23 March 1940 is Pakistan Day; 14 August 1947 is Independence Day.",
                    "تئیس مارچ قراردادِ لاہور، چودہ اگست آزادی۔",
                ),
                remember="Quaid-e-Azam: born 25 December 1876, Karachi. Iqbal: born 1877, Sialkot.",
                analogy="1940 was the plan on paper; 1947 was the house finally built.",
            ),
        ],
    ),
    Lesson(
        "pakistan-studies",
        "Pakistan: constitution, geography and identity",
        "Government, rivers and dams, landmarks and national symbols.",
        [
            Topic(
                "Constitution and history after 1947",
                concept="Pakistan's present system rests on the 1973 Constitution.",
                explain=[
                    [
                        "Present constitution adopted: 1973",
                        "Parliament: National Assembly (lower house) and Senate (upper house)",
                        "1960: Indus Waters Treaty with India",
                        "1971: East Pakistan became Bangladesh",
                        "28 May 1998: nuclear tests at Chagai (Youm-e-Takbeer)",
                    ],
                ],
                example=(
                    "The Senate is which house of the Parliament of Pakistan?",
                    "The upper house.",
                ),
                tip=(
                    "Senate = Senior = upper house.",
                    "سینیٹ ایوانِ بالا ہے۔",
                ),
                remember="'73 Constitution, '98 nuclear tests, '60 Indus Treaty.",
                analogy="The constitution is the rulebook of the country's game.",
            ),
            Topic(
                "Geography and national symbols",
                concept="Learn the 'largest, longest, highest' facts; they are asked every year.",
                explain=[
                    [
                        "Longest river: Indus. Mangla Dam is on the Jhelum; Tarbela on the Indus",
                        "K2 (Godwin-Austen) is the highest peak in Pakistan",
                        "The Karakoram Highway links Pakistan with China",
                        "Largest city: Karachi. Most populous province: Punjab",
                        "Shalimar Gardens, Lahore: built by Shah Jahan",
                        "National poet: Allama Iqbal. National language: Urdu. National animal: Markhor",
                    ],
                ],
                example=(
                    "Mangla Dam is built on which river?",
                    "The Jhelum.",
                ),
                tip=(
                    "Mangla = Jhelum, Tarbela = Indus. Learn dams with their rivers in pairs.",
                    "ڈیم اور دریا جوڑوں میں یاد کریں۔",
                ),
                remember="Markhor: the national animal, with twisted horns, from the northern mountains.",
                analogy="Rivers are the country's veins; dams are the valves that control the flow.",
            ),
        ],
    ),
    # ------------------------------------------------------------ General Knowledge
    Lesson(
        "general-knowledge",
        "General knowledge: the world around us",
        "Geography, capitals and currencies, the solar system and science facts.",
        [
            Topic(
                "World geography, capitals and currencies",
                concept="Group facts by type; lists are easier to remember than single facts.",
                explain=[
                    [
                        "7 continents; largest: Asia; coldest: Antarctica",
                        "Largest country: Russia; smallest: Vatican City",
                        "Equator: latitude 0°. The Panama Canal connects the Atlantic and Pacific oceans",
                        "Capitals: Saudi Arabia – Riyadh, Australia – Canberra, Malaysia – Kuala Lumpur",
                        "Currencies: Japan – yen, United Kingdom – pound sterling",
                    ],
                ],
                example=(
                    "What is the capital of Australia?",
                    "Canberra (not Sydney, which is the largest city).",
                ),
                tip=(
                    "The capital is often not the biggest city: Canberra, not Sydney.",
                    "دارالحکومت ہمیشہ سب سے بڑا شہر نہیں ہوتا۔",
                ),
                remember="Panama joins the two biggest oceans: Atlantic and Pacific.",
                analogy="A capital is the head office; the biggest city is the busiest shop.",
            ),
            Topic(
                "Science, space and sports",
                concept="Most GK science questions are 'firsts' and 'largest' facts.",
                explain=[
                    [
                        "Nearest planet to the Sun: Mercury. Red Planet: Mars",
                        "Largest mammal: blue whale. Hardest natural substance: diamond",
                        "Adult human: 206 bones; heart has 4 chambers; skin makes vitamin D in sunlight",
                        "Penicillin: Alexander Fleming. Earthquakes are recorded with a seismograph",
                        "Hamlet: Shakespeare. WWW: World Wide Web. 1 KB = 1024 bytes",
                        "Cricket and field hockey: 11 players a side. Olympic flag: 5 rings; Olympics every 4 years",
                        "Pakistan won the Cricket World Cup in 1992",
                    ],
                ],
                example=(
                    "Which vitamin is produced in the skin in sunlight?",
                    "Vitamin D.",
                ),
                tip=(
                    "Make a one-line fact for each number: 206 bones, 4 chambers, 5 rings, 11 players.",
                    "ہر عدد کے ساتھ ایک حقیقت جوڑ لیں۔",
                ),
                remember="'My Very Educated Mother Just Served Us Nachos': Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune.",
                analogy="GK is a scrapbook: the more often you flip through it, the more pages you remember.",
            ),
        ],
    ),
]
