# Plan Reklamowy Google Ads (Search) – `przeglady-domu.com`

**Właściciel:** mgr inż. Przemysław Rakotny (`SLK/2122/OWOK/08`, rejestr ŚCHE nr `38909`)  
**Obszar:** Gliwice + aglomeracja śląska (promień 35–45 km / 20 miast Śląska)  
**Strona:** https://przeglady-domu.com/ | **Tel.:** `690 029 414`  
**Powiązany dokument:** [PLAN_WIZYTOWKI_GBP.md](./PLAN_WIZYTOWKI_GBP.md)

---

## 1. Strategia i matematyka opłacalności (ROI)

Reklamy uruchamiamy **wyłącznie w Sieci Wyszukiwania Google (Google Search)** — docieramy do klientów z natychmiastową intencją zakupu (polisa/OWU, termin odbioru od dewelopera, zakup domu, kontrola instalacji).

| Wariant testowy | Budżet dzienny | Budżet miesięczny | Szac. kliknięcia (CPC 3–6 zł) | Szac. leady (CR 6–10%) | Szac. CPA | Średnia wartość zlecenia |
|---|---:|---:|---:|---:|---:|---:|
| **Ostrożny test** | `30 zł` | `~900 zł` | `150–250` | `10–20` | `45–80 zł` | `400–900 zł` |
| **Optymalny start** | `50 zł` | `~1 500 zł` | `250–400` | `18–35` | `40–75 zł` | `400–900 zł` |
| **Skalowanie (sezon)** | `80–100 zł` | `~2 500–3 000 zł` | `450–750` | `35–65` | `40–70 zł` | `600–900 zł` |

> **Zasada priorytetu marży:**
> 1. Najpierw reklamujemy usługi o najwyższej marży jednostkowej: **Przegląd 5-letni / Pakiet (`400 zł` / `900 zł`)** oraz **Odbiór techniczny mieszkania/domu (`600 zł` + ŚCHE)**.
> 2. Na sam przegląd gazowy (`250 zł`) nie przepalamy osobnego wysokiego CPC — sprzedajemy go głównie jako część **Pakietu 5-letniego za `900 zł`** (budowlany + elektryczny + gazowy, bez kominiarskiego).

---

## 2. Obowiązkowa konfiguracja konta i kampanii (Tryb Eksperta)

### A. Profil płatności i konto (`ads.google.com`)
- **Logowanie:** to samo konto Google co GA4 i GSC (`przemek.rakotny@gmail.com`).
- **Typ konta płatności (ważne przy działalności nierejestrowanej / NDG):** wybierz **Osoba fizyczna** (bez NIP-u firmowego VAT-UE), aby uniknąć obowiązku rejestracji VAT-UE przy fakturach z Google Ireland.
- **Kod promocyjny na start:** aktywuj ofertę powitalną Google dla nowych kont — na panelu Twojej wizytówki GBP czeka już aktywny voucher **`1 200 zł` na Google Ads** (*Odbierz środki*).
- **Tryb tworzenia kampanii:** na pierwszym ekranie kliknij mały link **„Przełącz na tryb eksperta”** → **„Utwórz kampanię bez korzystania z podpowiedzi dotyczących celu”** → **„Sieć wyszukiwania”**.

### B. Ustawienia kampanii (NIE pomijaj żadnego!)
- **Sieci:**
  - `[x]` Sieć wyszukiwania Google
  - `[ ]` **WYŁĄCZ** „Uwzględnij partnerów w sieci wyszukiwania Google”
  - `[ ]` **WYŁĄCZ** „Uwzględnij sieć reklamową Google (Display)”
- **Lokalizacja:**
  - Wpisz `Gliwice` (promień **40 km**) LUB dodaj dokładnie 20 miast Śląska: *Gliwice, Zabrze, Katowice, Bytom, Ruda Śląska, Chorzów, Świętochłowice, Mikołów, Tarnowskie Góry, Piekary Śląskie, Siemianowice Śląskie, Sosnowiec, Dąbrowa Górnicza, Będzin, Czeladź, Tychy, Knurów, Rybnik, Mysłowice, Orzesze*.
  - Rozwiń **Opcje lokalizacji** → wybierz **„Obecność: osoby znajdujące się w wybranych lokalizacjach lub często je odwiedzające”** *(NIGDY domyślne „Obecność lub zainteresowanie”!)*.
