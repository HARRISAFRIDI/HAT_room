"""Capital and currency questions for General Knowledge, from one checked table."""

from content.mcqs.calc import Calc

G = "World Geography"

# country, capital, currency ("" when several listed countries share it), place, one fact
COUNTRIES = [
    ("Afghanistan", "Kabul", "Afghani", "South and Central Asia, without a sea coast", "The Hindu Kush mountains cross it."),
    ("Argentina", "Buenos Aires", "Peso", "the south of South America", "Aconcagua, the highest peak of the Americas, is in it."),
    ("Australia", "Canberra", "Australian dollar", "Oceania, and is a continent as well as a country", "Sydney is its largest city, but it is not the capital."),
    ("Austria", "Vienna", "", "Central Europe, in the Alps", "The offices of OPEC and the atomic energy agency IAEA are in its capital."),
    ("Bangladesh", "Dhaka", "Taka", "South Asia, on the Bay of Bengal", "It was East Pakistan until 1971."),
    ("Belgium", "Brussels", "", "Western Europe", "The headquarters of NATO and the main offices of the European Union are in its capital."),
    ("Bhutan", "Thimphu", "Ngultrum", "South Asia, in the Himalayas", "It is known for measuring Gross National Happiness."),
    ("Brazil", "Brasilia", "Real", "South America, of which it is the largest country", "Most of the Amazon rainforest is in it, and its people speak Portuguese."),
    ("Canada", "Ottawa", "Canadian dollar", "North America", "It is the second largest country in the world by area, and Toronto is its largest city."),
    ("China", "Beijing", "Yuan (Renminbi)", "East Asia", "The Great Wall is in it, and Shanghai is its largest city."),
    ("Cuba", "Havana", "Cuban peso", "the Caribbean Sea", "It is famous for sugar and cigars, and Fidel Castro ruled it for decades."),
    ("Denmark", "Copenhagen", "Danish krone", "Northern Europe", "Greenland, the largest island in the world, belongs to it."),
    ("Egypt", "Cairo", "Egyptian pound", "north-east Africa", "The Pyramids of Giza and the Suez Canal are in it, and the Nile flows through it."),
    ("Ethiopia", "Addis Ababa", "Birr", "East Africa", "The headquarters of the African Union is in its capital."),
    ("Finland", "Helsinki", "", "Northern Europe", "It is called the land of a thousand lakes, which were formed by glaciers."),
    ("France", "Paris", "", "Western Europe", "The Eiffel Tower and the headquarters of UNESCO are in its capital."),
    ("Germany", "Berlin", "", "Central Europe", "The wall that divided its capital fell in 1989, and the country was united in 1990."),
    ("Greece", "Athens", "", "southern Europe, on the Mediterranean Sea", "The first modern Olympic Games were held in its capital in 1896."),
    ("Hungary", "Budapest", "Forint", "Central Europe, without a sea coast", "The river Danube flows through its capital."),
    ("India", "New Delhi", "Indian rupee", "South Asia", "The Taj Mahal at Agra is in it, and Mumbai is one of its largest cities."),
    ("Indonesia", "Jakarta", "Indonesian rupiah", "South-East Asia, on thousands of islands", "It has the largest Muslim population. A new capital, Nusantara, is being built."),
    ("Iran", "Tehran", "Iranian rial", "West Asia, between the Caspian Sea and the Persian Gulf", "Its old name was Persia."),
    ("Iraq", "Baghdad", "Iraqi dinar", "West Asia", "The rivers Tigris and Euphrates flow through it. Its old name was Mesopotamia."),
    ("Ireland", "Dublin", "", "north-western Europe, on an island", "It is often called the Emerald Isle."),
    ("Italy", "Rome", "", "southern Europe", "Its shape is like a boot, and Vatican City lies inside its capital."),
    ("Japan", "Tokyo", "Yen", "East Asia, on islands", "It is called the Land of the Rising Sun, and Mount Fuji is its highest peak."),
    ("Jordan", "Amman", "Jordanian dinar", "West Asia", "The ancient city of Petra is in it, and the Dead Sea lies on its western border."),
    ("Kazakhstan", "Astana", "Tenge", "Central Asia", "It is the largest country without a coast on the open ocean."),
    ("Kenya", "Nairobi", "Kenyan shilling", "East Africa, on the equator", "The UN Environment Programme has its office in its capital."),
    ("Kyrgyzstan", "Bishkek", "Kyrgyz som", "Central Asia", "Most of the country is covered by the Tien Shan mountains."),
    ("Lebanon", "Beirut", "Lebanese pound", "West Asia, on the Mediterranean Sea", "The cedar tree is on its flag, and its old Phoenician ports are very ancient."),
    ("Libya", "Tripoli", "Libyan dinar", "North Africa", "Most of the country is a part of the Sahara, and oil is its main export."),
    ("Malaysia", "Kuala Lumpur", "Ringgit", "South-East Asia", "The Petronas Twin Towers are in its capital."),
    ("Maldives", "Male", "Rufiyaa", "the Indian Ocean", "It is the lowest-lying country in the world and is in danger from the rise of the sea."),
    ("Mexico", "Mexico City", "Mexican peso", "North America, south of the USA", "The old Maya city of Chichen Itza is in it."),
    ("Mongolia", "Ulaanbaatar", "Tugrik", "East Asia, between Russia and China", "The Gobi Desert covers its south."),
    ("Morocco", "Rabat", "Moroccan dirham", "north-west Africa", "Casablanca is its largest city, but it is not the capital."),
    ("Myanmar", "Naypyidaw", "Kyat", "South-East Asia", "Its old name was Burma, and Yangon was its capital until 2006."),
    ("Nepal", "Kathmandu", "Nepalese rupee", "South Asia, in the Himalayas", "Mount Everest is on its border with China. Its flag is not rectangular."),
    ("Netherlands", "Amsterdam", "", "north-western Europe", "The International Court of Justice is at The Hague in this country."),
    ("New Zealand", "Wellington", "New Zealand dollar", "the south-west Pacific Ocean", "In 1893 it became the first self-governing country to give women the vote."),
    ("Nigeria", "Abuja", "Naira", "West Africa", "It has the largest population in Africa, and Lagos is its largest city."),
    ("Norway", "Oslo", "Norwegian krone", "Northern Europe", "It is called the Land of the Midnight Sun. The Nobel Peace Prize is given in its capital."),
    ("Oman", "Muscat", "Omani rial", "the south-east of the Arabian Peninsula", "Gwadar was bought by Pakistan from it in 1958."),
    ("Philippines", "Manila", "Philippine peso", "South-East Asia, on more than 7,000 islands", "The Asian Development Bank has its head office in its capital area."),
    ("Poland", "Warsaw", "Zloty", "Central Europe", "The German attack on it in 1939 started the Second World War."),
    ("Portugal", "Lisbon", "", "south-western Europe", "The explorer Vasco da Gama belonged to it, and its only land neighbour is Spain."),
    ("Qatar", "Doha", "Qatari riyal", "the Persian Gulf, on a small peninsula", "It hosted the Football World Cup in 2022."),
    ("Russia", "Moscow", "Rouble", "Europe and Asia", "It is the largest country in the world by area and has eleven time zones."),
    ("Saudi Arabia", "Riyadh", "Saudi riyal", "the Arabian Peninsula", "The holy cities of Makkah and Madinah are in it."),
    ("South Korea", "Seoul", "Won", "East Asia", "It is known for companies such as Samsung and Hyundai."),
    ("Spain", "Madrid", "", "south-western Europe", "The Alhambra palace at Granada, built by Muslim rulers, is in it."),
    ("Sri Lanka", "Sri Jayawardenepura Kotte", "Sri Lankan rupee", "South Asia, on an island", "Colombo is its largest and commercial city. Its old name was Ceylon."),
    ("Sudan", "Khartoum", "Sudanese pound", "north-east Africa", "The Blue Nile and the White Nile meet at its capital."),
    ("Sweden", "Stockholm", "Swedish krona", "Northern Europe", "Most of the Nobel Prizes are given in its capital."),
    ("Switzerland", "Bern", "Swiss franc", "Central Europe, in the Alps", "Geneva and Zurich are larger cities, but neither is the capital."),
    ("Syria", "Damascus", "Syrian pound", "West Asia", "Its capital is one of the oldest cities in which people still live."),
    ("Tajikistan", "Dushanbe", "Somoni", "Central Asia", "The narrow Wakhan strip of Afghanistan separates it from Pakistan."),
    ("Thailand", "Bangkok", "Baht", "South-East Asia", "It was never a colony of a European power. Its old name was Siam."),
    ("Turkey", "Ankara", "Turkish lira", "Asia and Europe", "Istanbul is its largest city, but it is not the capital."),
    ("Ukraine", "Kyiv", "Hryvnia", "Eastern Europe", "The nuclear accident of Chernobyl happened there in 1986."),
    ("United Kingdom", "London", "Pound sterling", "north-western Europe", "It has four parts: England, Scotland, Wales and Northern Ireland."),
    ("United States", "Washington, D.C.", "US dollar", "North America", "It has 50 states. New York is its largest city, but it is not the capital."),
    ("Uzbekistan", "Tashkent", "Uzbek som", "Central Asia", "The historic cities of Samarkand and Bukhara are in it."),
    ("Vietnam", "Hanoi", "Dong", "South-East Asia", "Ho Chi Minh City, once called Saigon, is its largest city."),
    ("Yemen", "Sana'a", "Yemeni rial", "the south-west of the Arabian Peninsula", "The Bab-el-Mandeb strait lies near it."),
]


