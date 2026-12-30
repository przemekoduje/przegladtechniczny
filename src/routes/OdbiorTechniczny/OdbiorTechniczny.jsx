import React from "react";
import ServicePageTemplate from "../../components/ServicePageTemplate/ServicePageTemplate";

const OdbiorTechniczny = () => {
  return (
    <ServicePageTemplate
      path="/odbior-techniczny"
      seoTitle="Odbiór Techniczny Nieruchomości Śląsk – Deweloper i Rynek Wtórny | Przegląd Domu"
      seoDescription="Profesjonalny odbiór techniczny mieszkania i domu od dewelopera oraz przegląd przed zakupem na rynku wtórnym na Śląsku (od 600 zł). Termowizja, normy PN, inżynier SLK/2122/OWOK/08."
      serviceSchemaName="Odbiór techniczny mieszkania i domu (od dewelopera i rynek wtórny) – Śląsk"
      servicePriceNumber={600}
      badge="RYNEK PIERWOTNY I WTÓRNY · ŚLĄSK"
      title="Odbiór techniczny nieruchomości – od dewelopera i rynek wtórny"
      lead="Kupujesz mieszkanie lub dom od dewelopera albo na rynku wtórnym? Niezależny inżynier z uprawnieniami budowlanymi (SLK/2122/OWOK/08) wykryje usterki, wady ukryte i niezgodności z normami PN, zanim podpiszesz protokół odbioru lub akt notarialny."
      ctaText="Umów odbiór techniczny"
      highlights={[
        "Odbiór od dewelopera wg Polskich Norm (PN) z pełnym wpisem usterek do protokołu odbioru",
        "Przegląd domu i mieszkania na rynku wtórnym przed zakupem — wykrywanie wad ukrytych i kosztów remontu",
        "Pomiary laserowe, wilgotnościomierz, kamera termowizyjna oraz opcjonalna inspekcja dachu dronem",
      ]}
      specs={{
        price: "od 600 zł",
        priceNote: "Mieszkanie od 600 zł · Dom / rynek wtórny: wycena wg metrażu",
        frequency: "Przed podpisaniem protokołu odbioru lub aktu notarialnego (~60–120 min)",
        credentials: "Uprawnienia budowlane SLK/2122/OWOK/08 (PIIB)",
        document: "Lista usterek / protokół odbioru + zalecenia do negocjacji ceny",
        area: "Cały Śląsk (Gliwice, Katowice, Zabrze, Tychy, Rybnik, Sosnowiec)",
      }}
      scopeTitle="Co dokładnie sprawdzamy podczas odbioru technicznego?"
      scopeItems={[
        {
          title: "Odbiór od dewelopera (rynek pierwotny)",
          description:
            "Pełna weryfikacja zgodności wykonania mieszkania lub domu z projektem, umową deweloperską i Polskimi Normami (PN).",
          points: [
            "Równość i pionowość tynków, płaszczyzna wylewek (łata 2 m, laser krzyżowy), kąty proste",
            "Stolarka okienna i drzwiowa: rysy na szybach wg normy, regulacja, uszczelki, osadzenie parapetów",
            "Balkony, tarasy (spadki, obróbki), instalacja elektryczna, wod-kan, CO, wentylacja oraz metraż",
          ],
        },
        {
          title: "Przegląd przed zakupem (rynek wtórny)",
          description:
            "Zanim kupisz używany dom lub mieszkanie na Śląsku, sprawdzamy stan konstrukcji i realny zakres ukrytych prac remontowych.",
          points: [
            "Wykrywanie ukrytej wilgoci, zagrzybienia, pęknięć ścian i skutków szkód górniczych",
            "Ocena stanu dachu, więźby dachowej, elewacji, ocieplenia, piwnic i fundamentów",
            "Weryfikacja wieku i stanu instalacji elektrycznej (w tym aluminium), gazowej i grzewczej",
          ],
        },
        {
          title: "Termowizja i diagnostyka wilgotności",
          description:
            "Sprzęt pomiarowy pokazuje to, czego nie widać gołym okiem ani na zdjęciach z ogłoszenia.",
          points: [
            "Kamera termowizyjna: mostki termiczne, braki izolacji, nieszczelne okna, przebieg podłogówki",
            "Wilgotnościomierz: kontrola zawilgocenia wylewek, tynków, narożników i piwnic",
            "Dla domów: możliwość rozszerzenia o inspekcję dachu i kominów dronem w 4K i termowizji",
          ],
        },
        {
          title: "Wsparcie przy odbiorze i negocjacji ceny",
          description:
            "Stoimy wyłącznie po stronie kupującego — rozmawiamy językiem technicznym z przedstawicielem dewelopera lub sprzedającym.",
          points: [
            "Pomoc w precyzyjnym sformułowaniu wpisów do protokołu odbioru (podstawa do rękojmi)",
            "Na rynku wtórnym: oszacowanie skali prac naprawczych jako twardy argument do obniżki ceny",
            "Możliwość sprawdzenia budynku także przed upływem 5-letniej rękojmi od dewelopera",
          ],
        },
      ]}
      processSteps={[
        {
          title: "Przesłanie podstawowych danych",
          description:
            "Podajesz miasto, metraż, typ rynku (deweloper / wtórny) oraz termin spotkania z deweloperem lub sprzedającym.",
        },
        {
          title: "Szczegółowa inspekcja (60–120 min)",
          description:
            "Sprawdzamy pomieszczenie po pomieszczeniu z użyciem lasera, łaty, kątownika, wilgotnościomierza i termowizji.",
        },
        {
          title: "Wpis usterek / podsumowanie",
          description:
            "Wpisujemy każdą usterkę do protokołu dewelopera lub omawiamy z Tobą na gorąco wszystkie ryzyka przed zakupem z rynku wtórnego.",
        },
        {
          title: "Spokojna decyzja",
          description:
            "Zyskujesz pewność, za co płacisz — deweloper usuwa wady na swój koszt, a na rynku wtórnym unikasz miny remontowej.",
        },
      ]}
      warningTitle="Koszt odbioru (od 600 zł) to ułamek ceny usunięcia ukrytych wad"
      warningText="Podczas jednego odbioru mieszkania od dewelopera wykrywamy średnio 15–35 usterek (porysowane pakiety szybowe, krzywe wylewki, brak kątów w łazience, mostki termiczne). Na rynku wtórnym wykrycie zawilgoconych fundamentów, nieszczelnego dachu lub starej instalacji elektrycznej potrafi uratować kupującego przed niespodziewanym remontem za 50 000–150 000 zł."
      warningBullets={[
        "Deweloper ma ustawowy obowiązek usunąć usterki wpisane do protokołu w ciągu 30 dni",
        "Na rynku wtórnym po podpisaniu aktu notarialnego dochodzenie roszczeń jest bardzo trudne",
        "W jednym terminie możemy dodać badanie termowizyjne lub lot dronem nad dachem domu",
      ]}
      faqs={[
        {
          q: "Ile wcześniej warto zarezerwować inżyniera na odbiór mieszkania od dewelopera?",
          a: "Najlepiej zgłosić się od razu, gdy deweloper poda proponowaną datę odbioru (zazwyczaj 5–14 dni wcześniej). W pilnych przypadkach na terenie Śląska jesteśmy w stanie umówić wizytę nawet w ciągu 2–3 dni roboczych.",
        },
        {
          q: "Czy na rynku wtórnym sprzedający zgadzają się na wizytę z inżynierem?",
          a: "Tak — uczciwy sprzedający nie ma nic do ukrycia i bez problemu zgadza się na nieinwazyjne oględziny z inżynierem. Jeśli sprzedający stanowczo odmawia takiego sprawdzenia, jest to zazwyczaj poważny sygnał ostrzegawczy.",
        },
        {
          q: "Czy badanie termowizyjne podczas odbioru ma sens latem?",
          a: "Do wiarygodnej oceny mostków termicznych i izolacji potrzebna jest różnica temperatur między wnętrzem a zewnętrzem (ok. 12–15°C), więc najlepiej sprawdza się od jesieni do wiosny. Natomiast wilgotnościomierz, pomiary geometrii, instalacji i inspekcja dachu dronem działają w 100% przez cały rok.",
        },
        {
          q: "Czy wykonujecie też odbiór domu przed upływem 5-letniej rękojmi od dewelopera?",
          a: "Tak! To ostatni moment, aby udokumentować wady ujawnione podczas eksploatacji (pęknięcia, nieszczelności tarasu/dachu, osiadanie) i zobowiązać dewelopera do ich bezpłatnej naprawy.",
        },
      ]}
      blogTopic="budowlany"
    />
  );
};

export default OdbiorTechniczny;