- **Języki:** `Polski`.
- **Strategia ustalania stawek (na start — pierwsze 14–21 dni):**
  - **Maksymalizacja liczby kliknięć** z ustawionym **maksymalnym limitem stawki CPC = `6,50 zł`** (chroni przed przepaleniem pojedynczym kliknięciem za 20 zł).
  - Po zebraniu min. **15–20 realnych konwersji** (`generate_lead` + `phone_click`) przełącz na **Maksymalizacja liczby konwersji** (z opcjonalnym docelowym CPA `60–80 zł`).
- **Harmonogram wyświetlania reklam:**
  - Pon–Pt `07:00–22:00`, Sob–Nd `08:00–21:00` (wyłączamy środek nocy `22:00–07:00`, gdzie klikalność bywa przypadkowa).
- **Automatyczne tagowanie (`gclid`):** włączone (domyślne).
- **Szablon śledzenia (poziom konta / kampanii):**
  ```text
  {lpurl}?utm_source=google&utm_medium=cpc&utm_campaign={campaignid}&utm_term={keyword}
  ```

---

## 3. Śledzenie konwersji (GA4 ↔ Google Ads — już gotowe w kodzie!)

Na `przeglady-domu.com` (desktop + mobile `/m/`) działają już zdarzenia GA4 (`G-032BEY0YZ9`) oraz zapis `gclid` przy zgłoszeniach w Firestore:
1. W **GA4** (`Administracja → Łączenie z usługami → Google Ads`) połącz usługę `przeglady-domu` (`525463473`) ze swoim kontem Google Ads.
2. W **Google Ads** (`Cele → Konwersje → Nowe działanie powodujące konwersję → Importuj → Google Analytics 4`) zaimportuj:
   - **`generate_lead`** → ustaw jako **Działanie główne (Primary)** (wysłanie formularza `/form` i `/zamow`).
   - **`phone_click`** → ustaw jako **Działanie główne (Primary)** (kliknięcie `tel:690029414`).
   - **`form_start`** → ustaw jako **Działanie pomocnicze (Secondary)** (tylko do obserwacji, NIE optymalizuj pod nie stawek!).

---

## 4. Struktura kampanii — 3 gotowe Grupy Reklam (copy-paste)

### GRUPA 1: Przegląd Budowlany i 5-letni (400 zł / Pakiet 900 zł)
- **Docelowy URL:** `https://przeglady-domu.com/przeglad-budowlany`
- **Ścieżka wyświetlana:** `przeglady-domu.com / przeglad-5-letni / slask`

**Słowa kluczowe (TYLKO dopasowanie do wyrażenia `"..."` i ścisłe `[...]`):**
```text
"przegląd budowlany śląsk"
"przegląd budowlany gliwice"
"przegląd budowlany katowice"
"przegląd budowlany zabrze"
"przegląd budowlany rybnik"
"przegląd budowlany tychy"
"przegląd budowlany tarnowskie góry"
"przegląd 5 letni domu"
"przegląd 5 letni domu cena"
"przegląd 5-letni budynku śląsk"
"przegląd techniczny domu"
"przegląd techniczny budynku"
"przegląd domu do ubezpieczenia"
"przegląd budynku do polisy"
"okresowy przegląd budowlany"
"kontrola okresowa domu jednorodzinnego"
[przegląd budowlany śląsk]
[przegląd 5 letni domu śląsk]
[przegląd domu do ubezpieczenia]
```

**Nagłówki RSA (wszystkie ≤ 30 znaków):**
1. `Przegląd Budowlany Śląsk 400zł`
2. `Pakiet 5-letni Domu – 900 zł`
3. `Protokół PDF na Maila w 3h`
4. `Uprawniony Inżynier PIIB`
5. `Ważny Protokół do Polisy OWU`
6. `Termin Nawet w 48h – Śląsk`
7. `Zamów Online Bez Logowania`
8. `Gliwice, Katowice, Zabrze`
9. `Płatność Dopiero Po Wizycie`
10. `Przegląd 5-letni art. 62 PB`
11. `Budowlany + Elektryczny + Gaz`
12. `SLK/2122/OWOK/08 – Inżynier`

**Opisy RSA (wszystkie ≤ 90 znaków):**
1. `Przegląd 5-letni domu (400 zł) lub pakiet z elektryką i gazem (900 zł). PDF w 3 godziny!`
2. `Zabezpiecz dom i polisę (OWU) z art. 62 PB. Płatność po wizycie, zamówienie w 60 sekund.`
3. `Uprawnienia SLK/2122/OWOK/08 + elektryk SEP. Gliwice, Katowice, Zabrze i cały Śląsk.`
4. `Bez zakładania konta i bez ukrytych kosztów. Wybierz termin online lub zadzwoń teraz.`

