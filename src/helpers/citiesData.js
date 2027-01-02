// --- IMPORT IKON 3D (Premium) ---
import iconB2B from '../assets/roczny-scope-card-icon.png';
import iconHouse from '../assets/5-scope-card-icon.png';
import iconGas from '../assets/instal-scope-card-icon.png';
import iconEngineer from '../assets/doradztwo-scope-card-icon.png';
import iconEnergy from '../assets/energ-scope-card-icon.png';




const iconMining = require("../assets/mining-risk-icon.png");
const iconAudyt = require("../assets/risk-icon-audyt.png");
const iconDewelop = require("../assets/risk-icon-dewelop.png");
const iconFamiloki = require("../assets/risk-icon-familoki.png");
const iconInstal = require("../assets/risk-icon-instal.png");
const iconKolej = require("../assets/risk-icon-kolej.png");
const iconLogistyka = require("../assets/risk-icon-logistyka.png");
const iconPłyta = require("../assets/risk-icon-płyta.png");
const iconStarowka = require("../assets/risk-icon-starówka.png");
const iconTermoDron = require("../assets/risk-icon-termo-dron.png");
const iconWoda = require("../assets/risk-icon-woda.png");
const iconZabytki = require("../assets/risk-icon-zabytki.png");
const iconZielone = require("../assets/risk-icon-zielone.png");

