# Audyt merytoryczny i SEO bloga `przeglady-domu.com` (29 artykułów)

**Data i stan prawny audytu:** `01.01.2027`  
**Zakres:** wszystkie **29 wpisów** z kolekcji Firestore `posts` zweryfikowane pod kątem:
1. zgodności z polskim prawem budowlanym (art. 62, 62a, 60b/64, 29, 59i, 91a, 93 PB), Warunkami Technicznymi (WT), normami (PN-HD 60364-6, PN-83/B-03430, PN-EN 1992-1-1, PN-EN 1775), rozp. MSWiA ppoż. (czujki 2024–2030, czyszczenie kominów), CEEB/c-KOB, reformą planistyczną 2026 i metodologią ŚCHE,
2. spójności z ofertą i cennikiem `przeglady-domu.com` (budowlany `400 zł`, elektryczny `400 zł` – Marcin Wróbel SEP, gazowy `250 zł`, wentylacja grawitacyjna `350 zł`, odbiór techniczny mieszkania/domu `600 zł`, pakiet 5-letni budowlany + elektryczny + gaz **bez kominiarskiego** `900 zł`, brak dopisku „brutto”, USP: **protokół PDF w 3h ad hoc**, wizyta w 48h, bez logowania, Śląsk / Gliwice),
3. jakości redakcyjnej, kanibalizacji fraz i higieny technicznej SEO.

---

## 1. Diagnoza ogólna — problemy systemowe na całym blogu

