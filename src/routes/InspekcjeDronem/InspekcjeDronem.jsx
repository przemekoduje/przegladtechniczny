import React from "react";
import ServicePageTemplate from "../../components/ServicePageTemplate/ServicePageTemplate";

const InspekcjeDronem = () => {
  return (
    <ServicePageTemplate
      path="/inspekcje-dronem-termowizja"
      seoTitle="Inspekcje Dronem, Termowizja i Pomiary Terenowe Śląsk | Przeglądy Budowlane"
      seoDescription="Profesjonalne przeglądy i inspekcje dronem na Śląsku: dachy, elewacje, termowizja budynków i fotowoltaiki (PV), fotogrametria i pomiary terenowe. Inżynier z uprawnieniami."
      serviceSchemaName="Inspekcje dronem, termowizja z drona i pomiary terenowe (fotogrametria) – Śląsk"
      badge="DRON 4K · TERMOWIZJA · POMIARY TERENOWE"
      title="Inspekcje dronem, termowizja i pomiary terenowe"
      lead="Nowoczesne przeglądy techniczne z powietrza na terenie całego Śląska — wykonywane bezpośrednio przez inżyniera budownictwa (SLK/2122/OWOK/08). Diagnozujemy dachy, elewacje, hale i instalacje fotowoltaiczne w jakości 4K i termowizji oraz realizujemy fotogrametryczne pomiary terenowe, ortofotomapy i modele 3D."
      ctaText="Zapytaj o wycenę lotu"
      highlights={[
        "Inspekcje dachów, kominów, elewacji i obiektów >2000 m² bez rusztowań i podnośników",
        "Termowizja z drona: straty ciepła, zawilgocenia dachów płaskich i diagnostyka paneli fotowoltaicznych (PV)",
        "Pomiary terenowe i fotogrametria: ortofotomapy, modele 3D, obmiary powierzchni dachów, działek i hałd",
      ]}
      specs={{
        price: "Wycena ind.",
        priceNote: "Zależna od powierzchni obiektu, zakresu termowizji lub pomiarów",
        frequency: "Na zlecenie lub cyklicznie (monitoring budów / przeglądy B2B)",
        credentials: "Uprawnienia budowlane SLK/2122/OWOK/08 + uprawnienia UAVO",
        document: "Raport inżynierski PDF + zdjęcia 4K / termogramy / ortofotomapa",
        area: "Cały Śląsk (Gliwice, Katowice, Zabrze, Tychy, Rybnik, Sosnowiec)",
      }}
      scopeTitle="Zastosowania drona w naszych przeglądach i pomiarach"
      scopeItems={[
        {
          title: "Inspekcje dachów, kominów i elewacji (4K)",
          description:
            "Bezpieczna i błyskawiczna kontrola trudno dostępnych miejsc w domach jednorodzinnych, kamienicach, kościołach i halach przemysłowych.",
          points: [
            "Wykrywanie pękniętych dachówek, odspojeń papy, korozji blachy i nieszczelnych obróbek",
            "Kontrola stanu rynien, kominów ponad dachem, świetlików i instalacji odgromowej",
            "Dokumentacja fotograficzna szkód po wichurach i gradobiciach dla towarzystw ubezpieczeniowych",
          ],
        },
        {
          title: "Termowizja z drona — budynki i dachy płaskie",
          description:
            "Kamera termowizyjna w powietrzu ujawnia problemy, których nie widać z poziomu ziemi ani w świetle widzialnym.",
          points: [
            "Lokalizacja mostków termicznych, braków ocieplenia i ucieczek ciepła przez dach i elewację",
            "Wykrywanie zawilgoceń termoizolacji pod membraną/papą na dachach płaskich hal i biurowców",
            "Wsparcie danych do audytów energetycznych i planowania termomodernizacji",
          ],
        },
        {
          title: "Diagnostyka termowizyjna fotowoltaiki (PV)",
          description:
            "Szybka kontrola przydomowych instalacji PV oraz komercyjnych farm i dachów z fotowoltaiką.",
          points: [
            "Wykrywanie przegrzewających się ogniw (tzw. hot-spotów) grożących pożarem lub spadkiem uzysku",
            "Identyfikacja uszkodzonych diod obejściowych, niepracujących stringów i mikropęknięć",
            "Raport z termogramami i dokładną lokalizacją wadliwych modułów (podstawa do reklamacji gwarancyjnej)",
          ],
        },
        {
          title: "Pomiary terenowe, fotogrametria i monitoring budów",
          description:
            "Precyzyjne dane pomiarowe z powietrza dla inwestorów, deweloperów, firm budowlanych i właścicieli działek.",
          points: [
            "Ortofotomapy wysokiej rozdzielczości i numeryczne modele terenu (NMT / chmury punktów 3D)",
            "Pomiary powierzchni dachów, działek, placów oraz obmiary kubatury hałd i mas ziemnych",
            "Cykliczna dokumentacja postępu prac na placach budów (raporty dla inwestora i nadzoru)",
          ],
        },
      ]}
      processSteps={[
        {
          title: "Ustalenie zakresu i lokalizacji",
          description:
            "Podajesz adres obiektu/terenu i cel nalotu (dach, termowizja, PV, pomiary). Sprawdzamy strefy lotnicze i przygotowujemy wycenę.",
        },
        {
          title: "Nalot pomiarowy na miejscu",
          description:
            "Wykonujemy bezpieczny, zgłoszony nalot dronem optycznym i/lub termowizyjnym — zazwyczaj w 30–90 minut bez przerywania pracy obiektu.",
        },
        {
          title: "Analiza inżynierska i opracowanie",
          description:
            "Przetwarzamy termogramy, zdjęcia 4K lub dane fotogrametryczne i interpretujemy wykryte usterki okiem inżyniera budownictwa.",
        },
        {
          title: "Gotowy raport i pliki",
          description:
            "Otrzymujesz czytelny raport PDF z zaleceniami, zdjęciami/termogramami lub gotowe pliki pomiarowe (ortofotomapa, wymiary, kubatura).",
        },
      ]}
      warningTitle="Inspekcja dronem oszczędza tysiące złotych na podnośnikach i rusztowaniach"
      warningText="Wynajem zwyżki lub rozstawienie rusztowania do oceny wysokiego dachu, elewacji czy hali kosztuje często więcej niż sama naprawa usterki. Dron dociera w każde miejsce w kilkanaście minut, a połączenie lotu z oceną inżyniera budownictwa daje gotowy materiał do decyzji remontowej, gwarancyjnej lub ubezpieczeniowej."
      warningBullets={[
        "Zero ryzyka pracy na wysokości i zero uszkodzeń delikatnych pokryć dachowych",
        "Wczesne wykrycie hot-spotów na fotowoltaice chroni dach przed pożarem i stratą produkcji prądu",
        "Możliwość połączenia nalotu z obowiązkowym przeglądem budowlanym (rocznym, półrocznym lub 5-letnim)",
      ]}
      faqs={[
        {
          q: "Czy loty dronem są w pełni legalne w miastach Śląska (Gliwice, Katowice, Zabrze)?",
          a: "Tak. Posiadamy wymagane uprawnienia pilota UAVO, ubezpieczenie OC operatora i przed każdym zleceniem sprawdzamy strefy geograficzne (PANSA / DroneTower) oraz zgłaszamy loty zgodnie z przepisami ULC.",
        },
        {
          q: "Kiedy najlepiej wykonać termowizję budynku, a kiedy termowizję fotowoltaiki?",
          a: "Termowizję strat ciepła budynków najlepiej wykonywać od jesieni do wiosny (przy różnicy temperatur min. 12–15°C, bez silnego słońca). Z kolei termowizję paneli fotowoltaicznych (PV) wykonuje się w słoneczny dzień, gdy instalacja pracuje pod pełnym obciążeniem (min. 600 W/m²).",
        },
        {
          q: "Czy otrzymam tylko zdjęcia, czy także ocenę techniczną inżyniera?",
          a: "W przeciwieństwie do zwykłych operatorów dronów, każde zlecenie wykonuje uprawniony inżynier budownictwa — otrzymujesz więc nie tylko surowe zdjęcia 4K i termogramy, ale też konkretną diagnozę techniczną i zalecenia naprawcze.",
        },
        {
          q: "Jak dokładne są pomiary terenowe i obmiary dachów z drona?",
          a: "Fotogrametria z drona pozwala uzyskać dokładność rzędu kilku centymetrów, co w zupełności wystarcza do obmiarów dachów do wyceny pokrycia, pomiaru działek, kubatury hałd kruszywa/ziemi oraz dokumentacji postępu robót budowlanych.",
        },
      ]}
      blogTopic="budowlany"
    />
  );
};

export default InspekcjeDronem;
