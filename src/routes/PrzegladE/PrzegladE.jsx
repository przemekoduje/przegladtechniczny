import React from "react";
import ServicePageTemplate from "../../components/ServicePageTemplate/ServicePageTemplate";

const PrzegladE = () => {
  return (
    <ServicePageTemplate
      path="/przeglad-elektryczny"
      seoTitle="Przegląd Elektryczny Śląsk – Pomiary i Przegląd Domu | Przeglądy Budowlane"
      seoDescription="Okresowy przegląd elektryczny na Śląsku (uprawnienia SEP). Pomiary instalacji, protokół do polisy, 5-letni przegląd domu i przeglądy budowlane w pakiecie."
      serviceSchemaName="Okresowy przegląd i pomiary instalacji elektrycznej (SEP) – Śląsk"
      servicePriceNumber={400}
      badge="POMIARY ELEKTRYCZNE SEP E & D · ŚLĄSK"
      title="Przegląd i pomiary instalacji elektrycznej"
      lead="Obowiązkowe 5-letnie pomiary elektryczne oraz przegląd instalacji w domach, mieszkaniach i obiektach firmowych na Śląsku. Pracujemy na certyfikowanych miernikach wielofunkcyjnych i wystawiamy kompletne protokoły z wynikami pomiarów, wymagane przez ubezpieczycieli przy polisie od pożaru."
      ctaText="Umów przegląd elektryczny"
      highlights={[
        "Pomiary wykonywane przez uprawnionego inżyniera elektryka (SEP E-1 i D-1 z pomiarami)",
        "Pełny protokół z tabelą wyników dla każdego obwodu — akceptowany przez wszystkie towarzystwa (OWU)",
        "Cena 400 zł lub 900 zł w Pakiecie 5-letnim razem z przeglądem budowlanym i gazowym",
      ]}
      specs={{
        price: "400 zł",
        priceNote: "Pakiet 5-letni (bud. + elektr. + gaz): 900 zł",
        frequency: "Co 5 lat (art. 62 ust. 1 pkt 2) · wizyta 45–60 min",
        credentials: "SEP E-1/1276/691/22 oraz D-1/1277/691/22",
        document: "Protokół z pomiarów elektrycznych + ocena dopuszczenia",
        area: "Cały Śląsk (Gliwice, Katowice, Zabrze, Tychy, Rybnik i okolice)",
      }}
      scopeTitle="Jakie pomiary i badania wykonujemy podczas przeglądu elektrycznego?"
      scopeItems={[
        {
          title: "Skuteczność ochrony przeciwporażeniowej",
          description:
            "Pomiar impedancji pętli zwarcia w gniazdach i punktach odbiorczych potwierdzający, że bezpiecznik zadziała w ułamku sekundy przy awarii.",
          points: [
            "Pomiar impedancji pętli zwarcia (L-PE / L-N) w obwodach gniazdowych",
            "Weryfikacja doboru i stanu wyłączników nadprądowych (esek)",
            "Sprawdzenie ciągłości przewodów ochronnych PE i połączeń wyrównawczych",
          ],
        },
        {
          title: "Badanie wyłączników różnicowoprądowych (RCD)",
          description:
            "RCD ratuje życie przy porażeniu prądem — mechanizm z czasem może się zastać, dlatego wymaga regularnego testu miernikiem.",
          points: [
            "Pomiar rzeczywistego prądu zadziałania (IΔ) różnicówki",
            "Pomiar czasu wyłączenia (ms) zgodnie z normą PN-HD 60364-6",
            "Test mechaniczny i kontrola poprawności podłączenia obwodów mokrych (łazienka, kuchnia, ogród)",
          ],
        },
        {
          title: "Rezystancja izolacji przewodów",
          description:
            "Kluczowy pomiar przeciwpożarowy — pozwala wykryć starzejącą się, przegrzaną lub uszkodzoną izolację kabli w ścianach, zanim dojdzie do zwarcia.",
          points: [
            "Pomiar rezystancji izolacji między żyłami fazowymi, neutralną i ochronną",
            "Wykrywanie ukrytych upływów prądu w starych instalacjach (w tym aluminiowych)",
            "Ocena bezpieczeństwa przedłużenia eksploatacji instalacji",
          ],
        },
        {
          title: "Oględziny rozdzielnicy i instalacji odgromowej",
          description:
            "Szczegółowa kontrola stanu osprzętu, połączeń śrubowych oraz (jeśli budynek ją posiada) instalacji piorunochronnej i uziemienia.",
          points: [
            "Sprawdzenie rozdzielnicy głównej, przegrzań styków, oznaczeń obwodów i ograniczników przepięć (SPD)",
            "Kontrola stanu gniazd, łączników i puszek instalacyjnych",
            "Pomiar rezystancji uziemienia i ciągłości zwodów odgromowych (opcjonalnie)",
          ],
        },
      ]}
      processSteps={[
        {
          title: "Wybór terminu",
          description:
            "Umawiasz wizytę online lub pod numerem 690 029 414. Możesz od razu dodać przegląd budowlany i gazowy.",
        },
        {
          title: "Oględziny rozdzielnicy i obwodów",
          description:
            "Elektryk sprawdza tablicę bezpiecznikową, oznaczenia, zabezpieczenia oraz stan osprzętu w pomieszczeniach.",
        },
        {
          title: "Pomiary miernikiem",
          description:
            "Wykonujemy komplet pomiarów elektrycznych (wymagane krótkie wyłączenie zasilania na kilka minut — sprzęty wrażliwe warto wcześniej zapisać).",
        },
        {
          title: "Protokół z wynikami i orzeczeniem",
          description:
            "Otrzymujesz kompletny protokół pomiarowy z podpisem osoby z uprawnieniami SEP D i E (gotowy do ubezpieczenia i PINB).",
        },
      ]}
      warningTitle="Zwarcie instalacji elektrycznej to jedna z głównych przyczyn pożarów domów"
      warningText="Przy szkodzie pożarowej ubezpieczyciel niemal zawsze weryfikuje datę ostatniego 5-letniego przeglądu elektrycznego. Brak aktualnego protokołu pomiarowego (z pieczęcią SEP E i D) może skutkować odmową wypłaty odszkodowania, nawet jeśli regularnie opłacasz polisę."
      warningBullets={[
        "Pomiar rezystancji izolacji wykrywa uszkodzone przewody w ścianie zanim dojdzie do pożaru",
        "Wadliwa różnicówka (RCD) nie zadziała przy porażeniu — test miernikiem trwa kilka minut",
        "Protokół jest ważny przez 5 lat i zabezpiecza pełną wypłatę z polisy mieszkaniowej",
      ]}
      faqs={[
        {
          q: "Czy podczas pomiarów elektrycznych trzeba wyłączyć prąd w domu?",
          a: "Tak, na czas pomiaru rezystancji izolacji oraz testu wyłączników różnicowoprądowych (RCD) zasilanie poszczególnych obwodów jest wyłączane na kilka minut. Przed wizytą warto wyłączyć lub zapisać pracę na komputerze stacjonarnym.",
        },
        {
          q: "Czy protokół z przeglądu elektrycznego wystarczy dla ubezpieczyciela (PZU, Warta, Ergo Hestia itp.)?",
          a: "Tak. Protokół zawiera pełną tabelę wyników pomiarów, dane kalibracji miernika, jednoznaczne orzeczenie o dopuszczeniu instalacji do eksploatacji oraz kopię aktualnych uprawnień SEP E i D — spełnia wymogi wszystkich ubezpieczycieli.",
        },
        {
          q: "Ile kosztuje przegląd elektryczny mieszkania lub domu na Śląsku?",
          a: "Standardowy przegląd z pomiarami w domu jednorodzinnym lub mieszkaniu kosztuje 400 zł. W pakiecie 5-letnim razem z przeglądem budowlanym i gazowym zapłacisz łącznie 900 zł.",
        },
        {
          q: "Co jeśli podczas pomiarów wyjdzie usterka (np. brak uziemienia w gniazdku)?",
          a: "Dokładnie wskazujemy miejsce i przyczynę nieprawidłowości oraz zalecany zakres naprawy. Drobne kwestie często można szybko poprawić, a po usunięciu usterki wystawiamy pozytywne orzeczenie dla danego obwodu.",
        },
      ]}
      blogTopic="elektryczny"
    />
  );
};

export default PrzegladE;
