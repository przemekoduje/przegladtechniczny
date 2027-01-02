import React, { useEffect } from 'react';
import { useLocation, Navigate, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { citiesData } from '../../helpers/citiesData';
import { useAuth } from '../../contexts/AuthContext';
import CitySchema from '../../components/SEO/CitySchema';

// Importy Twoich sekcji
import Main from "../../sections/main/Main";
import LocalContext from "../../sections/LocalContext/LocalContext";
import InspectionForm from "../../sections/inspectionsForm/InspectionForm";
import Footer from "../../sections/footer/Footer";
import Scope from "../../sections/scope/Scope";
import WhyImportant from "../../sections/WhyImportant/WhyImportant";
import CtaBanner from "../../sections/ctabanner/CtaBanner";
import Faq from "../../sections/faq/Faq";
import InspectionsTimeline from "../../components/InspectionsTimeline/InspectionsTimeline";

const CityLandingPage = () => {
  const { currentUser: user } = useAuth();
  const location = useLocation();

  // 1. Wyciągamy slug ręcznie z URL-a
  const citySlug = location.pathname.replace('/przeglad-budowlany-', '').replace('/', '');

  // 2. Szukamy danych miasta
  const cityData = citiesData.find(c => c.slug === citySlug);

  // 3. Scroll to top przy zmianie miasta
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [citySlug]);

  // 4. Jeśli ktoś wpisał błędny URL (miasto spoza bazy), przekieruj na Home
  if (!cityData) {
    return <Navigate to="/" replace />;
  }

  const scrollToInspectionForm = () => {
    const formSection = document.getElementById("inspection-form");
    if (formSection) {
      formSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  const pageTitle = cityData.seoTitle || `Przeglądy Budowlane ${cityData.name} - Inżynier z Uprawnieniami`;
  const pageDesc = cityData.seoDescription || `Profesjonalne okresowe przeglądy budowlane w mieście ${cityData.name} i na Śląsku. Roczne, 5-letnie, kontrole gazowe i elektryczne.`;
  const pageUrl = `https://przeglady-domu.com/przeglad-budowlany-${citySlug}`;

  // 5. Renderowanie
  return (
    <div className="city-landing-page">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:type" content="website" />
        <meta property="og:locale" content="pl_PL" />
        <meta property="og:site_name" content="Przeglądy Techniczne Nieruchomości" />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDesc} />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:image" content="https://przeglady-domu.com/images/v2/hh_desktop6.png" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={pageDesc} />
      </Helmet>

      <CitySchema cityData={cityData} />

      <Main customCity={cityData.name} user={user} />

      <LocalContext
        city={cityData.name}
        description={cityData.localDescription}
        risks={cityData.risks}
      />

      <Scope user={user} />

      <InspectionForm customCity={cityData.name} />

      <CtaBanner customCity={cityData.name} cityLocative={cityData.locative} />

      <WhyImportant customCity={cityData.name} cityLocative={cityData.locative} />

      <InspectionsTimeline
        user={user}
        onOrderClick={scrollToInspectionForm}
      />

      <Faq customCity={cityData.name} />

      <section
        aria-label={`Odbiory budowlane, pytania i obszar działania – ${cityData.name}`}
        style={{
          maxWidth: "1100px",
          margin: "0 auto",
          padding: "48px 24px 64px",
          borderTop: "1px solid #e2e8f0",
        }}
      >
        <div
          style={{
            background: "#0f172a",
            color: "#f8fafc",
            borderRadius: "16px",
            padding: "28px 30px",
            marginBottom: "40px",
            borderLeft: "5px solid #ea580c",
          }}
        >
          <span
            style={{
              display: "inline-block",
              fontSize: "0.78rem",
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "#fb923c",
              marginBottom: "8px",
            }}
          >
            Odbiory budowlane i techniczne · {cityData.name}
          </span>
          <h2 style={{ fontSize: "1.55rem", margin: "0 0 12px", color: "#ffffff" }}>
            Odbiory budowlane mieszkań od dewelopera i domów {cityData.locative} (600 zł)
          </h2>
          <p style={{ margin: "0 0 16px", color: "#cbd5e1", lineHeight: 1.65 }}>
            Kupujesz mieszkanie od dewelopera lub dom na rynku wtórnym {cityData.locative}? Niezależny inżynier z uprawnieniami budowlanymi (SLK/2122/OWOK/08) przeprowadzi szczegółowy odbiór techniczny (tynki, wylewki, okna, wilgotnościomierz, termowizja, szkody górnicze) za stałą cenę <strong>600 zł</strong>. Przy tej samej wizycie możemy również wykonać oficjalne <strong>Świadectwo Charakterystyki Energetycznej (wpis ŚCHE nr 38909)</strong> oraz <Link to="/inspekcje-dronem-termowizja" style={{ color: "#fb923c", fontWeight: 600 }}>inspekcję dachu dronem 4K</Link>.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
            <Link
              to="/odbior-techniczny"
              style={{
                display: "inline-block",
                padding: "11px 22px",
                borderRadius: "999px",
                background: "#ea580c",
                color: "#ffffff",
                fontWeight: 700,
                textDecoration: "none",
              }}
            >
              Sprawdź odbiory techniczne i ŚCHE
            </Link>
            <Link
              to="/form"
              style={{
                display: "inline-block",
                padding: "11px 22px",
                borderRadius: "999px",
                border: "1px solid rgba(255,255,255,0.28)",
                color: "#ffffff",
                fontWeight: 600,
                textDecoration: "none",
              }}
            >
              Umów wizytę {cityData.locative}
            </Link>
          </div>
        </div>

        <div style={{ marginBottom: "40px" }}>
          <h2 style={{ fontSize: "1.75rem", marginBottom: "20px", color: "#0f172a" }}>
            Przegląd domu i odbiory budowlane {cityData.locative} – najczęstsze pytania (FAQ)
          </h2>
          <div style={{ display: "grid", gap: "16px" }}>
            {(cityData.localFaqs || []).map((item, idx) => (
              <div
                key={idx}
                style={{
                  background: "#ffffff",
                  border: "1px solid #e2e8f0",
                  borderRadius: "12px",
                  padding: "20px 24px",
                }}
              >
                <h3 style={{ fontSize: "1.05rem", marginBottom: "8px", color: "#0f172a" }}>
                  {item.q}
                </h3>
                <p style={{ margin: 0, color: "#475569", lineHeight: 1.6 }}>{item.a}</p>
              </div>
            ))}
            <div
              style={{
                background: "#ffffff",
                border: "1px solid #e2e8f0",
                borderRadius: "12px",
                padding: "20px 24px",
              }}
            >
              <h3 style={{ fontSize: "1.05rem", marginBottom: "8px", color: "#0f172a" }}>
                Czy wykonujecie odbiory budowlane i techniczne mieszkań od dewelopera {cityData.locative}?
              </h3>
              <p style={{ margin: 0, color: "#475569", lineHeight: 1.6 }}>
                Tak — realizujemy odbiory budowlane mieszkań od dewelopera oraz przeglądy domów przed zakupem na rynku wtórnym {cityData.locative} w stałej cenie 600 zł (laser, łata, wilgotnościomierz, termowizja, normy PN). Możemy też od razu wystawić Świadectwo Charakterystyki Energetycznej (wpis ŚCHE nr 38909).
              </p>
            </div>
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: "24px",
            background: "#f8fafc",
            borderRadius: "12px",
            padding: "24px",
            border: "1px solid #e2e8f0",
          }}
        >
          <div>
            <h3 style={{ fontSize: "1rem", marginBottom: "10px", color: "#0f172a" }}>
              Powiązane przeglądy i odbiory {cityData.locative}
            </h3>
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: "6px" }}>
              <li><Link to="/przeglad-budowlany">Kontrola okresowa domu jednorodzinnego i budynków (400 zł)</Link></li>
              <li><Link to="/przeglad-elektryczny">Przegląd elektryczny i pomiary SEP (400 zł)</Link></li>
              <li><Link to="/przeglad-gazowy">Roczny przegląd instalacji gazowej (250 zł)</Link></li>
              <li><Link to="/przeglad-wentylacyjny">Przegląd wentylacji grawitacyjnej anemometrem (350 zł)</Link></li>
              <li><Link to="/odbior-techniczny">Odbiory budowlane i techniczne {cityData.locative} (600 zł) + ŚCHE</Link></li>
              <li><Link to="/inspekcje-dronem-termowizja">Inspekcje dronem, termowizja i pomiary terenowe</Link></li>
              <li><Link to="/form">Formularz zamówienia online (bez logowania)</Link></li>
            </ul>
          </div>

          {cityData.nearbyCities?.length > 0 && (
            <div>
              <h3 style={{ fontSize: "1rem", marginBottom: "10px", color: "#0f172a" }}>
                Przeglądy i odbiory budowlane w okolicznych miastach
              </h3>
              <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexWrap: "wrap", gap: "8px" }}>
                {cityData.nearbyCities.map((nb) => (
                  <li key={nb.slug}>
                    <Link
                      to={`/przeglad-budowlany-${nb.slug}`}
                      style={{
                        display: "inline-block",
                        padding: "6px 12px",
                        background: "#ffffff",
                        border: "1px solid #cbd5e1",
                        borderRadius: "999px",
                        fontSize: "0.9rem",
                        textDecoration: "none",
                        color: "#0f172a",
                      }}
                    >
                      Przegląd budowlany {nb.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default CityLandingPage;