"""Surah names and Zakat sums for Islamiat."""

from content.mcqs.calc import Calc, d

QH, PI = "Quran and Hadith", "Pillars of Islam"

# name, number, verses, meaning, one fact
SURAHS = [
    ("Al-Fatihah", 1, 7, "The Opening", "It is recited in every rakat of prayer and is also called Umm-ul-Kitab, the mother of the Book."),
    ("Al-Baqarah", 2, 286, "The Cow", "It is the longest Surah and contains Ayat-ul-Kursi."),
    ("An-Nisa", 4, 176, "The Women", "It explains the rights of women and orphans and the shares of inheritance."),
    ("Al-Maidah", 5, 120, "The Table Spread", "It is named after the food sent down at the request of the disciples of Hazrat Isa (AS)."),
    ("Al-Anam", 6, 165, "The Cattle", "It rejects the false customs of the pagan Arabs about their animals."),
    ("Al-Anfal", 8, 75, "The Spoils of War", "It discusses the Battle of Badr and its lessons."),
    ("At-Tawbah", 9, 129, "The Repentance", "It is the only Surah that does not begin with Bismillah."),
    ("Ar-Rad", 13, 43, "The Thunder", "It says that the thunder glorifies Allah with His praise."),
    ("An-Nahl", 16, 128, "The Bee", "It mentions honey, in which there is healing for people."),
    ("Al-Isra", 17, 111, "The Night Journey", "It mentions the journey from Masjid-e-Haram to Masjid-e-Aqsa and is also called Bani Israil."),
    ("Al-Kahf", 18, 110, "The Cave", "It tells of young believers who slept for many years, and it is recommended on Fridays."),
    ("Al-Anbiya", 21, 112, "The Prophets", "It mentions many messengers of Allah and the help He gave them."),
    ("Al-Mominoon", 23, 118, "The Believers", "It opens with the qualities of those who will be successful."),
    ("An-Nur", 24, 64, "The Light", "It gives rules of modesty and asking permission before entering a house."),
    ("Ash-Shuara", 26, 227, "The Poets", "It tells the stories of several prophets and their peoples."),
    ("An-Naml", 27, 93, "The Ants", "It has Bismillah twice, because the letter of Hazrat Sulaiman (AS) also begins with it."),
    ("Al-Ankabut", 29, 69, "The Spider", "It compares false gods to a spider's web, the weakest of houses."),
    ("Ar-Rum", 30, 60, "The Romans", "It foretold that the defeated Byzantines would be victorious within a few years."),
    ("Al-Fath", 48, 29, "The Victory", "It was revealed after the Treaty of Hudaibiyah."),
    ("Al-Hujurat", 49, 18, "The Private Rooms", "It teaches good manners and forbids mockery, suspicion and backbiting."),
    ("An-Najm", 53, 62, "The Star", "It refers to what the Holy Prophet (PBUH) saw during the Ascension."),
    ("Al-Qamar", 54, 55, "The Moon", "It begins with the miracle of the splitting of the moon."),
    ("Ar-Rahman", 55, 78, "The Most Merciful", "It repeats the question: Which of the favours of your Lord will you deny?"),
    ("Al-Hadid", 57, 29, "The Iron", "It says that iron was sent down with great strength and benefits for people."),
    ("Al-Mulk", 67, 30, "The Sovereignty", "The Holy Prophet (PBUH) said that it pleads for the person who recites it."),
    ("Al-Qalam", 68, 52, "The Pen", "It says that the Holy Prophet (PBUH) has an excellent character."),
    ("Al-Fajr", 89, 30, "The Dawn", "It ends with the call to the soul at peace to enter Paradise."),
    ("Ash-Shams", 91, 15, "The Sun", "It says that the one who purifies the soul is successful."),
    ("Al-Lail", 92, 21, "The Night", "It compares those who give in charity with those who are miserly."),
    ("Al-Alaq", 96, 19, "The Clot", "Its first five verses were the first revelation."),
    ("Al-Qadr", 97, 5, "The Power or Decree", "It is about the night that is better than a thousand months."),
    ("Az-Zilzal", 99, 8, "The Earthquake", "It says that even the smallest good or evil deed will be seen."),
    ("Al-Asr", 103, 3, "The Time", "It says that all people are in loss except those who believe, do good and advise truth and patience."),
    ("Al-Fil", 105, 5, "The Elephant", "It tells of Abraha's army, which came to destroy the Kaaba."),
    ("Al-Kausar", 108, 3, "The Abundance", "It is the shortest Surah of the Holy Quran."),
    ("Al-Kafirun", 109, 6, "The Disbelievers", "It ends with the words: To you your religion, and to me mine."),
    ("An-Nasr", 110, 3, "The Help", "It is generally regarded as the last complete Surah to be revealed."),
    ("Al-Falaq", 113, 5, "The Daybreak", "With An-Nas it is one of the two Surahs called Muawwidhatain, read for protection."),
    ("An-Nas", 114, 6, "Mankind", "It is the last Surah in the order of the Holy Quran."),
]


