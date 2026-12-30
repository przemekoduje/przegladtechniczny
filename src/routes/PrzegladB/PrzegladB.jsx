import React from "react";
import ServicePageTemplate from "../../components/ServicePageTemplate/ServicePageTemplate";

const PrzegladB = () => {
  return (
    <ServicePageTemplate
      path="/przeglad-budowlany"
      seoTitle="Przeglądy Budowlane Śląsk – Roczny i 5-letni Przegląd Domu"
      seoDescription="Obowiązkowe przeglądy budowlane roczne i 5-letnie na Śląsku. Rzetelny przegląd domu i budynku wg art. 62 Prawa budowlanego, protokół do ubezpieczenia i PINB."
      serviceSchemaName="Okresowe przeglądy budowlane roczne i 5-letnie – Śląsk"
      servicePriceNumber={400}
      badge="ART. 62 PRAWA BUDOWLANEGO · ŚLĄSK"
      title="Przegląd budowlany roczny i 5-letni"
      lead="Kompleksowa kontrola stanu technicznego konstrukcji, dachu, elewacji i otoczenia budynku wykonywana przez inżyniera z uprawnieniami budowlanymi SLK/2122/OWOK/08. Obsługujemy domy jednorodzinne, wspólnoty mieszkaniowe oraz obiekty B2B (>2000 m²) na terenie całego Śląska."
      ctaText="Umów przegląd budowlany"
      highlights={[
        "Pełny protokół z pieczęcią uprawnień honorowany przez ubezpieczycieli (OWU) i PINB",
        "Możliwość połączenia z elektryką i gazem w Pakiecie 5-letnim za 900 zł (oszczędzasz 150 zł)",
        "Ocena rys, zawilgoceń i szkód górniczych specyficznych dla aglomeracji śląskiej",
      ]}
      specs={{
        price: "400 zł",
        priceNote: "Pakiet 5-letni (bud. + elektr. + gaz): 900 zł",
        frequency: "Co 5 lat (domy) / co roku lub 2x w roku (B2B)",
        credentials: "Uprawnienia budowlane SLK/2122/OWOK/08 (PIIB)",
        document: "Protokół PDF + wersja papierowa / wpis do KOB (c-KOB)",
        area: "Cały Śląsk (Gliwice, Katowice, Zabrze, Tychy, Rybnik i okolice)",
      }}
      scopeTitle="Co dokładnie sprawdzamy podczas przeglądu budowlanego?"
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
          title: "Protokół do polisy i PINB",
          description:
            "Otrzymujesz podpisany protokół z numerem uprawnień SLK/2122/OWOK/08 w wersji PDF i papierowej (oraz wpis do c-KOB dla B2B).",
        },
      ]}
      warningTitle="Brak przeglądu budowlanego = ryzyko odmowy odszkodowania (OWU)"
      warningText="Niemal każda polisa mieszkaniowa zawiera klauzulę, zgodnie z którą właściciel ma obowiązek utrzymywać budynek zgodnie z art. 62 Prawa budowlanego. Po wichurze, zalaniu lub pożarze ubezpieczyciel ma prawo zażądać ważnego protokołu z przeglądu 5-letniego — jego brak to częsta podstawa do obniżenia lub odmowy wypłaty odszkodowania, a w przypadku kontroli PINB także mandatu."
      warningBullets={[
        "Obowiązek dotyczy każdego właściciela domu jednorodzinnego (nie tylko firm i wspólnot)",
        "Protokół 5-letni kosztuje 400 zł — czyli zaledwie 6,60 zł miesięcznie za pełne bezpieczeństwo prawne",
        "W pakiecie 5-letnim za 900 zł załatwiasz budowlany, elektryczny i gazowy podczas jednej wizyty",
      ]}
      faqs={[
        {
          q: "Czy dom jednorodzinny musi mieć przegląd budowlany co roku, czy co 5 lat?",
          a: "Zgodnie z art. 62 Prawa budowlanego właściciel domu jednorodzinnego musi wykonać pełny przegląd budowlany i elektryczny co najmniej raz na 5 lat. Natomiast co roku w domu jednorodzinnym obowiązkowe są kontrole instalacji gazowej (jeśli występuje) oraz przewodów kominowych i wentylacyjnych.",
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
