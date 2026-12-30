import React from "react";
import ServicePageTemplate from "../../components/ServicePageTemplate/ServicePageTemplate";

const PrzegladW = () => {
  return (
    <ServicePageTemplate
      path="/przeglad-wentylacyjny"
      seoTitle="Przegląd Wentylacyjny Śląsk – Przegląd Domu i Przeglądy Budowlane"
      seoDescription="Okresowy przegląd wentylacji grawitacyjnej i mechanicznej na Śląsku. Pomiar ciągu, drożność przewodów, kompleksowy przegląd domu i przeglądy budowlane."
      serviceSchemaName="Okresowy przegląd instalacji wentylacyjnej i pomiar ciągu – Śląsk"
      servicePriceNumber={350}
      badge="KONTROLA WENTYLACJI I CIĄGU · ŚLĄSK"
      title="Przegląd wentylacji grawitacyjnej i mechanicznej"
      lead="Rzetelna kontrola drożności i skuteczności wentylacji w domach jednorodzinnych, mieszkaniach oraz lokalach na Śląsku. Mierzymy prędkość przepływu powietrza kalibrowanym anemometrem, wykrywamy ciągi wsteczne i źródła zawilgocenia oraz wystawiamy protokół zgodny z art. 62 Prawa budowlanego."
      ctaText="Umów przegląd wentylacji"
      highlights={[
        "Pomiar rzeczywistego ciągu i wydajności wentylacji anemometrem skrzydełkowym",
        "Wykrywanie groźnego ciągu wstecznego, niedrożności kanałów i przyczyn pleśni/wilgoci",
        "Obsługujemy wentylację grawitacyjną, hybrydową oraz mechaniczną z rekuperacją",
      ]}
      specs={{
        price: "350 zł",
        priceNote: "Możliwość połączenia z przeglądem gazowym lub 5-letnim",
        frequency: "Raz w roku (art. 62 Prawa budowlanego) · ~30–45 min",
        credentials: "Uprawnienia budowlane SLK/2122/OWOK/08",
        document: "Protokół kontroli przewodów wentylacyjnych z pomiarami",
        area: "Cały Śląsk (Gliwice, Katowice, Zabrze, Tychy, Rybnik i okolice)",
      }}
      scopeTitle="Co dokładnie sprawdzamy podczas przeglądu wentylacji?"
      scopeItems={[
        {
          title: "Pomiary ciągu i przepływu powietrza (anemometr)",
          description:
            "Nie opieramy się na „teście kartki papieru” — mierzymy dokładną prędkość i strumień powietrza w każdej kratce wywiewnej.",
          points: [
            "Pomiar w kuchni, łazienkach, WC, pralni, spiżarni i kotłowni",
            "Porównanie wyników z minimalnymi strumieniami wymaganymi przez normę PN-83/B-03430",
            "Wykrywanie tzw. ciągu wstecznego (nawiewania zimnego powietrza z komina do mieszkania)",
          ],
        },
        {
          title: "Bilans nawiewu i szczelność stolarki",
          description:
            "Nawet drożny komin nie zadziała, jeśli dom jest zbyt szczelny — sprawdzamy dopływ powietrza zewnętrznego.",
          points: [
            "Kontrola obecności i drożności nawiewników okiennych lub ściennych",
            "Weryfikacja podcięć wentylacyjnych w drzwiach łazienkowych i kuchennych",
            "Sprawdzenie wpływu okapu kuchennego na pracę pozostałych kanałów",
          ],
        },
        {
          title: "Wentylacja mechaniczna i rekuperacja",
          description:
            "Kontrola poprawności działania central wentylacyjnych i zbilansowania nawiewu z wywiewem w nowoczesnych domach.",
          points: [
            "Pomiar wydajności na anemostatach nawiewnych i wywiewnych",
            "Ocena czystości filtrów, wymiennika ciepła i czerpni/wyrzutni",
            "Weryfikacja poprawności odprowadzenia skroplin i poziomu hałasu",
          ],
        },
        {
          title: "Diagnostyka wilgoci, zaparowanych szyb i pleśni",
          description:
            "Niesprawna wentylacja to najczęstsza przyczyna wilgoci i grzyba w ocieplonych domach i mieszkaniach na Śląsku.",
          points: [
            "Wskazanie konkretnej przyczyny kondensacji pary wodnej na oknach i narożnikach ścian",
            "Zalecenia techniczne (dobór nawiewników, nasad kominowych, regulacja instalacji)",
            "Oficjalny protokół z kontroli wentylacji honorowany przez ubezpieczycieli i wspólnoty",
          ],
        },
      ]}
      processSteps={[
        {
          title: "Rezerwacja wizyty",
          description:
            "Wybierasz termin w formularzu lub telefonicznie (690 029 414). Możesz połączyć kontrolę z gazem lub przeglądem 5-letnim.",
        },
        {
          title: "Pomiary we wszystkich pomieszczeniach",
          description:
            "Badamy anemometrem każdą kratkę wentylacyjną przy zamkniętych i rozszczelnionych oknach, aby ocenić realny bilans powietrza.",
        },
        {
          title: "Ocena prawidłowości i zalecenia",
          description:
            "Omawiamy wyniki na miejscu — od razu wiesz, które kanały pracują prawidłowo, a które wymagają korekty lub czyszczenia.",
        },
        {
          title: "Protokół z wynikami pomiarów",
          description:
            "Otrzymujesz protokół kontroli wentylacji z tabelą zmierzonych wartości i podpisem uprawnionego inżyniera.",
        },
      ]}
      warningTitle="Niesprawna wentylacja to ryzyko zaczadzenia (CO) oraz rozwoju pleśni"
      warningText="W szczelnych domach z nowymi oknami brak sprawnej wentylacji i nawiewu powoduje cofanie się spalin (tlenku węgla — czadu) przy piecach gazowych i kominkach, a także szybkie zawilgocenie przegród i rozwój groźnych dla zdrowia grzybów pleśniowych."
      warningBullets={[
        "Zaparowane okna rano i zapach stęchlizny to pierwszy sygnał zaburzonego ciągu wentylacyjnego",
        "Coroczna kontrola przewodów wentylacyjnych jest obowiązkowa na mocy art. 62 Prawa budowlanego",
        "Rzetelny pomiar anemometrem daje twarde dane zamiast zgadywania",
      ]}
      faqs={[
        {
          q: "Czym różni się przegląd wentylacji od przeglądu przewodów dymowych (komina od pieca na węgiel/drewno)?",
          a: "Przegląd wentylacji obejmuje przewody wentylacji grawitacyjnej oraz instalację wentylacji mechanicznej (rekuperacji) wraz z pomiarami przepływu powietrza. Przewody dymowe i spalinowe (np. od kominka lub kotła na paliwo stałe) dodatkowo wymagają okresowego czyszczenia przez mistrza kominiarskiego.",
        },
        {
          q: "Dlaczego w mieszkaniu z nowymi oknami pojawia się ciąg wsteczny (zimne powietrze z kratki)?",
          a: "Najczęściej brakuje nawiewu świeżego powietrza (brak nawiewników okiennych), więc jeden z kanałów wentylacyjnych zamienia się w nawiewny. Podczas przeglądu mierzymy to anemometrem i dokładnie wskazujemy, jak przywrócić prawidłowy kierunek ciągu.",
        },
        {
          q: "Czy wykonujecie przeglądy wentylacji mechanicznej z rekuperacją?",
          a: "Tak — mierzymy wydajności nawiewu i wywiewu na anemostatach, oceniamy bilans powietrza i stan instalacji, a następnie wystawiamy protokół z kontroli okresowej.",
        },
        {
          q: "Ile kosztuje przegląd wentylacji na Śląsku?",
          a: "Przegląd instalacji wentylacyjnej z pomiarami anemometrem kosztuje 350 zł dla domu jednorodzinnego lub mieszkania na terenie aglomeracji śląskiej.",
        },
      ]}
      blogTopic="wentylacja"
    />
  );
};

export default PrzegladW;