def rs(v):
    return "Rs. " + d(v)


def questions():
    c = Calc()
    n = len(SURAHS)
    for i, (name, no, verses, mean, fact) in enumerate(SURAHS):
        others = [SURAHS[(i + k) % n] for k in (7, 16, 27)]
        place = f"It is Surah number {no} and has {verses} verses."
        c.pick(QH, "easy", f"What does the name of Surah {name} mean?", mean, [o[3] for o in others], f"The name {name} means \"{mean}\".", place, fact)
        others = [SURAHS[(i + k) % n] for k in (5, 13, 22)]
        c.pick(QH, "medium", f"Which Surah of the Holy Quran has a name that means \"{mean}\"?", name, [o[0] for o in others], f"The name {name} means \"{mean}\".", place, fact)
    for amt in (80000, 120000, 200000, 350000, 500000, 640000, 1000000):
        c.ask(PI, "e", f"A person has savings of {rs(amt)} that are above Nisab and one year old. How much Zakat is due?", amt / 40, [amt / 20, amt / 10, amt / 25, amt / 50], "The rate of Zakat on money, gold, silver and trade goods is 2.5%, which is one fortieth.", f"Zakat = {rs(amt)} x 2.5 / 100 = {rs(amt / 40)}.", f"A quick way is to divide by 40: {d(amt)} / 40 = {d(amt / 40)}.", fmt=rs)
    for z in (3000, 4500, 7500, 12000, 20000):
        c.ask(PI, "m", f"A person paid {rs(z)} as Zakat at the rate of 2.5%. On what amount was it paid?", z * 40, [z * 25, z * 20, z * 10, z * 50], "2.5% is one fortieth, so the whole amount is 40 times the Zakat.", f"Amount = {rs(z)} x 40 = {rs(z * 40)}.", f"Check: 2.5% of {rs(z * 40)} = {rs(z)}.", fmt=rs)
    for have, debt in ((500000, 100000), (900000, 300000), (450000, 50000), (760000, 160000), (1200000, 200000)):
        x = have - debt
        c.ask(PI, "h", f"A person has {rs(have)} in savings and must pay an immediate debt of {rs(debt)}. If the rest is above Nisab, the Zakat due is:", x / 40, [have / 40, x / 20, x / 10, (have + debt) / 40], "A debt that is due now is subtracted first.", f"Remaining wealth = {rs(have)} - {rs(debt)} = {rs(x)}.", f"Zakat = 2.5% of {rs(x)} = {rs(x / 40)}. Taking 2.5% of all the savings would ignore the debt.", fmt=rs)
    for kg in (800, 1200, 2000, 3000, 4500):
        c.ask(PI, "m", f"A farmer harvests {d(kg)} kg of wheat from land watered only by rain. How much Ushr is due?", kg / 10, [kg / 20, kg / 40, kg / 5, kg / 25], "On land watered naturally by rain or springs, one tenth of the crop is due.", f"Ushr = {d(kg)} / 10 = {d(kg / 10)} kg.", "One twentieth would be due if the farmer had watered the land at his or her own cost.", fmt=lambda v: d(v) + " kg")
        c.ask(PI, "m", f"A farmer harvests {d(kg)} kg of wheat from land watered by a tube well at the farmer's own cost. How much is due?", kg / 20, [kg / 10, kg / 40, kg / 5, kg / 25], "On land watered by the owner's effort and cost, the share is one twentieth (5%), called Nisf Ushr.", f"Share due = {d(kg)} / 20 = {d(kg / 20)} kg.", "The rate is half of the rate for rain-fed land, because the farmer bears the cost of water.", fmt=lambda v: d(v) + " kg")
    return c.out