def questions():
    c = Calc()
    n = len(COUNTRIES)
    money = [x for x in COUNTRIES if x[2]]
    for i, (name, cap, cur, place, fact) in enumerate(COUNTRIES):
        three = [COUNTRIES[(i + k) % n] for k in (9, 23, 41)]
        where = f"The country lies in {place}."
        if "Mexico" not in name:  # the name of this capital gives itself away
            c.pick(G, "easy", f"What is the capital of {name}?", cap, [x[1] for x in three], f"The capital of {name} is {cap}.", where, fact)
            three = [COUNTRIES[(i + k) % n] for k in (11, 30, 47)]
            c.pick(G, "easy", f"{cap} is the capital of which country?", name, [x[0] for x in three], f"{cap} is the capital of {name}.", where, fact)
        if cur and not any(w in cur.lower() for w in (name[:5].lower(), "swiss", "danish", "swedish", "turkish", "philippine", "sterling", "norwegian", "us dollar")):
            m = len(money)
            j = money.index(COUNTRIES[i])
            wrong = [money[(j + k) % m][2] for k in (5, 14, 26)]
            c.pick(G, "medium", f"What is the currency of {name}?", cur, wrong, f"The currency of {name} is the {cur}.", f"Its capital is {cap}, and the country lies in {place}.", fact)
    return c.out
