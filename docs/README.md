# Dokumentacja Marketingowa, SEO i Operacyjna — `przeglady-domu.com`

Wszystkie plany, audyty i raporty zebrane w jednym miejscu w repozytorium Git (dostępne na każdym komputerze po `git pull`).

## Spis plików w `docs/`

| Plik | Zawartość |
|---|---|
| [PLAN_MATERIALOW_PATAGONIA.md](./PLAN_MATERIALOW_PATAGONIA.md) | Kompletny system komunikacji „Droga Patagonii” (teksty copy-paste: Manifest, Anty-reklama, Worn Wear, Bezpieczny sąsiad, LinkedIn c-KOB, piątki GBP + lista 6 surowych zdjęć z telefonu) oraz wykaz gotowych grafik w [`materialy-reklamowe-patagonia/`](./materialy-reklamowe-patagonia/). |
| [PLAN_REKLAMOWY_GOOGLE_ADS.md](./PLAN_REKLAMOWY_GOOGLE_ADS.md) | Kompletny plan kampanii **Google Ads (Search)**: budżety, konfiguracja Trybu Eksperta (NDG / Osoba fizyczna), podpięcie konwersji GA4, 3 grupy reklam (nagłówki ≤ 30 zn., opisy ≤ 90 zn.), 70+ wykluczeń, rozszerzenia i plan optymalizacji. |
| [PLAN_WIZYTOWKI_GBP.md](./PLAN_WIZYTOWKI_GBP.md) | Kompletny pakiet **Google Business Profile (Wizytówka Google)**: konfiguracja SAB (ukryty adres mieszkania), opis 738 znaków, 7 usług z cenami, 60-sekundowy scenariusz wideo weryfikacyjnego bez szyldu, 4 gotowe wpisy na pierwszy miesiąc, Q&A i szablon zbierania opinii. |
| [PLAN_MATERIALOW_REKLAMOWYCH.md](./PLAN_MATERIALOW_REKLAMOWYCH.md) | Plan materiałów reklamowych (checklista 10 zdjęć z telefonu, 2 scenariusze filmów 9:16, specyfikacja magnesu na samochód, 3 gotowe szablony wiadomości B2B) + gotowe pliki do druku i social media w folderze [`docs/materialy-reklamowe/`](./materialy-reklamowe/). |
| [AUDYT_BLOGA_2027.md](./AUDYT_BLOGA_2027.md) | Pełny audyt merytoryczny, prawno-inżynierski (stan prawny `01.01.2027`), biznesowy i SEO wszystkich 29 artykułów blogowych (błędy prawne/normowe, cennik, kanibalizacja, brakujące tematy). *Uwaga: Faza 1 (usunięcie 3 uszkodzonych wpisów + 301, naprawa błędów P0, aktualizacja ŚCHE → `/odbior-techniczny`, naprawa Cz. 1–5 oraz publikacja Cz. 6–9) została wdrożona `01.01.2027`.* |
| [AUTOMATY_I_HARMONOGRAM_SERII.md](./AUTOMATY_I_HARMONOGRAM_SERII.md) | Spis wszystkich 15 odcinków serii *„Kupujesz dom?”* (Cz. 1–9 live, Cz. 10–15 w kolejce auto-publikacji 2–7 stycznia o 09:00), lista przekierowań `301` oraz instrukcja obsługi działających automatów i komend CLI. |
| [RAPORT_GA4_GSC_2027-01-01.md](./RAPORT_GA4_GSC_2027-01-01.md) | Bazowy raport z **Google Analytics 4** i **Google Search Console** z dnia `01.01.2027` — punkt odniesienia do porównywania wzrostów za 2–4 tygodnie. |

---

## Szybkie komendy (z katalogu głównego projektu)

```bash
# Świeży raport GA4 + Google Search Console w terminalu (ostatnie 28 lub 7 dni)
npm run report:marketing
node scripts/analytics-report.js --days=7

# Wysyłka raportu GA4 + GSC e-mailem na przemek.rakotny@gmail.com
npm run report:email

# Audyt SEO produkcji (robots.txt, sitemap.xml, HTTP 200, JSON-LD, meta tagi)
npm run seo:audit

# Podgląd kolejnego wpisu w kolejce auto-publikacji (bez zmian)
node scripts/publish-next-series-draft.js --dry-run

# Pełny build (sitemap + mobile + desktop + prerender) i wdrożenie
npm run build && firebase deploy --only hosting
```