export const citiesData = [
  // --- CZĘŚĆ CENTRALNA I ZACHODNIA ---

  {
    name: "Katowice",
    locative: "w Katowicach",
    lat: 50.264,
    lng: 19.023,
    slug: "katowice",
    seoTitle: "Przegląd Budowlany Katowice (400 zł) – Odbiory, Domy, PDF 3h",
    seoDescription: "Przeglądy budowlane 5-letnie (400 zł, pakiet 900 zł) i odbiory budowlane mieszkań/domów (600 zł) w Katowicach (Ligota, Kostuchna, Śródmieście). PDF w 3h!",
    localDescription: "Katowice to miasto kontrastów – od zabytkowych kamienic i modernistycznej architektury po nowoczesne wieżowce. Jako inżynierowie zwracamy tu szczególną uwagę na szkody górnicze w południowych dzielnicach oraz stan techniczny wielkiej płyty.",
    nearbyCities: [
      { name: "Chorzów", slug: "chorzow" },
      { name: "Sosnowiec", slug: "sosnowiec" },
      { name: "Tychy", slug: "tychy" },
      { name: "Mikołów", slug: "mikolow" },
      { name: "Ruda Śląska", slug: "ruda-slaska" },
      { name: "Gliwice", slug: "gliwice" }
    ],
    localFaqs: [
      {
        q: "Ile kosztuje 5-letni przegląd domu w Katowicach?",
        a: "Przegląd budowlany domu jednorodzinnego w Katowicach kosztuje 400 zł, przegląd elektryczny z pomiarami SEP 400 zł, a gazowy 250 zł. W kompletnym pakiecie 5-letnim (budowlany + elektryczny + gazowy) płacisz 900 zł z dojazdem na terenie całych Katowic."
      },
      {
        q: "Które dzielnice Katowic obsługujecie i jak szybko przyjeżdżacie?",
        a: "Dojeżdżamy do wszystkich dzielnic Katowic — m.in. Ligota, Panewniki, Piotrowice, Kostuchna, Murcki, Podlesie, Brynów, Osiedle Tysiąclecia i Śródmieście. Standardowy termin wizyty to 2–5 dni roboczych, a protokół wystawiamy od razu po kontroli."
      },
      {
        q: "Czy protokół z przeglądu budowlanego w Katowicach wystarczy do ubezpieczenia domu (OWU)?",
        a: "Tak. Każdy protokół jest sygnowany państwowymi uprawnieniami budowlanymi SLK/2122/OWOK/08 (oraz SEP E/D przy pomiarach elektrycznych) i spełnia wymogi art. 62 Prawa budowlanego, wszystkich towarzystw ubezpieczeniowych oraz PINB Katowice."
      }
    ],
    risks: [
      {
        icon: iconFamiloki,
        title: "Szkody Górnicze",
        description: "Dzielnice takie jak Murcki, Kostuchna czy Panewniki wciąż narażone są na osiadanie gruntu i wstrząsy."
      },
      {
        icon: iconZabytki,
        title: "Modernizm i Tarasy",
        description: "Katowicka moderna to piękne budynki, ale często borykające się z problemami szczelności płaskich dachów i tarasów."
      },
      {
        icon: iconPłyta,
        title: "Termomodernizacja",
        description: "Weryfikujemy jakość dociepleń w budynkach z wielkiej płyty (Osiedle Tysiąclecia, Paderewskiego)."
      }
    ]
  },

  {
    name: "Gliwice",
    locative: "w Gliwicach",
    lat: 50.294,
    lng: 18.6657,
    slug: "gliwice",
    seoTitle: "Przegląd Budowlany Gliwice (400 zł) – Odbiory, Domy, PDF 3h",
    seoDescription: "Przeglądy budowlane 5-letnie (400 zł, pakiet 900 zł) i odbiory budowlane (600 zł + ŚCHE) w Gliwicach (Zatorze, Łabędy, Sośnica, Sikornik). PDF w 3h!",
    localDescription: "Gliwice to poligon budowlany o dwóch twarzach. Z jednej strony historyczne Zatorze i Śródmieście z wymagającymi drewnianymi stropami. Z drugiej – dynamiczne nowe osiedla, gdzie pośpiech deweloperów często odbija się na izolacji.",
    nearbyCities: [
      { name: "Zabrze", slug: "zabrze" },
      { name: "Pyskowice", slug: "pyskowice" },
      { name: "Tarnowskie Góry", slug: "tarnowskie-gory" },
      { name: "Ruda Śląska", slug: "ruda-slaska" },
      { name: "Rybnik", slug: "rybnik" },
      { name: "Katowice", slug: "katowice" }
    ],
    localFaqs: [
      {
        q: "Ile kosztuje przegląd budowlany domu w Gliwicach?",
        a: "Pojedynczy przegląd budowlany domu w Gliwicach to 400 zł, przegląd elektryczny 400 zł, gazowy 250 zł, a wentylacyjny 350 zł. Najczęściej wybierany kompletny pakiet 5-letni (budowlany + elektryczny + gazowy) kosztuje 900 zł — bez dopłat za dojazd w Gliwicach i powiecie gliwickim."
      },
      {
        q: "Czy wykonujecie przeglądy domów w dzielnicach Sośnica, Łabędy, Żerniki i okolicach Gliwic?",
        a: "Tak — obsługujemy wszystkie dzielnice Gliwic (Śródmieście, Zatorze, Sośnica, Łabędy, Sikornik, Trynek, Bojków, Żerniki, Czechowice) oraz sąsiednie miejscowości (Knurów, Pilchowice, Gierałtowice, Pyskowice, Zabrze)."
      },
      {
        q: "Na co zwraca uwagę inżynier podczas przeglądu domu w Gliwicach?",
        a: "Poza pełną listą kontrolną z art. 62 Prawa budowlanego weryfikujemy typowe dla Gliwic ryzyka: stan drenażu opaskowego na gruntach gliniastych, zawilgocenia fundamentów, szczelność dachu oraz ewentualne wychylenia i rysy poeksploatacyjne."
      }
    ],
    risks: [
      {
        icon: iconStarowka,
        title: "Poniemieckie Kamienice",
        description: "Specjalizujemy się w ocenie drewnianych stropów i zawilgoconych piwnic w budynkach z cegły."
      },
      {
        icon: iconZabytki,
        title: "Tereny Górnicze",
        description: "Mimo zamknięcia kopalń, dzielnice jak Sośnica czy Łabędy wciąż wymagają weryfikacji wychyleń budynku."
      },
      {
        icon: iconZielone,
        title: "Grunty Gliniaste",
        description: "Specyfika gruntu w Gliwicach wymaga sprawnego drenażu opaskowego. Weryfikujemy jego drożność."
      }
    ]
  },

  {
    name: "Zabrze",
    locative: "w Zabrzu",
    lat: 50.3086,
    lng: 18.787,
    slug: "zabrze",
    seoTitle: "Przegląd Budowlany Zabrze (400 zł) – Odbiory, Domy, PDF 3h",
    seoDescription: "Przeglądy budowlane (400 zł, pakiet 900 zł) i odbiory budowlane (600 zł) w Zabrzu (Makoszowy, Rokitnica, Mikulczyce). Szkody górnicze, protokół PDF w 3h!",
    localDescription: "Zabrze to miasto o wyjątkowej, ale trudnej strukturze geologicznej. Intensywna eksploatacja górnicza w przeszłości wymusiła stosowanie zabezpieczeń (kotwienie), których stan techniczny jest kluczowy dla bezpieczeństwa.",
    nearbyCities: [
      { name: "Gliwice", slug: "gliwice" },
      { name: "Ruda Śląska", slug: "ruda-slaska" },
      { name: "Bytom", slug: "bytom" },
      { name: "Tarnowskie Góry", slug: "tarnowskie-gory" },
      { name: "Chorzów", slug: "chorzow" },
      { name: "Katowice", slug: "katowice" }
    ],
    localFaqs: [
      {
        q: "Ile kosztuje przegląd 5-letni domu jednorodzinnego w Zabrzu?",
        a: "Przegląd budowlany w Zabrzu kosztuje 400 zł, elektryczny (pomiary SEP) 400 zł, gazowy 250 zł, a kompletny pakiet 5-letni (budowlany + elektryczny + gazowy) to 900 zł. Dojazd na terenie całego Zabrza jest w cenie."
      },
      {
        q: "Czy podczas przeglądu w Zabrzu sprawdzacie rysy i skutki szkód górniczych?",
        a: "Tak. W dzielnicach takich jak Makoszowy, Kończyce, Pawłów, Rokitnica czy Mikulczyce dokładnie oceniamy spękania ścian, stan kotwień i dylatacji oraz szczelność instalacji gazowej narażonej na pracę gruntu."
      },
      {
        q: "Jak szybko otrzymam protokół z przeglądu w Zabrzu?",
        a: "Protokół z pieczęcią uprawnień budowlanych SLK/2122/OWOK/08 (gotowy do przedłożenia ubezpieczycielowi lub w PINB Zabrze) przekazujemy zazwyczaj w dniu kontroli lub w ciągu 24 godzin w wersji PDF i papierowej."
      }
    ],
    risks: [
      {
        icon: iconZabytki,
        title: "Kategoria Terenu",
        description: "Weryfikujemy zabezpieczenia budynków na terenach III i IV kategorii szkód górniczych (np. Makoszowy, Kończyce)."
      },
      {
        icon: iconAudyt,
        title: "Pęknięcia Ścian",
        description: "Analizujemy czy rysy na elewacji są stabilne, czy wynikają z aktywnej pracy górotworu."
      },
      {
        icon: iconFamiloki,
        title: "Familoki",
        description: "Przeglądy techniczne historycznych osiedli robotniczych – stan więźby dachowej i instalacji."
      }
    ]
  },

  {
    name: "Bytom",
    locative: "w Bytomiu",
    lat: 50.347,
    lng: 18.9232,
    slug: "bytom",
    seoTitle: "Przegląd Budowlany Bytom (400 zł) – Odbiory, Kamienice, PDF 3h",
    seoDescription: "Przegląd budowlany 5-letni (400 zł, pakiet 900 zł) i odbiory budowlane (600 zł) w Bytomiu. Kontrole kamienic, szkody górnicze, protokół do polisy w 3h!",
    localDescription: "Bytom posiada piękną architekturę secesyjną, która niestety mocno ucierpiała przez szkody górnicze. Nasze przeglądy w Bytomiu skupiają się na statyce budynków i szczelności instalacji gazowych.",
    risks: [
      {
        icon: iconStarowka,
        title: "Osiadanie Terenu",
        description: "Szczegółowa kontrola pionowości ścian i poziomów stropów w dzielnicach takich jak Karb czy Bobrek."
      },
      {
        icon: iconWoda,
        title: "Wilgoć Kapilarna",
        description: "Problem podciągania wilgoci w starych murach ceglanych bez izolacji poziomej."
      },
      {
        icon: iconZabytki,
        title: "Stan Elewacji",
        description: "Kontrola gzymsów i balkonów zagrażających przechodniom w ścisłym centrum."
      }
    ]
  },

  {
    name: "Ruda Śląska",
    locative: "w Rudzie Śląskiej",
    lat: 50.2858,
    lng: 18.8748,
    slug: "ruda-slaska",
    seoTitle: "Przegląd Budowlany Ruda Śląska (400 zł) – Odbiory, PDF 3h",
    seoDescription: "Przeglądy budowlane (400 zł, pakiet 900 zł) i odbiory budowlane (600 zł) w Rudzie Śląskiej (Halemba, Wirek, Bielszowice). Protokół do polisy i c-KOB w 3h!",
    localDescription: "Ruda Śląska to aglomeracja wielu dzielnic o zróżnicowanym charakterze. Od szkód górniczych w Halembie po starą zabudowę Wirku. Skupiamy się tu na fundamentach i dylatacjach.",
    risks: [
      {
        icon: iconZabytki,
        title: "Wstrząsy Górnicze",
        description: "Regularne monitorowanie wpływu wstrząsów na konstrukcję nośną budynków."
      },
      {
        icon: iconInstal,
        title: "Instalacje",
        description: "Weryfikacja szczelności instalacji w budynkach narażonych na ruchy górotworu."
      },
      {
        icon: iconDewelop,
        title: "Domy Jednorodzinne",
        description: "Odbiory techniczne nowych domów w dynamicznie rozwijających się częściach miasta."
      }
    ]
  },

  {
    name: "Chorzów",
    locative: "w Chorzowie",
    lat: 50.297,
    lng: 18.954,
    slug: "chorzow",
    seoTitle: "Przegląd Budowlany Chorzów (400 zł) – Odbiory, KOB, PDF 3h",
    seoDescription: "Przegląd budowlany 5-letni (400 zł, pakiet 900 zł), odbiory budowlane (600 zł) i wpisy c-KOB w Chorzowie. Domy i wspólnoty, protokół PDF na e-mail w 3h!",
    localDescription: "Chorzów łączy starą tkankę miejską z terenami parkowymi. Głównym wyzwaniem inżynierskim jest tu wiek budynków oraz adaptacja starych konstrukcji do nowych norm energetycznych.",
    risks: [
      {
        icon: iconFamiloki,
        title: "Stropy Kleina",
        description: "Ocena stanu technicznego stalowo-ceramicznych stropów w kamienicach z przełomu wieków."
      },
      {
        icon: iconWoda,
        title: "Kanalizacja",
        description: "Inspekcja starych przyłączy kanalizacyjnych i deszczowych."
      },
      {
        icon: iconTermoDron,
        title: "Audyty Energetyczne",
        description: "Przygotowanie dokumentacji dla programu Czyste Powietrze dla starszych domów."
      }
    ]
  },

  {
    name: "Świętochłowice",
    locative: "w Świętochłowicach",
    lat: 50.2906,
    lng: 18.9195,
    slug: "swietochlowice",
    seoTitle: "Przegląd Budowlany Świętochłowice (400 zł) – Odbiory, PDF 3h",
    seoDescription: "Przegląd budowlany 5-letni (400 zł, pakiet 900 zł) i odbiory budowlane mieszkań/domów (600 zł) w Świętochłowicach. Inżynier SLK/2122/OWOK/08, PDF w 3h!",
    localDescription: "Świętochłowice to miasto o gęstej zabudowie historycznej. Skupiamy się tutaj na ocenie stanu technicznego murów oraz bezpieczeństwie pożarowym (kominy, instalacje).",
    risks: [
      {
        icon: iconFamiloki,
        title: "Stara Zabudowa",
        description: "Weryfikacja stanu technicznego lipin i chropaczowskich familoków."
      },
      {
        icon: iconInstal,
        title: "Kominy",
        description: "Kontrola przewodów kominowych i wentylacyjnych w starszych budynkach."
      },
      {
        icon: iconWoda,
        title: "Piwnice",
        description: "Ocena zawilgocenia przyziemia i izolacji fundamentów."
      }
    ]
  },

  {
    name: "Siemianowice Śl.",
    locative: "w Siemianowicach Śląskich",
    lat: 50.308,
    lng: 19.03,
    slug: "siemianowice-slaskie",
    seoTitle: "Przegląd Budowlany Siemianowice (400 zł) – Odbiory, PDF 3h",
    seoDescription: "Przeglądy budowlane (400 zł, pakiet 900 zł) i odbiory budowlane mieszkań (600 zł) w Siemianowicach Śląskich (Bytków, Michałkowice). Protokół PDF w 3h!",
    localDescription: "Siemianowice to dynamicznie rozwijające się osiedla (np. Bytków) sąsiadujące z postindustrialną historią. Wykonujemy tu dużo odbiorów deweloperskich.",
    risks: [
      {
        icon: iconDewelop,
        title: "Odbiory Deweloperskie",
        description: "Sprawdzanie tynków, wylewek i stolarki okiennej w nowych inwestycjach."
      },
      {
        icon: iconPłyta,
        title: "Wielka Płyta",
        description: "Kontrola łączeń płyt elewacyjnych na osiedlach wysokościowców."
      },
      {
        icon: iconZielone,
        title: "Tereny Zielone",
        description: "Weryfikacja drenażu na osiedlach budowanych w sąsiedztwie terenów parkowych."
      }
    ]
  },

  {
    name: "Piekary Śląskie",
    locative: "w Piekarach Śląskich",
    lat: 50.384,
    lng: 18.9456,
    slug: "piekary-slaskie",
    seoTitle: "Przegląd Budowlany Piekary Śląskie (400 zł) – Odbiory, PDF 3h",
    seoDescription: "Kontrola okresowa domów (400 zł, pakiet 5-letni 900 zł) i odbiory budowlane (600 zł) w Piekarach Śląskich. Protokół do polisy OWU i PINB nawet w 3h!",
    localDescription: "W Piekarach Śląskich dominują domy jednorodzinne oraz osiedla z lat 70-tych. Nasza praca skupia się na audytach energetycznych i kontroli stanu dachów.",
    risks: [
      {
        icon: iconTermoDron,
        title: "Termowizja",
        description: "Badanie ucieczki ciepła w domach jednorodzinnych - mostki termiczne."
      },
      {
        icon: iconStarowka,
        title: "Dachy Skośne",
        description: "Sprawdzanie stanu więźby dachowej i pokrycia w zabudowie jednorodzinnej."
      },
      {
        icon: iconZabytki,
        title: "Szkody",
        description: "Monitorowanie ewentualnych wpływów eksploatacji górniczej."
      }
    ]
  },

  {
    name: "Tychy",
    locative: "w Tychach",
    lat: 50.1144,
    lng: 18.9966,
    slug: "tychy",
    seoTitle: "Przegląd Budowlany Tychy (400 zł) – Odbiory, ŚCHE, PDF 3h",
    seoDescription: "Przeglądy budowlane 5-letnie (400 zł, pakiet 900 zł), odbiory mieszkań (600 zł) i świadectwa ŚCHE (nr 38909) w Tychach. Uprawniony inżynier, PDF w 3h!",
    localDescription: "Tychy to przykład dobrze zaplanowanego miasta modernistycznego, jednak upływ czasu dotyka tutejsze budynki. Skupiamy się na problemach 'wielkiej płyty' oraz termomodernizacji.",
    risks: [
      {
        icon: iconPłyta,
        title: "Systemy Prefabrykowane",
        description: "Ocena stanu złącz i korozji betonu w systemach wielkopłytowych."
      },
      {
        icon: iconTermoDron,
        title: "Termomodernizacja",
        description: "Nadzór nad dociepleniami budynków i wymianą stolarki okiennej."
      },
      {
        icon: iconWoda,
        title: "Dachy Płaskie",
        description: "Weryfikacja szczelności pokryć dachowych z papy termozgrzewalnej."
      }
    ]
  },

  {
    name: "Mysłowice",
    locative: "w Mysłowicach",
    lat: 50.2446,
    lng: 19.1391,
    slug: "myslowice",
    seoTitle: "Przegląd Budowlany Mysłowice (400 zł) – Odbiory, PDF 3h",
    seoDescription: "Przegląd budowlany 5-letni (400 zł, pakiet 900 zł) i odbiory budowlane domów oraz mieszkań (600 zł) w Mysłowicach. Protokół PDF do polisy nawet w 3h!",
    localDescription: "Mysłowice to miasto o zróżnicowanej zabudowie, często narażone na podtopienia i szkody górnicze. Wymaga to kompleksowego podejścia do izolacji i konstrukcji.",
    risks: [
      {
        icon: iconWoda,
        title: "Wody Gruntowe",
        description: "Ocena ryzyka podtopień piwnic i skuteczności izolacji pionowych."
      },
      {
        icon: iconZabytki,
        title: "Szkody Górnicze",
        description: "Weryfikacja wychyleń i pęknięć w dzielnicach górniczych (Wesoła, Brzezinka)."
      },
      {
        icon: iconAudyt,
        title: "Stan Techniczny",
        description: "Ogólna ocena zużycia technicznego budynków przed zakupem."
      }
    ]
  },

  // --- ZAGŁĘBIE ---

  {
    name: "Sosnowiec",
    locative: "w Sosnowcu",
    lat: 50.2781,
    lng: 19.1343,
    slug: "sosnowiec",
    seoTitle: "Przegląd Budowlany Sosnowiec (400 zł) – Odbiory, Domy, PDF 3h",
    seoDescription: "Przeglądy budowlane (400 zł, pakiet 900 zł), odbiory budowlane mieszkań (600 zł) i kontrole hal c-KOB w Sosnowcu. Inżynier SLK/2122/OWOK/08, PDF w 3h!",
    localDescription: "Sosnowiec jako stolica Zagłębia posiada wiele terenów poprzemysłowych oraz starą zabudowę czynszową. Problemy często dotyczą osiadania gruntów nasypowych i wilgoci.",
    risks: [
      {
        icon: iconLogistyka,
        title: "Grunty Nasypowe",
        description: "Badanie stabilności podłoża na terenach rekultywowanych."
      },
      {
        icon: iconZabytki,
        title: "Kamienice",
        description: "Ocena stanu technicznego elewacji i balkonów w centrum miasta."
      },
      {
        icon: iconWoda,
        title: "Wilgoć",
        description: "Problemy z izolacją przeciwwilgociową w starszym budownictwie."
      }
    ]
  },

  {
    name: "Dąbrowa Górnicza",
    locative: "w Dąbrowie Górniczej",
    lat: 50.3309,
    lng: 19.2079,
    slug: "dabrowa-gornicza",
    seoTitle: "Przegląd i Odbiory Budowlane Dąbrowa Górnicza (400/600 zł)",
    seoDescription: "Przeglądy budowlane 5-letnie (400 zł, pakiet 900 zł) i odbiory budowlane mieszkań/domów (600 zł) w Dąbrowie Górniczej (Gołonóg, Ząbkowice). PDF w 3h!",
    localDescription: "Dąbrowa to miasto przestrzenne, z dużą ilością terenów zielonych i jezior, ale też przemysłu. Weryfikujemy tu często wpływ wód gruntowych na piwnice.",
    risks: [
      {
        icon: iconWoda,
        title: "Poziom Wód",
        description: "Weryfikacja szczelności piwnic w rejonach blisko zbiorników wodnych."
      },
      {
        icon: iconLogistyka,
        title: "Hale Przemysłowe",
        description: "Przeglądy okresowe obiektów wielkopowierzchniowych i magazynowych."
      },
      {
        icon: iconDewelop,
        title: "Odbiory",
        description: "Pomoc przy odbiorze mieszkań od deweloperów w nowych inwestycjach."
      }
    ]
  },

  {
    name: "Czeladź",
    locative: "w Czeladzi",
    lat: 50.3185,
    lng: 19.0737,
    slug: "czeladz",
    seoTitle: "Przegląd Budowlany Czeladź (400 zł) – Odbiory, Domy, PDF 3h",
    seoDescription: "Kontrola okresowa domów (400 zł, pakiet 5-letni 900 zł) i odbiory budowlane mieszkań (600 zł) w Czeladzi. Protokół do ubezpieczenia i PINB nawet w 3h!",
    localDescription: "Czeladź, najstarsze miasto Zagłębia, wymaga dbałości o historyczną substancję przy jednoczesnym rozwoju stref logistycznych.",
    risks: [
      {
        icon: iconStarowka,
        title: "Stare Miasto",
        description: "Nadzór nad stanem technicznym budynków w zabytkowym układzie urbanistycznym."
      },
      {
        icon: iconLogistyka,
        title: "Obiekty Logistyczne",
        description: "Przeglądy wielkopowierzchniowe (dachy, instalacje ppoż)."
      },
      {
        icon: iconTermoDron,
        title: "Ocieplenia",
        description: "Weryfikacja poprawności wykonania termomodernizacji."
      }
    ]
  },

  {
    name: "Orzesze",
    locative: "w Orzeszu",
    lat: 50.1439,
    lng: 18.7756,
    slug: "orzesze",
    seoTitle: "Przegląd Budowlany Orzesze (400 zł) – Odbiory Domów, PDF 3h",
    seoDescription: "Przegląd budowlany 5-letni domu (400 zł, pakiet 900 zł) i odbiory budowlane przed zakupem (600 zł) w Orzeszu i okolicach. Protokół PDF na e-mail w 3h!",
    localDescription: "Orzesze to dominująca zabudowa jednorodzinna. Skupiamy się tu na przeglądach okresowych domów prywatnych oraz audytach Czyste Powietrze.",
    risks: [
      {
        icon: iconAudyt,
        title: "Domy Prywatne",
        description: "Kompleksowe przeglądy 5-letnie wymagane przez ubezpieczycieli."
      },
      {
        icon: iconInstal,
        title: "Piece i Kotły",
        description: "Doradztwo przy wymianie źródeł ciepła i termomodernizacji."
      },
      {
        icon: iconZielone,
        title: "Otoczenie",
        description: "Wpływ drzewostanu i wód opadowych na fundamenty budynku."
      }
    ]
  },

  {
    name: "Jaworzno",
    locative: "w Jaworznie",
    lat: 50.2034,
    lng: 19.2722,
    slug: "jaworzno",
    seoTitle: "Przegląd Budowlany Jaworzno (400 zł) – Odbiory, Domy, PDF 3h",
    seoDescription: "Przeglądy budowlane 5-letnie (400 zł, pakiet 900 zł) i odbiory budowlane mieszkań oraz domów (600 zł) w Jaworznie. Inżynier PIIB, protokół PDF w 3h!",
    localDescription: "Jaworzno to miasto o dużej powierzchni i zróżnicowanym terenie. Wykonujemy tu przeglądy zarówno w centrum, jak i w dzielnicach podmiejskich.",
    risks: [
      {
        icon: iconZabytki,
        title: "Geologia",
        description: "Miejscowe zapadliska i pustki poeksploatacyjne (płytkie górnictwo)."
      },
      {
        icon: iconDewelop,
        title: "Nowe Domy",
        description: "Kontrola jakości budowy domów w systemie gospodarczym."
      },
      {
        icon: iconAudyt,
        title: "Pomiary",
        description: "Inwentaryzacje budowlane i pomiary powierzchni użytkowej."
      }
    ]
  },

  // --- POŁUDNIE I POŁUDNIOWY WSCHÓD ---

  {
    name: "Mikołów",
    locative: "w Mikołowie",
    lat: 50.1692,
    lng: 18.9044,
    slug: "mikolow",
    seoTitle: "Przegląd Budowlany Mikołów (400 zł) – Odbiory, Domy, PDF 3h",
    seoDescription: "Przeglądy budowlane (400 zł, pakiet 900 zł) i odbiory budowlane domów (600 zł) w Mikołowie (Kamionka, Borowa Wieś). Protokół do polisy i ŚCHE, PDF w 3h!",
    localDescription: "Mikołów to popularne miejsce do życia z dużą ilością nowych inwestycji deweloperskich, które wymagają wnikliwej kontroli przy odbiorze.",
    risks: [
      {
        icon: iconDewelop,
        title: "Jakość Deweloperska",
        description: "Weryfikacja kątów ścian, tynków i wylewek w nowych apartamentach."
      },
      {
        icon: iconZielone,
        title: "Wody Opadowe",
        description: "Problemy z zagospodarowaniem deszczówki na nowych osiedlach."
      },
      {
        icon: iconAudyt,
        title: "Domy Szeregowe",
        description: "Kontrola dylatacji i akustyki w zabudowie szeregowej."
      }
    ]
  },

  // --- PÓŁNOC I ZACHÓD ---

  {
    name: "Tarnowskie Góry",
    locative: "w Tarnowskich Górach",
    lat: 50.4445,
    lng: 18.8555,
    slug: "tarnowskie-gory",
    seoTitle: "Przegląd i Odbiory Budowlane Tarnowskie Góry (400/600 zł)",
    seoDescription: "Przegląd budowlany 5-letni (400 zł, pakiet 900 zł) i odbiory budowlane mieszkań/domów (600 zł + ŚCHE) w Tarnowskich Górach. Inżynier PIIB, PDF w 3h!",
    localDescription: "Miasto Gwarków to specyficzny grunt (dolomit) i historyczne podziemia. Budownictwo tutaj wymaga uwzględnienia stabilności podłoża.",
    risks: [
      {
        icon: iconZabytki,
        title: "Pustki Podziemne",
        description: "Analiza ryzyka związanego z historycznym górnictwem kruszcowym."
      },
      {
        icon: iconStarowka,
        title: "Zabytki",
        description: "Nadzór nad remontami budynków objętych ochroną konserwatorską."
      },
      {
        icon: iconWoda,
        title: "Wilgoć",
        description: "Ochrona przed wilgocią w starych piwnicach i przyziemiach."
      }
    ]
  },

  {
    name: "Pyskowice",
    locative: "w Pyskowicach",
    lat: 50.3981,
    lng: 18.6277,
    slug: "pyskowice",
    seoTitle: "Przegląd Budowlany Pyskowice (400 zł) – Odbiory Domów, PDF 3h",
    seoDescription: "Kontrola okresowa domów (400 zł, pakiet 5-letni 900 zł) i odbiory budowlane (600 zł) w Pyskowicach. Dojazd w cenie, protokół PDF do polisy nawet w 3h!",
    localDescription: "Obsługujemy zarówno zabytkowe kamienice w centrum Pyskowic, jak i nową zabudowę jednorodzinną. Gwarantujemy terminy w ciągu 48h dla mieszkańców powiatu gliwickiego.",
    risks: [
      {
        icon: iconStarowka,
        title: "Stare Miasto",
        description: "Ocena stanu więźby dachowej i stropów w zabudowie rynkowej."
      },
      {
        icon: iconTermoDron,
        title: "Czyste Powietrze",
        description: "Audyty energetyczne dla domów jednorodzinnych."
      },
      {
        icon: iconKolej,
        title: "Kolej",
        description: "Wpływ drgań od węzła kolejowego na konstrukcję pobliskich budynków."
      }
    ]
  },

  {
    name: "Rybnik",
    locative: "w Rybniku",
    lat: 50.0956,
    lng: 18.542,
    slug: "rybnik",
    seoTitle: "Przegląd Budowlany Rybnik (400 zł) – Odbiory, Domy, PDF 3h",
    seoDescription: "Przeglądy budowlane 5-letnie (400 zł, pakiet 900 zł) i odbiory budowlane mieszkań/domów (600 zł) w Rybniku. Szkody górnicze, protokół PDF na e-mail w 3h!",
    localDescription: "Rybnik to miasto, które mocno stawia na walkę ze smogiem. Nasze usługi tutaj często dotyczą termomodernizacji i wymiany źródeł ciepła.",
    risks: [
      {
        icon: iconTermoDron,
        title: "Smog i Termo",
        description: "Audyty kompleksowe budynków w celu zmniejszenia niskiej emisji."
      },
      {
        icon: iconZabytki,
        title: "Szkody",
        description: "Weryfikacja wpływu eksploatacji węgla w dzielnicach południowych."
      },
      {
        icon: iconWoda,
        title: "Kanalizacja",
        description: "Sprawdzanie poprawności podłączeń do nowych sieci kanalizacyjnych."
      }
    ]
  }
];