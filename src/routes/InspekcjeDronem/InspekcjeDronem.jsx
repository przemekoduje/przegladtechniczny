import React, { useEffect, useState } from "react";
import "../PrzegladB/przegladB.scss";
import { useNavigate, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import ServiceBlogSection from "../../components/ServiceBlogSection/ServiceBlogSection";

const InspekcjeDronem = ({ user }) => {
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
        name: "Inspekcje dronem, termowizja z drona i pomiary terenowe (fotogrametria) – Śląsk",
        provider: { "@id": "https://przeglady-domu.com/#business" },
        areaServed: { "@type": "AdministrativeArea", name: "Śląsk" },
        url: "https://przeglady-domu.com/inspekcje-dronem-termowizja",
      },
      {
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: "Jakie przeglądy techniczne można wykonać przy użyciu drona?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Dronem wykonujemy inspekcje wizualne i termowizyjne dachów (stromych i płaskich), kominów, rynien, elewacji wysokich budynków, hal przemysłowych, instalacji fotowoltaicznych (PV), a także dokumentację szkód po wichurach i gradobiciach dla ubezpieczycieli.",
            },
          },
          {
            "@type": "Question",
            name: "Na czym polega termowizja z drona dla budynków i fotowoltaiki?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Kamera termowizyjna zamontowana na dronie wykrywa straty ciepła przez dach i elewację, mostki termiczne, zawilgocenia termoizolacji dachów płaskich oraz tzw. hot-spoty, uszkodzone ogniwa i błędne połączenia w panelach fotowoltaicznych.",
            },
          },
          {
            "@type": "Question",
            name: "Jakie pomiary terenowe wykonujecie dronem?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Realizujemy naloty fotogrametryczne, ortofotomapy, modele 3D terenu i obiektów, pomiary powierzchni dachów i działek, obmiary objętości hałd oraz mas ziemnych, a także okresowe monitorowanie postępu prac na placach budów na terenie całego Śląska.",
            },
          },
        ],
      },
    ],
  };

  return (
    <>
      <Helmet>
        <title>Inspekcje Dronem, Termowizja i Pomiary Terenowe Śląsk | Przeglądy Budowlane</title>
        <meta
          name="description"
          content="Profesjonalne przeglądy i inspekcje dronem na Śląsku: dachy, elewacje, termowizja budynków i fotowoltaiki (PV), fotogrametria i pomiary terenowe. Inżynier z uprawnieniami."
        />
        <link rel="canonical" href="https://przeglady-domu.com/inspekcje-dronem-termowizja" />
        <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
      </Helmet>

      <section className="przeglad-budowlany">
        <div className="container_info">
          <h1>Inspekcje dronem, termowizja i pomiary terenowe – Śląsk</h1>
          <div className="textsAndButton">
            <div className="left">
              <p className="description">
                Wykonujemy zaawansowane przeglądy techniczne przy użyciu drona na terenie całego
                Śląska — bez kosztownych rusztowań, podnośników i ryzyka pracy na wysokości.
                Łączymy wiedzę inżyniera budownictwa (SLK/2122/OWOK/08) z diagnostyką optyczną,
                termowizyjną oraz fotogrametrycznymi pomiarami terenowymi.
              </p>

              <button
                className="main_button"
                onClick={() => scrollToSection("inspection-form")}
              >
                <span>Zapytaj o wycenę lotu</span>
                <div className="btn-icon">
                  <img src={userPhoto} alt="Profil" />
                </div>
              </button>
            </div>
            <div className="right">
              <div className="steps">
                <p>Zakres zastosowań drona w naszych usługach:</p>
                <ul>
                  <li>
                    <strong>Przeglądy dachów, kominów i elewacji:</strong> ocena pokrycia
                    dachowego, obróbek blacharskich, rynien, pęknięć elewacji i trudno dostępnych
                    elementów (domy, kamienice, hale, budynki wielkopowierzchniowe &gt;2000 m²).
                  </li>
                  <li>
                    <strong>Termowizja z drona (budynki i fotowoltaika PV):</strong> wykrywanie
                    mostków termicznych, strat ciepła, zawilgoceń dachów płaskich oraz hot-spotów
                    i uszkodzeń paneli słonecznych.
                  </li>
                  <li>
                    <strong>Pomiary terenowe i fotogrametria:</strong> ortofotomapy wysokiej
                    rozdzielczości, modele 3D terenu i budynków, pomiary powierzchni dachów i
                    działek oraz obmiary objętości mas ziemnych / hałd.
                  </li>
                  <li>
                    <strong>Dokumentacja budów i szkód:</strong> cykliczne raporty z postępu
                    robót dla inwestorów oraz precyzyjna dokumentacja foto/wideo szkód
                    pogodowych (wichury, grad) do ubezpieczyciela.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div className="container_faq">
          <div className="faq faq_one">
            <p>Dlaczego inspekcja dachu i budynku dronem z inżynierem jest lepsza niż sam lot?</p>
            <span>
              Sam obraz z kamery to dopiero połowa sukcesu — kluczowa jest rzetelna interpretacja
              inżynierska. Jako uprawniony inżynier budownictwa nie tylko wykonuję nalot w wysokiej
              rozdzielczości (optycznej i termowizyjnej), ale od razu oceniam istotność wykrytych
              uszkodzeń, sporządzam oficjalny protokół z zaleceniami naprawczymi i — w razie
              potrzeby — łączę nalot z obowiązkowym{" "}
              <Link to="/przeglad-budowlany">okresowym przeglądem budowlanym</Link> lub{" "}
              <Link to="/odbior-techniczny">odbiorem technicznym nieruchomości</Link>.
            </span>
            <button
              className="main_button"
              onClick={() => scrollToSection("inspection-form")}
            >
              <span>Umów inspekcję dronem</span>
              <div className="btn-icon">
                <img src={userPhoto} alt="Profil" />
              </div>
            </button>
          </div>

          <div className="faq faq_two">
            <p>Jakie pomiary terenowe i fotogrametryczne wykonujecie z powietrza?</p>
            <span>
              Wykorzystujemy drony pomiarowe do tworzenia dokładnych ortofotomap, numerycznych
              modeli terenu (NMT) oraz chmur punktów 3D. Pozwala to szybko i precyzyjnie zmierzyć
              powierzchnię działki lub dachu, obliczyć kubaturę hałd kruszywa i mas ziemnych na
              budowie, zinwentaryzować rozległy teren inwestycyjny oraz na bieżąco dokumentować
              etapy realizacji inwestycji dla inwestorów i kierowników budów na Śląsku.
            </span>
          </div>

          <div className="faq faq_three">
            <p>Dla kogo przeznaczone są usługi termowizji z drona i przeglądów fotowoltaiki?</p>
            <span>
              Usługę realizujemy zarówno dla właścicieli domów jednorodzinnych (sprawdzenie
              ocieplenia dachu, wykrycie zawilgoceń, kontrola przydomowej instalacji PV), jak i
              dla firm, wspólnot mieszkaniowych, zarządców hal magazynowych i farm
              fotowoltaicznych na terenie całego Śląska (Gliwice, Katowice, Zabrze, Tychy,
              Rybnik, Sosnowiec i okolice).
            </span>
          </div>
        </div>

        <div className="container_warning">
          <h2>SZYBKO, BEZPIECZNIE I BEZ KOSZTÓW RUSZTOWAŃ</h2>
          <p>
            Tradycyjna inspekcja wysokiego dachu, komina czy hali wymaga wynajmu podnośnika
            koszowego lub rozstawienia rusztowań. Przegląd z użyciem drona z kamerą optyczną i
            termowizyjną trwa kilkadziesiąt minut, obniża koszt kontroli i pozwala udokumentować
            każdy detal w jakości 4K wraz z raportem inżynierskim.
          </p>
        </div>

        <ServiceBlogSection topic="budowlany" />
      </section>
    </>
  );
};

export default InspekcjeDronem;
