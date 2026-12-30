import React, { useEffect, useState } from "react";
import "../PrzegladB/przegladB.scss";
import { useNavigate, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import ServiceBlogSection from "../../components/ServiceBlogSection/ServiceBlogSection";

const OdbiorTechniczny = ({ user }) => {
  const [userPhoto, setUserPhoto] = useState("/images/user-50.png");
  const navigate = useNavigate();

  const scrollToSection = (id) => {
    setTimeout(() => {
      navigate("/", { state: { scrollTo: id } });
    }, 300);
  };

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (user?.photoURL) {
      setUserPhoto(user.photoURL);
    } else {
      setUserPhoto("/images/user-50.png");
    }
  }, [user]);

  const faqSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: "Odbiór techniczny mieszkania i domu (od dewelopera i rynek wtórny) – Śląsk",
        provider: { "@id": "https://przeglady-domu.com/#business" },
        areaServed: { "@type": "AdministrativeArea", name: "Śląsk" },
        url: "https://przeglady-domu.com/odbior-techniczny",
        offers: {
          "@type": "Offer",
          priceCurrency: "PLN",
          price: "600",
          description: "Odbiór techniczny mieszkania lub domu od dewelopera oraz przegląd przed zakupem na rynku wtórnym",
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: "Co sprawdza inżynier podczas odbioru technicznego mieszkania lub domu od dewelopera?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Sprawdzamy zgodność z normami budowlanymi i umową deweloperską: równość tynków i posadzek (łata, laser), kąty proste, stolarkę okienną i drzwiową (rysy, szczelność, regulacja), balkony, tarasy, instalacje elektryczną, wod-kan i grzewczą, wentylację oraz badanie kamerą termowizyjną (mostki termiczne, zawilgocenia).",
            },
          },
          {
            "@type": "Question",
            name: "Dlaczego warto zamówić odbiór techniczny na rynku wtórnym przed zakupem?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Na rynku wtórnym sprzedający nie zawsze informuje o ukrytych wadach: wilgoci w piwnicy, nieszczelnym dachu, spękaniach po szkodach górniczych na Śląsku czy przestarzałej instalacji elektrycznej. Audyt inżyniera przed podpisaniem aktu notarialnego chroni przed kosztownymi niespodziankami i daje konkretne argumenty do negocjacji ceny.",
            },
          },
          {
            "@type": "Question",
            name: "Ile kosztuje odbiór techniczny nieruchomości na Śląsku?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Standardowy odbiór techniczny mieszkania lub domu od dewelopera oraz przegląd przed zakupem na rynku wtórnym kosztuje od 600 zł. Opcjonalnie można rozszerzyć wizytę o termowizję lub inspekcję dachu dronem.",
            },
          },
        ],
      },
    ],
  };

  return (
    <>
      <Helmet>
        <title>Odbiór Techniczny Nieruchomości Śląsk – Deweloper i Rynek Wtórny | Przegląd Domu</title>
        <meta
          name="description"
          content="Profesjonalny odbiór techniczny mieszkania i domu od dewelopera oraz przegląd przed zakupem na rynku wtórnym na Śląsku (od 600 zł). Termowizja, normy PN, inżynier SLK/2122/OWOK/08."
        />
        <link rel="canonical" href="https://przeglady-domu.com/odbior-techniczny" />
        <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
      </Helmet>

      <section className="przeglad-budowlany">
        <div className="container_info">
          <h1>Odbiór techniczny nieruchomości – od dewelopera i rynek wtórny</h1>
          <div className="textsAndButton">
            <div className="left">
              <p className="description">
                Kupujesz mieszkanie lub dom od dewelopera albo na rynku wtórnym na Śląsku?
                Niezależny inżynier z uprawnieniami budowlanymi (SLK/2122/OWOK/08) wykryje
                usterki i wady ukryte, które dla niewprawnego oka są niewidoczne — zanim
                podpiszesz protokół odbioru lub akt notarialny. Cena od 600 zł.
              </p>

              <button
                className="main_button"
                onClick={() => scrollToSection("inspection-form")}
              >
                <span>Umów odbiór techniczny</span>
                <div className="btn-icon">
                  <img src={userPhoto} alt="Profil" />
                </div>
              </button>
            </div>
            <div className="right">
              <div className="steps">
                <p>Co dokładnie sprawdzamy podczas odbioru:</p>
                <ul>
                  <li>
                    <strong>Rynek pierwotny (od dewelopera):</strong> tynki, wylewki, kąty,
                    pionowość ścian, okna i drzwi (rysy, uszczelki, osadzenie), balkony,
                    instalacje, wentylacja oraz wpis wszystkich usterek do protokołu odbioru.
                  </li>
                  <li>
                    <strong>Rynek wtórny (przed zakupem):</strong> stan konstrukcji, dachu,
                    elewacji i fundamentów, ślady wilgoci i zagrzybienia, szkody górnicze,
                    stan instalacji elektrycznej, gazowej i CO oraz realna ocena kosztów remontu.
                  </li>
                  <li>
                    <strong>Wsparcie diagnostyczne:</strong> pomiary laserowe, wilgotnościomierz,
                    kamera termowizyjna oraz (dla domów) opcjonalna{" "}
                    <Link to="/inspekcje-dronem-termowizja">inspekcja dachu dronem</Link>.
                  </li>
                  <li>
                    <strong>Konkretny raport i argumenty:</strong> otrzymujesz listę usterek z
                    odniesieniem do norm budowlanych (PN) — podstawę do naprawy przez dewelopera
                    lub negocjacji ceny na rynku wtórnym.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="container_faq">
          <div className="faq faq_one">
            <p>Czym różni się odbiór od dewelopera od przeglądu nieruchomości na rynku wtórnym?</p>
            <span>
              Przy odbiorze od dewelopera weryfikujemy zgodność wykonania lokalu lub domu z
              Polskimi Normami (PN), projektem i standardem wykończenia z umowy, a wszystkie
              wykryte usterki wpisujemy do oficjalnego protokołu — deweloper ma prawny obowiązek
              usunąć je na swój koszt. Na rynku wtórnym skupiamy się przede wszystkim na wykryciu
              wad ukrytych (zawilgocenia, mostki termiczne, stan dachu, więźby, pęknięcia
              konstrukcyjne i szkody górnicze na Śląsku, stan instalacji elektrycznej i gazowej),
              co chroni Cię przed nietrafionym zakupem i często pozwala wynegocjować obniżkę ceny
              o kilkanaście lub kilkadziesiąt tysięcy złotych.
            </span>
            <button
              className="main_button"
              onClick={() => scrollToSection("inspection-form")}
            >
              <span>Zamów odbiór z inżynierem</span>
              <div className="btn-icon">
                <img src={userPhoto} alt="Profil" />
              </div>
            </button>
          </div>

          <div className="faq faq_two">
            <p>Czy sprawdzacie domy i mieszkania również z użyciem termowizji i drona?</p>
            <span>
              Tak. W okresie chłodniejszym (lub przy odpowiedniej różnicy temperatur) badanie
              termowizyjne ujawnia mostki termiczne, braki ocieplenia, nieszczelności okien,
              przebieg ogrzewania podłogowego oraz ukryte zawilgocenia. Przy zakupie domu
              jednorodzinnego możemy dodatkowo wykonać{" "}
              <Link to="/inspekcje-dronem-termowizja">
                inspekcję dachu i kominów dronem
              </Link>{" "}
              — bez konieczności wchodzenia na stromą połać.
            </span>
          </div>

          <div className="faq faq_three">
            <p>Na jakim obszarze wykonujecie odbiory techniczne i jak szybko można umówić termin?</p>
            <span>
              Działamy na terenie całego województwa śląskiego: Gliwice, Katowice, Zabrze,
              Tychy, Rybnik, Bytom, Chorzów, Ruda Śląska, Sosnowiec, Mikołów, Tarnowskie Góry i
              okolice. Terminy odbiorów dopasowujemy do harmonogramu dewelopera lub wizyty u
              sprzedającego — najczęściej w ciągu 2–4 dni roboczych. Zobacz też nasze{" "}
              <Link to="/przeglad-budowlany">okresowe przeglądy budowlane</Link>.
            </span>
          </div>
        </div>

        <div className="container_warning">
          <h2>KOSZT ODBIORU TO UŁAMEK CENY USUNIĘCIA USTEREK</h2>
          <p>
            Średnia wartość usterek wykrywanych podczas jednego odbioru technicznego mieszkania
            lub domu wynosi od kilku do kilkudziesięciu tysięcy złotych (krzywe wylewki,
            porysowane pakiety szybowe, nieszczelny dach, zawilgocona piwnica czy błędy w
            instalacjach). Wizyta niezależnego inżyniera od 600 zł zwraca się wielokrotnie już
            przy pierwszej wykrytej wadzie.
          </p>
        </div>

        <ServiceBlogSection topic="budowlany" />
      </section>
    </>
  );
};

export default OdbiorTechniczny;