---

### GRUPA 2: Odbiór Techniczny Mieszkania / Domu (600 zł + ŚCHE 38909)
- **Docelowy URL:** `https://przeglady-domu.com/odbior-techniczny`
- **Ścieżka wyświetlana:** `przeglady-domu.com / odbior-techniczny / slask`

**Słowa kluczowe:**
```text
"odbiór mieszkania od dewelopera"
"odbiór mieszkania gliwice"
"odbiór mieszkania katowice"
"odbiór mieszkania śląsk"
"odbiór techniczny mieszkania"
"odbiór techniczny domu"
"odbiory budowlane tarnowskie góry"
"odbiory budowlane gliwice"
"odbiory budowlane katowice"
"sprawdzenie domu przed zakupem"
"przegląd domu przed zakupem śląsk"
"inżynier odbiór mieszkania"
"odbiór mieszkania cena"
[odbiór mieszkania od dewelopera śląsk]
[odbiór techniczny mieszkania śląsk]
[sprawdzenie domu przed zakupem śląsk]
```

**Nagłówki RSA (wszystkie ≤ 30 znaków):**
1. `Odbiór Mieszkania Śląsk 600zł`
2. `Odbiór od Dewelopera – Śląsk`
3. `Przegląd Domu Przed Zakupem`
4. `Inżynier PIIB – Normy PN`
5. `Termowizja, Laser, Wilgoć`
6. `Wykonujemy Też ŚCHE (38909)`
7. `Protokół PDF Nawet w 3h`
8. `Wykryjemy Wady i Szkody`
9. `Gliwice, Katowice, Rybnik`
10. `Bez Logowania – Termin w 48h`

**Opisy RSA (wszystkie ≤ 90 znaków):**
1. `Odbiór mieszkania od dewelopera lub domu przed zakupem za 600 zł. Normy PN i termowizja.`
2. `Wykrywamy usterki tynków, wylewek, okien, wilgoć i szkody górnicze na całym Śląsku.`
3. `Uprawnienia budowlane SLK/2122/OWOK/08. Możemy też wystawić ŚCHE (wpis nr 38909).`
4. `Stała cena 600 zł, płatność po odbiorze. Zarezerwuj wizytę inżyniera online w minutę.`

---

### GRUPA 3 (opcjonalna / faza 2): Przegląd Elektryczny SEP (400 zł) oraz Dron & Termowizja
- **Docelowy URL A (Elektryka):** `https://przeglady-domu.com/przeglad-elektryczny`
- **Docelowy URL B (Dron/Termowizja):** `https://przeglady-domu.com/inspekcje-dronem-termowizja`

**Słowa kluczowe:**
```text
"przegląd elektryczny domu śląsk"
"pomiary elektryczne do ubezpieczenia"
"pomiary elektryczne gliwice"
"pomiary elektryczne katowice"
"przegląd instalacji elektrycznej 5 letni"
"inspekcja dachu dronem śląsk"
"badanie termowizyjne domu śląsk"
"kamera termowizyjna gliwice"
"kamera termowizyjna katowice"
```

**Nagłówki RSA (wszystkie ≤ 30 znaków):**
1. `Przegląd Elektryczny 400 zł`
2. `Pomiary SEP E/D – Do Polisy`
3. `Inspekcja Dachu Dronem 4K`
4. `Termowizja Domów i Dachów`
5. `Bez Rusztowań – Cały Śląsk`
6. `Protokół PDF na Maila w 3h`
7. `Szkody po Wichurze i PV`
8. `Uprawniony Inżynier Śląsk`

**Opisy RSA (wszystkie ≤ 90 znaków):**
1. `Obowiązkowe 5-letnie pomiary elektryczne (SEP E/D) za 400 zł lub w pakiecie za 900 zł.`
2. `Przegląd dachu dronem 4K i termowizja na Śląsku — mostki termiczne, przecieki, panele PV.`
3. `Oficjalny protokół ważny dla ubezpieczyciela (OWU) na e-mail nawet w 3 godziny.`

---

## 5. Lista wykluczających słów kluczowych (Negative Keywords — wklej OD DNIA 1!)

W Google Ads utwórz wspólną listę wykluczeń na poziomie kampanii i wklej dokładnie poniższą listę (chroni budżet przed kliknięciami motoryzacyjnymi, kominiarskimi, darmowymi PDF-ami i innymi województwami):

