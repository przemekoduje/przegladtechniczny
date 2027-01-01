import React from "react";
import ServicePageTemplate from "../../components/ServicePageTemplate/ServicePageTemplate";

const PrzegladG = () => {
  return (
    <ServicePageTemplate
      path="/przeglad-gazowy"
      seoTitle="Przegląd Gazowy Śląsk (250 zł) – Próba Szczelności i Protokół"
      seoDescription="Obowiązkowy roczny przegląd instalacji gazowej na Śląsku za 250 zł (pakiet 5-letni 900 zł). Detektor gazu, protokół do polisy (OWU) i PSG — PDF nawet w 3h!"
      serviceSchemaName="Roczny przegląd i próba szczelności instalacji gazowej – Śląsk"
      servicePriceNumber={250}
      badge="OBOWIĄZKOWA KONTROLA ROCZNA · 250 ZŁ"
      title="Przegląd instalacji gazowej i próba szczelności"
      lead="Roczny przegląd gazowy domu lub mieszkania (250 zł) wykonywany certyfikowanym detektorem gazu na terenie całego Śląska. Sprawdzamy wszystkie połączenia, zawory, kocioł CO, kuchenkę i wentylację — a podpisany protokół PDF do polisy (OWU) i PSG wysyłamy na e-mail nawet w 3 godziny."
      ctaText="Umów przegląd gazowy"
      highlights={[
        "Precyzyjny pomiar elektronicznym detektorem gazu (wykrywa nawet śladowe nieszczelności w ppm)",
        "Dokładna cena 250 zł lub 900 zł w Pakiecie 5-letnim (budowlany + elektryczny + gazowy)",
        "Szybka wizyta (ok. 30 min) i podpisany protokół PDF na e-mail nawet w 3h — honorowany przez ubezpieczyciela (OWU), PSG i PINB",
      ]}
      specs={{
        price: "250 zł",
        priceNote: "Pakiet 5-letni (bud. + elektr. + gaz): 900 zł",
        frequency: "Raz w roku (obowiązek ustawowy) · wizyta ~30 min",
        credentials: "Uprawnienia budowlane / gazowe G3 (E i D)",
        document: "Protokół kontroli szczelności instalacji gazowej",
        area: "Cały Śląsk (Gliwice, Katowice, Zabrze, Tychy, Rybnik i okolice)",
      }}
      scopeTitle="Co obejmuje roczny przegląd instalacji gazowej?"
      scopeItems={[
        {
          title: "Kontrola szczelności przewodów i połączeń",
          description:
            "Badanie całej trasy przewodów gazowych od kurka głównego i gazomierza aż po odbiorniki za pomocą kalibrowanego detektora metanu/LPG.",
          points: [
            "Sprawdzenie wszystkich połączeń gwintowanych, spawanych i zaciskanych",
            "Kontrola szczelności przy gazomierzu, reduktorze i zaworach odcinających",
            "Weryfikacja stanu antykorozyjnego i mocowania rur gazowych",
          ],
        },
        {
          title: "Sprawdzenie urządzeń gazowych i zaworów",
          description:
            "Ocena bezpieczeństwa podłączenia i pracy domowych odbiorników gazu oraz dostępności kurków odcinających.",
          points: [
            "Kontrola przyłączy elastycznych (węży) do kuchenki i kotła gazowego",
            "Sprawdzenie działania i szczelności zaworu głównego oraz zaworów przy urządzeniach",
            "Weryfikacja prawidłowego odprowadzenia spalin z kotła / podgrzewacza",
          ],
        },
        {
          title: "Warunki bezpieczeństwa w kotłowni i kuchni",
          description:
            "Instalacja gazowa musi pracować w pomieszczeniu z odpowiednią wymianą powietrza i prawidłowym prowadzeniem przewodów.",
          points: [
            "Sprawdzenie obecności i drożności nawiewu oraz wywiewu wentylacyjnego",
            "Kontrola odległości przewodów gazowych od instalacji elektrycznej",
            "Weryfikacja kubatury i braku niedozwolonych przeróbek (np. zabudowa zaworu głównego)",
          ],
        },
        {
          title: "Protokół i dokumentacja do polisy / PSG",
          description:
            "Pełny dokument potwierdzający sprawność instalacji na kolejne 12 miesięcy, wraz z jasnymi zaleceniami w razie drobnych uchybień.",
          points: [
            "Oficjalny protokół z okresowej kontroli instalacji gazowej (art. 62 ust. 1 pkt 1 lit. c)",
            "Dokument akceptowany przez towarzystwa ubezpieczeniowe (OWU) i zarządców",
            "Możliwość połączenia z kontrolą wentylacji lub przeglądem 5-letnim podczas jednej wizyty",
          ],
        },
      ]}
      processSteps={[
        {
          title: "Umówienie terminu",
          description:
            "Rezerwujesz termin online lub telefonicznie (690 029 414). Bez ukrytych dopłat za dojazd w aglomeracji śląskiej.",
        },
        {
          title: "Badanie detektorem gazu",
          description:
            "Sprawdzamy krok po kroku całą instalację od szafki gazowej po kocioł i kuchenkę, badając stężenie gazu na każdym złączu.",
        },
        {
          title: "Ocena wentylacji i zaworów",
          description:
            "Weryfikujemy dostęp do zaworu głównego, stan przewodów elastycznych oraz dopływ powietrza do spalania.",
        },
        {
          title: "Wystawienie protokołu",
          description:
            "Od razu otrzymujesz podpisany protokół z kontroli szczelności ważny przez 12 miesięcy.",
        },
      ]}
      warningTitle="Przegląd gazowy jest obowiązkowy co roku — także w domu jednorodzinnym"
      warningText="Nawet niewielki, niewyczuwalny nosem wyciek gazu w zamkniętej szafce lub kotłowni stwarza bezpośrednie zagrożenie wybuchem i zatruciem. Dodatkowo w przypadku szkody ubezpieczyciel wymaga protokołu gazowego nie starszego niż 12 miesięcy."
      warningBullets={[
        "Na Śląsku osiadanie gruntu (szkody górnicze) szczególnie często rozszczelnia złącza gwintowane",
        "Przegląd trwa ok. 30 minut i kosztuje 250 zł — chroni życie domowników i ważność polisy",
        "Pamiętaj: serwis kotła przez serwisanta nie zastępuje ustawowego przeglądu całej instalacji gazowej",
      ]}
      faqs={[
        {
          q: "Czy protokół z przeglądu gazowego jest wymagany przez ubezpieczyciela przy szkodzie?",
          a: "Tak. W razie pożaru, wybuchu gazu lub szkody w kotłowni towarzystwo ubezpieczeniowe wymaga okazania ważnego (nie starszego niż 12 miesięcy) protokołu kontroli szczelności instalacji gazowej z art. 62 Prawa budowlanego. Jego brak może skutkować obniżeniem lub odmową wypłaty odszkodowania.",
        },
        {
          q: "Czy coroczny serwis pieca gazowego zastępuje przegląd instalacji gazowej?",
          a: "Nie. Serwisant kotła sprawdza i czyści samo urządzenie grzewcze, natomiast ustawowy przegląd z art. 62 Prawa budowlanego obejmuje szczelność całej instalacji w budynku — od zaworu głównego i gazomierza, przez wszystkie rury i złącza, aż po kuchenkę i kocioł.",
        },
        {
          q: "Jak często trzeba robić przegląd gazowy w domu jednorodzinnym?",
          a: "Co najmniej raz w roku (art. 62 ust. 1 pkt 1 lit. c Prawa budowlanego). Najlepiej wykonywać go przed sezonem grzewczym lub regularnie co 12 miesięcy.",
        },
        {
          q: "Czy przegląd gazowy dotyczy też butli gazowej lub gazu ze zbiornika LPG?",
          a: "Tak — jeśli w budynku rozprowadzona jest stała instalacja gazowa ze zbiornika LPG, podlega ona takim samym corocznym kontrolom szczelności jak instalacja z sieci ziemnej.",
        },
        {
          q: "Co dzieje się w przypadku wykrycia nieszczelności podczas kontroli?",
          a: "Natychmiast lokalizujemy dokładne miejsce wycieku, wskazujemy jak bezpiecznie odciąć dopływ gazu i jaki element wymaga uszczelnienia lub wymiany. Po naprawie możemy potwierdzić szczelność protokołem.",
        },
      ]}
      blogTopic="gazowy"
    />
  );
};

export default PrzegladG;
