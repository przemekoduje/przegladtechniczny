import React from "react";
import ServicePageTemplate from "../../components/ServicePageTemplate/ServicePageTemplate";

const PrzegladB = () => {
  return (
    <ServicePageTemplate
      path="/przeglad-budowlany"
      seoTitle="Przegląd Budowlany Śląsk (400 zł) – Protokół do Polisy i Szkód"
      seoDescription="Przegląd 5-letni i roczny domu (400 zł, pakiet 900 zł). Protokół do polisy (OWU) chroniący przed odmową odszkodowania przy szkodzie budowlanej. PDF w 3h!"
      serviceSchemaName="Okresowe przeglądy budowlane roczne i 5-letnie – Śląsk"
      servicePriceNumber={400}
      badge="ART. 62 PRAWA BUDOWLANEGO · OCHRONA POLISY OWU"
      title="Przegląd budowlany i kontrola okresowa domu jednorodzinnego (Śląsk)"
      lead="Kompleksowa kontrola okresowa domu jednorodzinnego oraz budynków wielorodzinnych i komercyjnych (konstrukcja, dach, elewacja, otoczenie) wykonywana przez inżyniera z uprawnieniami budowlanymi SLK/2122/OWOK/08. Protokół PDF z pieczęcią przesyłamy na e-mail nawet w 3 godziny (ad hoc) — pełna ochrona polisy na wypadek szkody budowlanej oraz zgodność z PINB na całym Śląsku."
      ctaText="Umów przegląd budowlany"
      highlights={[
        "Pełny protokół z pieczęcią SLK/2122/OWOK/08 honorowany przez ubezpieczycieli (OWU) przy szkodach budowlanych i przez PINB",
        "Gotowy, podpisany protokół PDF na e-mail nawet w 3 godziny (ad hoc) — bez czekania tygodniami na dokument",
        "Możliwość połączenia z elektryką i gazem w Pakiecie 5-letnim za 900 zł (oszczędzasz 150 zł) + ocena szkód górniczych",
      ]}
      specs={{
        price: "400 zł",
        priceNote: "Pakiet 5-letni (bud. + elektr. + gaz): 900 zł",
        frequency: "Co 5 lat (domy) / co roku lub 2x w roku (B2B)",
        credentials: "Uprawnienia budowlane SLK/2122/OWOK/08 (PIIB)",
        document: "Protokół PDF + wersja papierowa / wpis do KOB (c-KOB)",
        area: "Cały Śląsk (Gliwice, Katowice, Zabrze, Tychy, Rybnik i okolice)",
      }}
      scopeTitle="Co dokładnie obejmuje kontrola okresowa budynków i przegląd budowlany?"
      scopeItems={[
        {
          title: "Fundamenty, ściany nośne i konstrukcja",
          description:
            "Szczegółowa weryfikacja elementów nośnych pod kątem bezpieczeństwa użytkowania oraz wpływu pracy gruntu i szkód górniczych.",
          points: [
            "Ocena rys, spękań i odkształceń ścian zewnętrznych i wewnętrznych",
            "Kontrola zawilgoceń piwnic, izolacji przeciwwilgociowej i cokołu",
            "Sprawdzenie stanu stropów, nadproży, schodów i dylatacji",
          ],
        },
        {
          title: "Dach, pokrycie, kominy i odwodnienie",
          description:
            "Kontrola elementów najbardziej narażonych na wiatr, deszcz, śnieg i cykle zamarzania (szczególnie krytyczne w przeglądzie rocznym i 5-letnim).",
          points: [
            "Stan pokrycia dachowego, obróbek blacharskich i pasów nadrynnowych",
            "Szczelność rynien, rur spustowych i odprowadzenia wód opadowych",
            "Ocena stanu tynków kominów ponad dachem oraz więźby na poddaszu",
          ],
        },
        {
          title: "Elewacja, balkony, tarasy i stolarka",
          description:
            "Weryfikacja szczelności przegród zewnętrznych, estetyki obiektu oraz bezpieczeństwa elementów wystających poza obrys budynku.",
          points: [
            "Stan tynków, ocieplenia (ETICS), gzymsów i mocowań na elewacji",
            "Kontrola balustrad, płyt balkonowych, izolacji tarasów i parapetów",
            "Ocena szczelności i funkcjonowania okien oraz drzwi zewnętrznych",
          ],
        },
        {
          title: "Otoczenie budynku i obiekty B2B / KOB",
          description:
            "Sprawdzenie przydatności do użytkowania oraz obsługa formalna wspólnot, spółdzielni i hal wielkopowierzchniowych.",
          points: [
            "Opaski wokół budynku, dojścia, podjazdy, ogrodzenia i elementy małej architektury",
            "Kontrole półroczne obiektów >2000 m² zabudowy lub >1000 m² dachu (do 31 maja i 30 listopada)",
            "Prowadzenie i aktualizacja wpisów w Książce Obiektu Budowlanego (KOB / c-KOB)",
          ],
        },
      ]}
      processSteps={[
        {
          title: "Rezerwacja terminu",
          description:
            "Wybierasz dogodny dzień w formularzu online lub telefonicznie (690 029 414). Potwierdzamy godzinę wizyty.",
        },
        {
          title: "Inspekcja na miejscu (45–75 min)",
          description:
            "Inżynier przeprowadza szczegółowe oględziny konstrukcji, elewacji, dachu, poddasza i otoczenia budynku.",
        },
        {
          title: "Omówienie zaleceń",
          description:
            "Na bieżąco wskazujemy ewentualne usterki, stopień ich pilności oraz konkretne sposoby zabezpieczenia domu.",
        },
        {
          title: "Protokół PDF w 3h do polisy i PINB",
          description:
            "Podpisany protokół z numerem uprawnień SLK/2122/OWOK/08 przesyłamy ad hoc na e-mail nawet w 3 godziny (w razie potrzeby także w wersji papierowej oraz z wpisem do c-KOB dla B2B).",
        },
      ]}
      warningTitle="Szkody budowlane a ubezpieczenie — brak przeglądu = ryzyko odmowy odszkodowania (OWU)"
      warningText="Niemal każda polisa mieszkaniowa (m.in. PZU, Warta, Ergo Hestia, Allianz, Generali) zawiera w OWU wymóg utrzymywania budynku zgodnie z art. 62 Prawa budowlanego. Gdy wystąpi szkoda budowlana — np. zerwanie dachu przez wichurę, zalanie, pożar lub pęknięcie muru — likwidator szkód żąda aktualnych protokołów przeglądów. Ich brak bywa bezpośrednią podstawą do obniżenia lub całkowitej odmowy wypłaty odszkodowania, a podczas kontroli PINB skutkuje mandatem."
      warningBullets={[
        "Ważny protokół 5-letni (400 zł) to ok. 6,67 zł miesięcznie za ochronę wypłaty odszkodowania wartego setki tysięcy złotych",
        "Dokumentacja stanu technicznego sprzed szkody ułatwia udowodnienie odpowiedzialności ubezpieczyciela (i przy szkodach górniczych)",
        "W pakiecie 5-letnim za 900 zł załatwiasz budowlany, elektryczny i gazowy podczas jednej wizyty — z protokołem PDF nawet w 3h",
      ]}
      faqs={[
        {
          q: "Czy brak przeglądu 5-letniego grozi odmową odszkodowania przy szkodzie budowlanej (pożar, wichura, zalanie)?",
          a: "Tak. Większość Ogólnych Warunków Ubezpieczenia (OWU) nakłada na właściciela domu obowiązek wykonywania przeglądów wymaganych art. 62 Prawa budowlanego. Jeśli dojdzie do szkody budowlanej (np. uszkodzenia dachu, pożaru instalacji czy zalania), a właściciel nie posiada ważnych protokołów z przeglądu 5-letniego, elektrycznego lub gazowego, ubezpieczyciel może pomniejszyć wypłatę lub odmówić odszkodowania, powołując się na rażące niedbalstwo lub związek przyczynowy.",
        },
        {
          q: "Jakich protokołów wymagają ubezpieczyciele (PZU, Warta, Ergo Hestia, Allianz) przy likwidacji szkody?",
          a: "Standardowo likwidator szkody prosi o: aktualny protokół 5-letniego przeglądu ogólnobudowlanego, 5-letni protokół pomiarów instalacji elektrycznej (SEP), coroczny protokół szczelności instalacji gazowej (jeśli budynek ma gaz) oraz coroczny protokół kominiarski/wentylacyjny. Nasz protokół zawiera numer uprawnień budowlanych SLK/2122/OWOK/08 (PIIB) i jest w pełni honorowany przez wszystkie towarzystwa ubezpieczeniowe.",
        },
        {
          q: "Jak szybko po wizycie otrzymam gotowy protokół przeglądu budowlanego?",
          a: "Podpisany protokół PDF z pieczęcią inżyniera przesyłamy ad hoc na Twój adres e-mail nawet w 3 godziny od rozpoczęcia przeglądu — na życzenie przekazujemy również egzemplarz papierowy.",
        },
        {
          q: "Jak często wymagana jest kontrola okresowa domu jednorodzinnego (roczna czy 5-letnia)?",
          a: "Zgodnie z art. 62 Prawa budowlanego obowiązkowa kontrola okresowa domu jednorodzinnego obejmuje pełny przegląd budowlany i elektryczny co najmniej raz na 5 lat. Natomiast co roku w domu jednorodzinnym obowiązkowe są kontrole instalacji gazowej (jeśli występuje) oraz przewodów kominowych i wentylacyjnych.",
        },
        {
          q: "Czy właściciel domu jednorodzinnego musi prowadzić Książkę Obiektu Budowlanego (KOB)?",
          a: "Nie — domy jednorodzinne są zwolnione z obowiązku prowadzenia KOB/c-KOB, ale NIE są zwolnione z wykonywania samych przeglądów i przechowywania protokołów (na wypadek kontroli PINB lub szkody ubezpieczeniowej).",
        },
        {
          q: "Jak przygotować dom do przeglądu 5-letniego?",
          a: "Wystarczy zapewnić dostęp do strychu/poddasza, piwnicy oraz obejścia wokół budynku (a w pakiecie 5-letnim również do rozdzielnicy elektrycznej i kotłowni). Jeśli masz wcześniejsze protokoły lub projekt — warto mieć je pod ręką, ale nie jest to warunek konieczny.",
        },
        {
          q: "Czy wykonujecie także przeglądy półroczne hal i obiektów wielkopowierzchniowych na Śląsku?",
          a: "Tak. Dla budynków o powierzchni zabudowy powyżej 2000 m² lub dachu powyżej 1000 m² realizujemy obowiązkowe kontrole dwa razy w roku (do 31 maja i 30 listopada), łącznie z wpisem do c-KOB i opcjonalną inspekcją dachu dronem.",
        },
      ]}
      blogTopic="budowlany"
    />
  );
};

export default PrzegladB;