```text
samochód
samochodu
samochodowy
auto
auta
pojazd
pojazdów
motocykl
skp
stacja kontroli
rejestracyjny
dowód rejestracyjny
diagnostyka samochodowa
g607
dvgw
kamper
kampera
przyczepa
przyczepy
kemping
kempingowy
kominiarz
kominiarski
kominiarskie
czyszczenie komina
sadza
przewód dymowy
przewody dymowe
wzór
szablon
pdf wzór
darmowy
za darmo
bezpłatny
chomikuj
doc
docx
jak zrobić
samemu
praca
oferty pracy
zatrudnię
kurs
szkolenie
egzamin
uprawnienia jak zdobyć
serwis kotła
serwis pieca
naprawa pieca
naprawa kotła
hydraulik
elektryk awaria
pogotowie elektryczne
pogotowie gazowe
warszawa
kraków
wrocław
poznań
gdańsk
szczecin
łódź
lublin
białystok
rzeszów
bydgoszcz
toruń
olsztyn
kielce
opole
częstochowa
bielsko
bielsko-biała
allegro
olx
leroy
castorama
obi
wikipedia
ustawa tekst
isap
forum
```

---

## 6. Zasoby (rozszerzenia) reklamy – zwiększają CTR o 15–25%

1. **Zasób połączeń (Telefon):** `+48 690 029 414` (wyświetlany w godzinach Pon–Pt `07:00–20:00`, Sob `08:00–15:00`).
2. **Zasób lokalizacji:** po weryfikacji wizytówki połącz konto Google Business Profile z Google Ads.
3. **Linki do podstron (Sitelinks — 4 szt.):**
   - `Zamów Przegląd Online` → `/form` (*Wybierz zakres, sprawdź cenę z góry i zarezerwuj termin w 60 sekund.*)
   - `Pakiet 5-letni (900 zł)` → `/przeglad-budowlany` (*Budowlany + elektryczny SEP + gazowy. Protokół PDF nawet w 3h.*)
   - `Odbiór Mieszkania (600 zł)` → `/odbior-techniczny` (*Odbiór od dewelopera i rynek wtórny. Możliwość wykonania ŚCHE 38909.*)
   - `Dron i Termowizja Śląsk` → `/inspekcje-dronem-termowizja` (*Inspekcja dachu 4K, wykrywanie strat ciepła, wilgoci i awarii PV.*)
4. **Objaśnienia (Callouts — każde ≤ 25 znaków):**
   - `Protokół PDF w 3 godziny`
   - `Jawne ceny – bez niespodz.`
   - `Płatność po wizycie`
   - `Termin nawet w 48h`
   - `Uprawnienia PIIB i SEP`
   - `Bez zakładania konta`
5. **Zasób z cenami (Price Extensions — język PL, waluta PLN, typ: Usługi):**
   - `Pakiet 5-letni domu` — `900 zł` (`/form`)
   - `Przegląd budowlany` — `400 zł` (`/przeglad-budowlany`)
   - `Przegląd elektryczny SEP` — `400 zł` (`/przeglad-elektryczny`)
   - `Odbiór techniczny` — `600 zł` (`/odbior-techniczny`)
   - `Przegląd gazowy` — `250 zł` (`/przeglad-gazowy`)
   - `Wentylacja grawitacyjna` — `350 zł` (`/przeglad-wentylacyjny`)

---

## 7. Harmonogram optymalizacji po uruchomieniu (15 minut raz w tygodniu)

| Moment | Co sprawdzić i zrobić |
|---|---|
| **Dzień 1–3** | Sprawdź czy reklamy przeszły moderację, czy wpadają kliknięcia z właściwych miast Śląska i czy GA4 rejestruje parametr `utm_medium=cpc` / `gclid`. |
| **Dzień 7** | Wejdź w **Statystyki → Wyszukiwane hasła (Search Terms)**. Dodaj do wykluczeń każde nietrafione hasło (np. kominiarz, inne miasto, „wzór”). Sprawdź, które 3–5 fraz dało pierwsze telefony/formularze. |
| **Dzień 14** | Wyłącz grupy/słowa z kosztem > 100 zł i 0 konwersjami. Jeśli średni CPA < 80 zł, zostaw budżet lub delikatnie zwiększ stawkę na najlepiej konwertujących frazach. |
| **Dzień 21–30** | Jeśli kampania zebrała min. 15 konwersji (`generate_lead` + `phone_click`), przełącz strategię z *Maksymalizacji kliknięć* na **Maksymalizację liczby konwersji**. Porównaj wynik w cotygodniowym raporcie `npm run report:marketing`. |
