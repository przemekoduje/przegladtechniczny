import React from "react";
import ServicePageTemplate from "../../components/ServicePageTemplate/ServicePageTemplate";

const OdbiorTechniczny = () => {
  return (
    <ServicePageTemplate
      path="/odbior-techniczny"
      seoTitle="Odbiór Techniczny Nieruchomości Śląsk (600 zł) i Świadectwa Energetyczne (ŚCHE)"
      seoDescription="Profesjonalny odbiór techniczny mieszkania i domu od dewelopera oraz przegląd przed zakupem na Śląsku (600 zł). Wykonujemy również Świadectwa Charakterystyki Energetycznej (wpis ŚCHE nr 38909). Termowizja, normy PN, inżynier SLK/2122/OWOK/08."
      serviceSchemaName="Odbiór techniczny mieszkania i domu (deweloper, rynek wtórny) oraz Świadectwa Charakterystyki Energetycznej (ŚCHE) – Śląsk"
      servicePriceNumber={600}
      badge="RYNEK PIERWOTNY I WTÓRNY · ŚCHE 38909 · ŚLĄSK"
      title="Odbiór techniczny nieruchomości i świadectwa energetyczne (ŚCHE)"
      lead="Kupujesz mieszkanie lub dom od dewelopera albo na rynku wtórnym? Niezależny inżynier z uprawnieniami budowlanymi (SLK/2122/OWOK/08) i wpisem do rejestru ŚCHE (nr 38909) wykryje usterki i wady ukryte przed podpisaniem protokołu odbioru lub aktu notarialnego — a przy okazji może również wykonać obowiązkowe Świadectwo Charakterystyki Energetycznej."
      ctaText="Umów odbiór lub ŚCHE"
      highlights={[
        "Odbiór mieszkania lub domu od dewelopera wg Polskich Norm (PN) z pełnym wpisem usterek do protokołu odbioru (600 zł)",
        "Przegląd domu i mieszkania na rynku wtórnym przed zakupem — wykrywanie wad ukrytych, wilgoci, szkód górniczych i kosztów remontu",
        "Świadectwa Charakterystyki Energetycznej (ŚCHE, wpis nr 38909) — do aktu notarialnego, wynajmu, odbioru budowy lub weryfikacji świadectwa od sprzedającego",
      ]}
      specs={{
        price: "600 zł",
        priceNote: "Odbiór mieszkania/domu: 600 zł · ŚCHE (nr 38909): wycena indywidualna lub w pakiecie",
        frequency: "Przed podpisaniem protokołu odbioru lub aktu notarialnego (~60–120 min)",
        credentials: "Uprawnienia budowlane SLK/2122/OWOK/08 (PIIB) · Rejestr ŚCHE nr 38909",
        document: "Protokół odbioru / lista usterek (PDF nawet w 3h) + opcjonalne ŚCHE w centralnym rejestrze",
        area: "Cały Śląsk (Gliwice, Katowice, Zabrze, Tarnowskie Góry, Tychy, Rybnik, Sosnowiec)",
      }}
      scopeTitle="Co dokładnie sprawdzamy podczas odbioru technicznego i audytu?"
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
          title: "Świadectwa Charakterystyki Energetycznej (ŚCHE)",
          description:
            "Posiadamy państwowe uprawnienia i wpis do centralnego rejestru ŚCHE (nr 38909) — wykonujemy świadectwa energetyczne oraz weryfikujemy poprawność świadectw otrzymanych od dewelopera lub sprzedającego.",
          points: [
            "Sporządzanie ŚCHE dla mieszkań i domów jednorodzinnych (sprzedaż, wynajem, odbiór budowy, programy dotacyjne)",
            "Oficjalna rejestracja w Centralnym Rejestrze Charakterystyki Energetycznej Budynków (MRiT)",
            "Możliwość połączenia wizji lokalnej do ŚCHE z odbiorem technicznym lub termowizją podczas jednej wizyty",
          ],
        },
        {
          title: "Termowizja, wilgotność i wsparcie w negocjacjach",
          description:
            "Sprzęt pomiarowy pokazuje wady niewidoczne gołym okiem i daje twarde argumenty w rozmowie z deweloperem lub sprzedającym.",
          points: [
            "Kamera termowizyjna i wilgotnościomierz: mostki termiczne, braki izolacji, nieszczelne okna, zawilgocenia wylewek i piwnic",
            "Dla domów: opcjonalna inspekcja dachu i kominów dronem w 4K oraz termowizji",
            "Wpis usterek do protokołu odbioru (rękojmia 5 lat) lub oszacowanie kosztów napraw do negocjacji ceny",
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
          q: "Czy wykonujecie również Świadectwa Charakterystyki Energetycznej (ŚCHE)?",
          a: "Tak — mgr inż. Przemysław Rakotny posiada uprawnienia i wpis do Centralnego Rejestru Charakterystyki Energetycznej Budynków nr 38909. Możesz zamówić samo ŚCHE (do sprzedaży, najmu lub zakończenia budowy) albo połączyć je w jednej wizycie z odbiorem technicznym mieszkania lub domu.",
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