> [!CAUTION]
> **28 z 29 wpisów** (wszystkie poza najnowszym #27 o szkodach budowlanych i OWU) nie zawiera aktualnego cennika ani USP portalu, a w **kilkunastu artykułach występują poważne błędy prawne i inżynierskie** (typowe halucynacje surowych tekstów AI), które podważają wiarygodność uprawnionego inżyniera (`SLK/2122/OWOK/08`, ŚCHE `38909`) i wprost szkodzą sprzedaży.

| Problem systemowy | Skala | Wpływ |
|---|---|---|
| **Brak daty publikacji (`date`)** | **25 / 29 wpisów** | Blog sortuje losowo (jako `1970-01-01`), Google widzi brak świeżości |
| **Brak tagów (`tags: []`)** | **23 / 29 wpisów** | Słabsze powiązania tematyczne |
| **Krzaki kodowania UTF-8 (``)** | **6 wpisów** (#2, #3, #4, #7, #19, #20 + `wpywu` w #28) | Wygląda amatorsko i obniża zaufanie |
| **Literówki i chaos w kategoriach** | `"przegądy techniczn"` (#3), `"ustarki"` (#5), `"przeglady techniczne"` (#5), puste `CATS` (#4, #21), duplikaty `ubezpieczenie` / `ubezpieczenia` | Rozbite filtry na `/blog` |
| **Brak zdjęcia głównego (`src`)** | **2 wpisy** (#11, #21) + kompromitująca nazwa pliku `ChatGPT Image 12 maj 2025...png` (#20) | Słaby CTR i sygnał AI |
| **Nieaktualny rok (2025 / 2026)** | #4 (`2025`), #6 (`2026`), #13 (`2025`), #14 (stara uchwała antysmogowa), #21 (brak Planu Ogólnego 2026) | Spadek klikalności i błędy prawne w 2027 r. |
| **Niespójne / zaniżone ceny i oferta** | #3 (`100–200 zł` za gaz zamiast `250 zł`), #6 (`od 300 zł`, pakiet bez gazu `700–1500 zł`), #25 (sugeruje usługi kominiarskie dym/spaliny!), #28 („darmowa wycena” w B2C) | Dezorientacja klienta i nietrafione zapytania |
| **Silna kanibalizacja i porzucone serie** | 4 wpisy o ubezpieczeniach (#2, #22, #27, #28), 2 o ŚCHE (#7, #8), 4 o wentylacji/nawiewnikach (#9, #16, #18, #29), porzucona seria „15 rzeczy” urwana na 5/15 (#1, #11–#14) | Artykuły konkurują ze sobą w Google |

---

## 2. TOP 10 krytycznych błędów merytorycznych (priorytet P0 — do natychmiastowej naprawy)

1. **#14 (`brytNWqN3zA8GU23WklC`):** Wprost napisano: *„przegląd elektryczny (w domach jednorodzinnych nie jest obowiązkowy, ale niektórzy robią)”*. **Rażący fałsz wobec art. 62 ust. 1 pkt 2 PB** (obowiązkowy co 5 lat również w domach jednorodzinnych!) i samobój sprzedażowy (sprzedajesz go za `400 zł` / w pakiecie `900 zł`).
2. **#5 (`swEYfSsmlWW59XtMcyka`):** Twierdzi, że przegląd elektryczny robi się *„co 5–10 lat”* (fałsz: maks. co **5 lat**), w całym tekście wiszą surowe tokeny AI **`[UQ_1]`–`[UQ_10]`**, a artykuł jest **urwany w pół zdania** na nagłówku tabeli.
3. **#25 (`yBb8YzBZODw2Wshy0yF4`):** Cały artykuł promuje przegląd kominiarski **bez zastrzeżenia, że nie wykonujesz kontroli przewodów dymowych/spalinowych**, a dodatkowo ma **7 poważnych błędów prawnych**: podaje `art. 62 ust. 5` jako podstawę mandatu (zamiast `art. 93 pkt 8`), myli CEEB z c-KOB i przypisuje je PINB zamiast GUNB, oraz **błędnie oddaje wentylację mechaniczną kominiarzowi** (art. 62 ust. 6 pkt 2 PB rezerwuje ją wyłącznie dla osób z uprawnieniami budowlanymi!).
4. **#2 (`hFSc1AbpDXGk9J8jqogb`):** 4 krytyczne halucynacje prawne: przypisuje kary więzienia i 100 stawek dziennych **Kodeksowi wykroczeń** (zamiast art. 91a PB), powołuje się na **art. 435 KC** (przedsiębiorstwa wprawiane w ruch siłami przyrody! Zamiast art. 415/434 KC), twierdzi, że **druga kopia każdego protokołu trafia do archiwum PINB** (fałsz dla zwykłych domów!), oraz powołuje **UFG** zamiast Rzecznika Finansowego.
5. **#23 (`vKxAgEeVxiYU2D5nrjaY`):** Twierdzi, że **zarządcy nieruchomości mogą stracić licencję** (zniesiono ją 1.01.2014 r.!), nakazuje wpisywać domy jednorodzinne do **c-KOB** (wyłączone z art. 60b ust. 2 pkt 1 PB!), podaje **mandat do 5000 zł** (mandat maks. 500 zł, 5000 zł to grzywna sądowa), oraz zawiera **niebezpieczne błędy elektryczne** (RCD w 2-żyłowym TN-C bez ostrzeżenia, uziom do poprawy pętli w TN, „kilka omów” jako dobry wynik ciągłości PE, B16 na oświetlenie 1,5 mm²).
6. **#20 (`Zs1NIr3nQW8HYASWuyOW`):** Błędy konstruktorskie w tekście podpisanym przez inżyniera budownictwa: **nieistniejąca klasa ekspozycji `XC0`** (w EC2 jest `X0`), wklejanie prętów CFRP ***„wzdłuż pęknięcia”*** (zamiast w poprzek!), iniekcja epoksydowa *„do 0,3–0,5 mm”* (zamiast *od*), zgłaszanie przebudowy konstrukcji do **PINB** (zamiast starosty/prezydenta), brak wzmianki o **szkodach górniczych na Śląsku** (za to trzęsienia ziemi i mosty!), 5 krzaków UTF-8 i plik `ChatGPT Image 12 maj 2025...png`.
7. **#19 (`mE1sGoR65eJ6uWy2YZPA`) oraz #7–#8 (`J02eVEuUMwQ0QYCnYsDR`, `9wDJ0UfU8Oy0Sare0yM9`):** Kompromitujące dla uprawnień ŚCHE `38909`: w #19 pięciokrotnie pomylono **EU z EK/EP** (twierdząc, że bufor ciepła, kolektory czy sprawność kotła obniżają EU!), w #8 podano **`w_i = 1,2`** dla gazu (jest `1,1`), **`U ≤ 0,25`** dla dachu (WT 2021: `0,15`), wymyśloną normę **`UOZE ≥ 10%`**, **`ECO₂` w kg zamiast ton**, a w #7 stwierdzono, że *„Czyste Powietrze jest dla nowych domów”* i wliczono oświetlenie do EU budynku mieszkalnego.
8. **#4 (`DJ3lJx4sI9an1ze13hO4`) i #24 (`2SRu4Riow0NAGtObFULo`):** Błędne uprawnienia do przeglądu gazowego — podają **SEP E** („eksploatacja” / „E lub D”), gdy **art. 62 ust. 5 PB wymaga kategorii D (dozór)** lub uprawnień budowlanych. Dodatkowo w #3 (`CHGJ4d57yd629OwsqBOC`) pomylono częstotliwość czyszczenia kominów (§ 34 MSWiA: 4×/2×/1×, nie „raz do roku”), pominięto montaż czujnika **LPG przy podłodze**, zaniżono cenę gazu do `100–200 zł` i pominięto nowelizację MSWiA o obowiązkowych czujkach dymu/czadu (2024–2030).
9. **#18 (`Kczlw3oiRomPK2aripiF`), #29 (`rcjbgXPe6WbaJzhK3gPj`) i #16 (`UcCDiP7IlDkSkF211SZj`):** Seria błędów normowych w wentylacji: kuchnia gazowa zaniżona do **`50 m³/h`** (wg PN-83/B-03430 zawsze **`70 m³/h`**!), drzwi łazienkowe **`200 cm²`** zamiast **`220 cm²`** (§ 79 WT), kanał **`200 cm²`** zamiast **`160 cm²`**, fałsz że prawo nie wymaga nawiewników (wbrew **§ 155 ust. 3 WT**), zhalucynowane modele nawiewników (`Fakro V40` jako „antysmogowy”) oraz surowe, zepsute linki `[Nazwa artykułu]` bez URL w #9 i #18.
10. **#11 (`F2zxEuv0mz2w0k4pKmRb`), #21 (`2yvdbCNYOEt3tg8HoeWs`) i #28 (`W10qFWi8h4TRwJNKeDbL`):** W #11 **zmyślony przez AI cytat z Prawa budowlanego** o stosunkach sąsiedzkich (nie istnieje!), w #21 skrót **`PZP`** zamiast **MPZP**, brak reformy **Planu Ogólnego Gminy (2026)** i puste pole `BODY`, a w #28 **wycięte puste listy po dwukropkach** (zostało 235 słów z krzakiem `wpywu`).

---

## 3. Pełna macierz decyzji dla wszystkich 29 artykułów

### A. DO USUNIĘCIA (+ przekierowanie 301) — 4 wpisy
*(W obecnej formie szkodzą jakości domeny w Google i wizerunkowi eksperta.)*

| # | ID | Tytuł (skrót) | Słowa | Dlaczego usunąć i dokąd przekierować (301) |
|---|---|---|---:|---|
| **#5** | `swEYfSsmlWW59XtMcyka` | Dom bez niespodzianek: 10 awarii... | 5644 | Tokeny `[UQ_1..10]`, urwany tekst, błąd „elektryka co 5–10 lat”, 9× ślepy CTA, kat. `ustarki` → **301 na `/blog`** (lub napisać od zera zwięzłe 1200 słów) |
| **#11** | `F2zxEuv0mz2w0k4pKmRb` | Kupujesz dom? Cz. 5/15 (sąsiedzi) | 410 | Fałszywy cytat z PB, brak zdjęcia, absurdalna anegdota o deweloperze, porzucona seria → **301 na zbiorczy poradnik zakupowy** (wpleść 1 akapit o wywiadzie sąsiedzkim i szkodach górniczych) |
| **#21** | `2yvdbCNYOEt3tg8HoeWs` | Plan Zagospodarowania Przestrzennego | 594 | Błędny skrót `PZP`, fałsz MPZP vs WZ, brak Planu Ogólnego 2026, brak zdjęcia, puste `BODY`, 100% generyczny AI → **301 na `/odbior-techniczny`** (lub napisać nowy poradnik 2027 o sprawdzeniu działki + POG) |
| **#28** | `W10qFWi8h4TRwJNKeDbL` | Ubezpieczenia a koszty eksploatacji | 235 | Wycięte puste listy po dwukropkach, `wpywu`, ekstremalny thin content, kanibalizacja z #27, „darmowa wycena” → **301 na #27** |

---

### B. DO POŁĄCZENIA (likwidacja kanibalizacji + 301) — 11 wpisów → 4 silne filary

| Grupa tematyczna | Wpisy do scalenia | Docelowy artykuł-filar | Kluczowe poprawki przy scaleniu |
|---|---|---|---|
| **1. Ubezpieczenia i OWU** | **#22** (`C03KcRxYbGqMywbvBY3H`, 366 sł.) → wchłonąć w **#27** (`OdWXk0to7JJtpaS4yD7e`, 495 sł.) *(+ 301 z #28)* | **#27** *Szkody budowlane a ubezpieczenie domu (OWU)...* (rozbudować do ~1000 sł.) | Wpleść case pożaru instalacji i wichury z #22 (usunąć fałsz o „automatycznym niedbalstwie”), dopisać art. 827 KC, art. 62 ust. 2 PB, e-protokół CEEB, wizytę w 48h, poprawić `6,60`→`6,67 zł`, dodać linkowanie wewnętrzne |
| **2. Zakup domu (porzucona seria 15 części)** | **#1** (Cz. 1/15 KW), **#12** (Cz. 2/15 Pozwolenia), **#13** (Cz. 3/15 Użytkowanie wieczyste), **#14** (Cz. 4/15 Stan techniczny) *(+ 301 z #11)* | **1 kompletny poradnik-filar:** *Kupujesz dom? Kompletna checklista prawno-techniczna [2027]* (albo 2 osobne: część prawna + część techniczna) | Usunąć fikcję „15 rzeczy”, emoji `🏡` ze sluga, literówki `Cześć`/`Pozwoleniu`/spację na końcu tytułu; **pilnie usunąć kłamstwo z #14 o nieobowiązkowej elektryce**, poprawić treść zupełną KW (#1), art. 59i/37/EDB (#12), wygasłe bonifikaty SP i US→gmina (#13), śląską uchwałę antysmogową 2026/2028 (#14), dodać mocne CTA na **odbiór techniczny (600 zł)** |
| **3. Świadectwo energetyczne (ŚCHE)** | **#7** (`J02eVEuUMwQ0QYCnYsDR`, 1938 sł.) + **#8** (`9wDJ0UfU8Oy0Sare0yM9`, 2149 sł.) | **1 autorytatywny poradnik ŚCHE [2027]** (z 301 z drugiego) | Naprawić błędy: `w_i = 1,1` dla gazu, dach `U ≤ 0,15`, wykreślić `UOZE ≥ 10%`, poprawić `ECO₂` na **tony**, usunąć oświetlenie z EU i błąd o „Czystym Powietrzu dla nowych domów”, zaktualizować ceny gazu i EPBD 2027, usunąć „Rockwool” i „gest wdzięczności”, zdecydować czy sprzedajesz ŚCHE czy odbiór `600 zł` |
| **4. Wentylacja i nawiewniki okienne** | **#9** (349 sł.) + **#18** (402 sł.) → **Filar A (Wentylacja)**<br>**#16** (362 sł.) + **#29** (300 sł.) → **Filar B (Nawiewniki)** *(lub 1 mocny filar)* | **2 pełne poradniki (~1100 sł. każdy)** z 301 ze scalonych thin-contentów | Naprawić normy: kuchnia gazowa **`70 m³/h`**, el. >3 os. `50 m³/h`, kanał `160 cm²`, drzwi łazienkowe **`220 cm²`** (§ 79 WT), nawiewniki `20–50 m³/h` i obowiązek z **§ 155 ust. 3 WT** + **§ 150 ust. 9** i **§ 170 WT**; usunąć halucynacje modeli (`Fakro V40`), naprawić zepsute linki `[...]`, dodać ofertę pomiaru anemometrem (**350 zł**, bez kominiarskiego dym/spaliny) |

---

### C. DO ZOSTAWIENIA I PILNEJ POPRAWY — 9 wpisów

| # | ID | Tytuł (skrót) | Słowa | Najważniejsze błędy do poprawy |
|---|---|---|---:|---|
| **#2** | `hFSc1AbpDXGk9J8jqogb` | Brak przeglądów – konsekwencje prawne i OWU | 1566 | Naprawić: KW→art. 91a/93 PB, art. 435→415/434 KC, wykreślić fałsz o kopii w PINB, UFG→Rzecznik Finansowy, zweryfikować/usunąć sygnatury wyroków, usunąć Generali Home Assistance, naprawić ``, dodać cennik/USP/datę |
| **#3** | `CHGJ4d57yd629OwsqBOC` | Coroczny przegląd instalacji gazowej | 3089 | Skrócić o ~40%, poprawić mandat (`500 zł` vs `5000 zł` sąd), § 34 MSWiA (`4×/2×/1×`), dodać czujnik **LPG przy podłodze** i obowiązek czujek MSWiA (2024–2030), oddzielić serwis kotła i kominiarza, poprawić cenę z `100–200 zł` na **`250 zł`** + USP, dopisać obiecaną sekcję „co zrobić przy wycieku”, naprawić `` i kat. `przegądy techniczn` |
| **#4** | `DJ3lJx4sI9an1ze13hO4` | Czy przegląd jest obowiązkowy w 2025? | 3446 | Zmienić rok **`2025` → `2027`** (+ 301), poprawić **SEP E → D**, dom bez kominka nadal ma wentylację, zaktualizować **c-KOB 2027** (wyłączenie domów jednorodzinnych), skrócić dubel o karach/OWU (zalinkować do #2/#27), dodać tabelę z cennikiem i zakresem (bez kominiarskiego), uzupełnić kat./tagi/datę, naprawić `` |
| **#19** | `mE1sGoR65eJ6uWy2YZPA` | Technologie w energetyce budynków | 2045 | Naprawić **5× pomylone EU z EK/EP**, doprecyzować PV/magazyny i IoT w polskiej metodologii ŚCHE, usunąć ryzykowną reklamę Aluthermo 1 cm od wewnątrz, zaktualizować EPBD 2027, usunąć krzaki UTF-8 (`zuywane`, `cian`) i sklejone zdanie, dodać nr ŚCHE `38909` |
| **#20** | `Zs1NIr3nQW8HYASWuyOW` | Pęknięcia w konstrukcjach żelbetowych | 7102 | Skrócić z 7100 do ~1800 słów pod B2C, poprawić **`XC0`→`X0`**, **CFRP *w poprzek***, epoksyd ***od* 0,2–0,3 mm**, **starosta zamiast PINB**, wyrzucić mosty/trzęsienia ziemi i dopisać **szkody górnicze na Śląsku**, usunąć 5 krzaków UTF-8, osierocone podpisy zdjęć i zmienić nazwę pliku `ChatGPT Image...png`, dodać CTA (`400 zł` / `600 zł`) |
| **#23** | `vKxAgEeVxiYU2D5nrjaY` | Instalacja elektryczna – przepisy i procedura | 5353 | Skrócić o ~50% (usunąć 3× powtórzenia), wykreślić „licencję zarządcy”, poprawić **wyłączenie domów jednorodzinnych z c-KOB**, mandat `500` vs `5000 zł`, normę na `PN-HD 60364-6:2016-07`, dodać art. 62a PB; poprawić **PE (<0,5 Ω, nie kilka Ω)**, **B10 na oświetlenie**, **uziom TT vs TN**, **zakaz RCD na PEN w TN-C**; dodać cenę **`400 zł`** (Marcin Wróbel SEP) / pakiet **`900 zł`** + USP |
| **#24** | `2SRu4Riow0NAGtObFULo` | Instalacja gazowa – obowiązki właściciela | 1094 | Poprawić **SEP E lub D → wyłącznie D** (lub upr. bud.), oddzielić przegląd instalacji od serwisu kotła i kominiarza (CEEB), zaktualizować obowiązek czujek (2024–2030), dodać art. 62 ust. 2 / 60b / 62a PB, poprawić `Z atrucia` i urwane ostatnie zdanie, dodać cenę **`250 zł`** / pakiet **`900 zł`** + USP |
| **#25** | `yBb8YzBZODw2Wshy0yF4` | Przegląd kominiarski w budynkach mieszkalnych | 1485 | Dodać **wyraźny disclaimer ofertowy** (nie wykonujesz dymowych/spalinowych, robisz wentylację grawitacyjną `350 zł` i mechaniczną + pakiet `900 zł` bez kominiarskiego); naprawić wszystkie 7 błędów prawnych (`art. 62 ust. 5`→`93 pkt 8`, WT 2002 vs 1999, § 34 ust. 4 ppoż., CEEB/c-KOB w GUNB nie PINB, **wentylacja mechaniczna = uprawnienia budowlane**, dobrowolność Cechu, usunąć „stal kl. III”, poprawić *„Przewody wentylacyjne usuwa się”*) |
| **#26** | `mR5EcKIq2krzjJV11gvW` | Modernizacja instalacji gazowej – przepisy | 698 | Usunąć sprzeczność dot. zgłoszenia/pozwolenia, poprawić art. 29 ust. 4 pkt 2 (remont) vs art. 29 ust. 3 pkt 3 lit. d (nowa instalacja + kierownik budowy), **wykreślić przemysłową PN-EN 15001** (zostawić PN-EN 1775 + WT § 156–179), zamienić „licencjonowany specjalista” na G3 E/D / upr. bud., dodać CTA `250 zł` i link do #24 |

---

### D. DO ROZBUDOWY (thin content o dużym potencjale sprzedażowym) — 4 wpisy

| # | ID | Tytuł (skrót) | Słowa | Co uzupełnić |
|---|---|---|---:|---|
| **#6** | `tPOCgafDJxfzvLClpd2v` | Ile kosztuje przegląd 5-letni domu w 2026? | 408 | **Priorytet BOFU!** Zmienić rok na **2027** (+ 301), usunąć zaniżone widełki (`300 zł`, pakiet bez gazu) i wstawić **oficjalny cennik przeglady-domu.com** (`400 / 400 / 250 / 350 / 600 / pakiet 900 zł bez kominiarskiego`, bez „brutto”), rozbudować do ~1200 słów o pułapki „przeglądów zza płotu”, dodać współpracę z Marcinem Wróblem SEP, USP (PDF w 3h, 48h, Śląsk, bez logowania) |
| **#10** | `YFAPkYwJh9SVVGlxUGLZ` | Przewodnik: Przegląd 5-letni od A do Z | 414 | Rozbudować z 414 do ~1500 słów (albo scalić z #6): checklista krok po kroku, pełny zakres pomiarów elektrycznych i piorunochronu, kto jakie uprawnienia musi mieć, brak c-KOB w domach jednorodzinnych, cennik i USP |
| **#15** | `AnyISgCpNbwgGPqDOnsL` | Na czym polega przegląd budowlany? | 694 | Rozdzielić pojedynczy przegląd budowlany (`400 zł`) od pakietu (`900 zł`) i elektryki (Marcin Wróbel SEP), wykreślić „certyfikat energetyczny dla ubezpieczyciela” i „uprawnienia w zakresie inspekcji”, uzupełnić art. 62 (obiekty >2000 m² 2×/rok, tabela dla domów jednorodzinnych, brak c-KOB), dodać realny przebieg wizyty i CTA |
| **#17** | `7A8CwzZwlot3ZwwlwW5u` | Ocena instalacji elektrycznej pod kątem bezpieczeństwa | 495 | Usunąć niebezpieczne zachęty DIY do grzebania w rozdzielnicy, zamienić „licencjonowany elektryk” na E+D z pomiarami (art. 62 ust. 5 PB + PN-HD 60364-6), poprawić tag `5-cio letni`→`5-letni`, rozbudować o realne objawy awarii i CTA na `400 zł` (Marcin Wróbel SEP) / `900 zł` *(albo scalić z #23 z 301)* |

*(Uwaga: wpis **#27** — `OdWXk0to7JJtpaS4yD7e` — jest już bardzo dobry merytorycznie i cennikowo; po wchłonięciu #22 i drobnych dopiskach stanie się wzorcowym filarem bloga.)*

---

## 4. Czego brakuje na blogu? (4 wysokokonwertujące tematy do dopisania pod realne usługi i GSC)

Na blogu jest **zero** dedykowanych poradników dla dwóch bardzo rentownych usług w ofercie oraz dla głównej specyfiki lokalnej Śląska:
1. **Odbiór techniczny mieszkania od dewelopera i domu na Śląsku (`600 zł`)** — lista najczęstszych usterek (tynki, wylewki, okna, kąty, termowizja), checklista na dzień odbioru, jak wygląda protokół PDF w 3h. *(Wspiera frazę z GSC `odbiory budowlane tarnowskie góry` oraz stronę `/odbior-techniczny`!)*
2. **Inspekcja dachu dronem i termowizją na Śląsku** — kiedy warto zrobić nalot dronem (po wichurze, przed zakupem domu, wysokie kalenice, fotowoltaika), ile trwa, co widać w podczerwieni. *(Wspiera `/inspekcje-dronem-termowizja`.)*
3. **Szkody górnicze na Śląsku a przegląd budowlany i odszkodowanie** — pęknięcia ścian i fundamentów w Gliwicach, Zabrzu, Rudzie Śląskiej, Bytomiu, Rybniku; jak protokół z przeglądu 5-letniego (`400 zł`) zabezpiecza dowodowo przed roszczeniami do kopalni i TU. *(Ogromny wyróżnik lokalny — konkurencja ogólnopolska tego nie ma!)*
4. **c-KOB w 2027 roku — przewodnik dla wspólnot mieszkaniowych, zarządców i właścicieli hal (B2B)** — kto musi założyć cyfrową Książkę Obiektu Budowlanego, okres przejściowy dla papierowych KOB, kontrole 2× w roku (>2000 m² / >1000 m² dachu), wyłączenie domów jednorodzinnych. *(Wspiera wysokomarżowe leady B2B.)*

---

## 5. Proponowany plan wdrożenia (4 etapy)

- **Faza 1 (Szybkie cięcie strat — 1 sesja):**
  - Usunięcie 4 uszkodzonych wpisów (#5, #11, #21, #28) + dodanie przekierowań 301 w `App.js` / `firebase.json`.
  - Natychmiastowa naprawa krytycznych błędów prawnych/inżynierskich w #14 (elektryka obowiązkowa!), #2, #3, #4, #25 (disclaimer kominiarski + 7 błędów) oraz #6 (aktualizacja cennika na 2027).
  - Uzupełnienie brakujących dat publikacji, naprawa literówek w kategoriach (`przegądy techniczn` → `Przeglądy techniczne`, `ustarki` → `Usterki`) i usunięcie krzaków UTF-8 we wszystkich wpisach.
- **Faza 2 (Konsolidacja kanibalizacji — 1 sesja):**
  - Scalenie #22 → #27 (ubezpieczenia/OWU), #1+#12+#13+#14 (checklista zakupu domu 2027), #7+#8 (ŚCHE 2027) oraz #9+#16+#18+#29 (wentylacja + nawiewniki) z pełnymi przekierowaniami 301.
- **Faza 3 (Odchudzenie i korekta inżynierska kolosów — 1 sesja):**
  - Przepisanie i odchudzenie #23 (elektryka), #20 (żelbet + szkody górnicze Śląsk, zmiana pliku obrazka), #19 (ŚCHE — poprawa EU/EK/EP), #24, #26 oraz rozbudowa #10, #15, #17 z jednolitym cennikiem, USP (PDF w 3h) i linkowaniem wewnętrznym.
- **Faza 4 (Nowe artykuły pod przychód i SEO lokalne):**
  - Publikacja 4 brakujących poradników (odbiór deweloperski `600 zł`, dron/termowizja, szkody górnicze Śląsk, c-KOB 2027 B2B).
