# Automaty, Przekierowania 301 i Harmonogram Serii „Kupujesz dom?” (1–15/15)

**Ostatnia aktualizacja:** `01.01.2027`

---

## 1. Status wszystkich 15 części serii „Kupujesz dom?”

### Opublikowane na produkcji (Cz. 1/15 – Cz. 9/15)
1. **Cz. 1/15:** Księga wieczysta i stan prawny nieruchomości — `/blog/kupujesz-dom-czesc-115-ksiega-wieczysta-i-stan-prawny-nieruchomosci`
2. **Cz. 2/15:** Pozwolenie na budowę, odbiór budynku i dokumentacja techniczna — `/blog/kupujesz-dom-czesc-215-pozwolenie-na-budowe-odbior-budynku-i-dokumentacja-techniczna`
3. **Cz. 3/15:** Użytkowanie wieczyste i opłaty przekształceniowe — `/blog/kupujesz-dom-czesc-315-uzytkowanie-wieczyste-i-oplaty-przeksztalceniowe`
4. **Cz. 4/15:** Stan techniczny budynku i instalacji — `/blog/kupujesz-dom-czesc-415-stan-techniczny-budynku-i-instalacji`
5. **Cz. 5/15:** Dlaczego warto zasięgnąć opinii sąsiadów przed zakupem domu? — `/blog/kupujesz-dom-czesc-515-dlaczego-warto-zasiegnac-opinii-sasiadow-przed-zakupem-domu`
6. **Cz. 6/15:** MPZP, Plan Ogólny Gminy (2027) i ryzyko sąsiedztwa inwestycji — `/blog/kupujesz-dom-czesc-615-mpzp-plan-ogolny-gminy-2027-i-ryzyko-sasiedztwa-inwestycji`
7. **Cz. 7/15:** Szkody górnicze, wody gruntowe i geologia działki na Śląsku — `/blog/kupujesz-dom-czesc-715-szkody-gornicze-wody-gruntowe-i-geologia-dzialki-na-slasku`
8. **Cz. 8/15:** Dach, więźba dachowa i kominy – jak ocenić ich stan przed zakupem? — `/blog/kupujesz-dom-czesc-815-dach-wiezba-dachowa-i-kominy-jak-ocenic-ich-stan-przed-zakupem`
9. **Cz. 9/15:** Wilgoć, fundamenty, termoizolacja i termowizja przed zakupem — `/blog/kupujesz-dom-czesc-915-wilgoc-fundamenty-termoizolacja-i-termowizja-przed-zakupem`

### Kolejka automatycznej publikacji (Firestore `pending_posts` → `/admin` → *Szkice AI*)
Automat uruchamia się codziennie o **09:00** (2–7 stycznia 2027), publikuje 1 część dziennie, aktualizuje wspólną nawigację serii we wszystkich odcinkach, przebudowuje `sitemap.xml` + prerender, wdraża na Firebase Hosting, wypycha `sitemap.xml` do Git i wysyła potwierdzenie e-mailem na `przemek.rakotny@gmail.com`. Po publikacji Cz. 15/15 sam się wyłącza.

| Data (09:00) | Odcinek | Temat |
|---|---|---|
| **02.01.2027** | **Cz. 10/15** | Stan techniczny fundamentów i ścian nośnych – jak ocenić osiadanie i pęknięcia? |
| **03.01.2027** | **Cz. 11/15** | Wentylacja i mikroklimat wewnętrzny – badanie ciągu i ochrona przed pleśnią |
| **04.01.2027** | **Cz. 12/15** | Ocieplenie, stolarka okienna i drzwiowa – szczelność i straty ciepła |
| **05.01.2027** | **Cz. 13/15** | Świadectwo Charakterystyki Energetycznej (ŚCHE) i realne koszty ogrzewania |
| **06.01.2027** | **Cz. 14/15** | Hałas, jakość powietrza, smog i najbliższe otoczenie działki |
| **07.01.2027** | **Cz. 15/15** | Komunikacja, dojazd i wielka checklista 15 kroków przed zakupem domu *(finał)* |

---

## 2. Aktywne automaty na Macu (`launchd`)

1. **Cotygodniowy raport GA4 + GSC + SEO na e-mail** (każdy poniedziałek o **08:00**):
   - Skrypt: `scripts/send-weekly-marketing-email.js`
   - Plist: `~/Library/LaunchAgents/com.przegladydomu.weekly-report.plist`
   - Logi: `reports/weekly-email.log`
2. **Codzienna auto-publikacja serii Cz. 10–15/15** (codziennie o **09:00**, auto-wyłączenie po Cz. 15/15):
   - Skrypt: `scripts/publish-next-series-draft.js`
   - Plist: `~/Library/LaunchAgents/com.przegladydomu.daily-series-publisher.plist`
   - Logi: `reports/daily-series-publisher.log` | Stan: `reports/series-publisher-state.json`

Sprawdzenie aktywnych agentów w terminalu:
```bash
launchctl list | grep przegladydomu
```

---

## 3. Wdrożone przekierowania `301` (`firebase.json` + `src/App.js`)
- `/przeglad-budowlany-Rybnik` → `/przeglad-budowlany-rybnik`
- `/blog/dom-bez-niespodzianek-10-awarii-ktorym-mozesz-z-latwoscia-zapobiec` *(usunięty)* → `/przeglad-budowlany`
- `/blog/plan-zagospodarowania-przestrzennego-klucz-do-spokojnego-zycia-w-nowym-domu` *(usunięty)* → `/blog/kupujesz-dom-czesc-615-mpzp-plan-ogolny-gminy-2027-i-ryzyko-sasiedztwa-inwestycji`
- `/blog/ubezpieczenia-a-koszty-eksploatacji-budynkow-co-warto-wiedziec` *(usunięty)* → `/blog/szkody-budowlane-a-ubezpieczenie-domu-owu-kiedy-ubezpieczyciel-moze-odmowic-odszkodowania`
- Stare długie slugi Cz. 1–5 (z emoji `🏡`, `pozwoleniu`, spacją na końcu) → nowe czyste slugi `/blog/kupujesz-dom-czesc-115-...` do `515-...`
- `/blog/czy-przeglad-techniczny-budynku-jest-obowiazkowy-w-2025-roku` → `/blog/czy-przeglad-techniczny-budynku-jest-obowiazkowy-przepisy-2027`
- `/blog/ile-kosztuje-przeglad-5letni-domu-w-2026-roku-cennik-i-ukryte-pulapki` → `/blog/ile-kosztuje-przeglad-5letni-domu-w-2027-roku-cennik-i-ukryte-pulapki`

---

## 4. Najważniejsze parametry techniczne i oferta (źródło prawdy)
- **Inżynier:** mgr inż. Przemysław Rakotny, uprawnienia budowlane `SLK/2122/OWOK/08` (PIIB), rejestr ŚCHE nr `38909`
- **Współpraca SEP:** Marcin Wróbel (`E-1/1276/691/22`, `D-1/1277/691/22`)
- **Cennik B2C (bez dopisku „brutto”):** budowlany `400 zł`, elektryczny `400 zł`, gazowy `250 zł`, wentylacja grawitacyjna `350 zł`, odbiór techniczny mieszkania/domu `600 zł` (opcjonalnie ŚCHE), Pakiet 5-letni (budowlany + elektryczny + gazowy, **bez kominiarskiego**) `900 zł`
- **USP:** podpisany protokół PDF na e-mail nawet w **3 godziny (ad hoc)**, wizyta w 48h, bez zakładania konta, płatność po wizycie
- **GA4:** `G-032BEY0YZ9` (property `525463473`), konwersje: `generate_lead`, `phone_click`
- **Siedziba/korespondencja (SAB):** `ul. Powstańców Warszawy 1a/4, 44-100 Gliwice`, tel. `690 029 414`
