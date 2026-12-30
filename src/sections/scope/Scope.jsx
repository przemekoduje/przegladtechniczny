import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Home as HomeIcon, Building2 } from 'lucide-react';
import './scope.scss';
import OrderButton from '../../components/OrderButton/OrderButton';
import CallButton from '../../components/CallButton/CallButton';
import { trackAuditInteraction, trackCtaClick } from '../../utils/analytics';

const Scope = ({ user }) => {
  const [activeServiceHover, setActiveServiceHover] = useState(null);
  const [activeServiceClick, setActiveServiceClick] = useState(null);
  const [isMobileModalOpen, setIsMobileModalOpen] = useState(false);

  const handleServiceClick = (id) => {
    setActiveServiceClick(id);
    const matched = services.find((s) => s.id === id);
    trackAuditInteraction(id, matched?.title || id);
    if (window.innerWidth < 1024) {
      setIsMobileModalOpen(true);
    }
  };

  const closeMobileModal = () => {
    setIsMobileModalOpen(false);
  };

  const scrollToInspectionForm = () => {
    trackCtaClick("Umów przegląd", `audit_${activeServiceId}`, "#inspection-form");
    const formSection = document.getElementById("inspection-form");
    if (formSection) {
      formSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  const services = [
    {
      id: 'b2b',
      title: "Przeglądy roczne (B2B)",
      description: "Dla zarządców wspólnot, budynków biurowych, przemysłowych i wielkopowierzchniowych",
      features: ["Wymagane Art. 62 Prawa Budowlanego", "Kontrola instalacji i konstrukcji", "Wpis do KOB"],
      price: "Wycena indywidualna",
      backContent: "Nasze przeglądy roczne dla sektora B2B to gwarancja spełnienia wszystkich wymogów prawnych dla dużych obiektów.",
      link: "/przeglad-budowlany",
      linkText: "Szczegóły przeglądów budowlanych"
    },
    {
      id: 'walls',
      title: "Przeglądy 5-letnie domu",
      description: "Przegląd budowlany (400 zł) i elektryczny (400 zł) lub kompletny pakiet 5-letni: budowlany + elektryczny + gaz (900 zł)",
      features: ["Wymagany do wypłaty odszkodowania (OWU)", "Budowlany (400 zł), elektryczny (400 zł), pakiet z gazem (900 zł)", "Sprawdzenie stanu technicznego domu"],
      price: "400 zł / Pakiet 900 zł",
      backContent: "Przegląd 5-letni domu to nie tylko formalność dla ubezpieczyciela, ale przede wszystkim spokój o bezpieczeństwo twoich bliskich.",
      link: "/przeglad-budowlany",
      linkText: "Szczegóły przeglądu 5-letniego i rocznego"
    },
    {
      id: 'pipes',
      title: "Instalacje: Gaz i Prąd",
      description: "Okresowa kontrola bezpieczeństwa instalacji w Twoim budynku",
      features: ["Kontrola szczelności instalacji gazowej (250 zł)", "Pomiary elektryczne (400 zł)", "Przegląd wentylacji grawitacyjnej (350 zł)"],
      price: "od 250 zł",
      backContent: "Nieszczelna instalacja gazowa lub przestarzała elektryka mogą stanowić bezpośrednie zagrożenie.",
      link: "/przeglad-gazowy",
      linkText: "Szczegóły przeglądu gazowego i elektrycznego"
    },
    {
      id: 'foundation',
      title: "Odbiór techniczny (Deweloper i Rynek Wtórny)",
      description: "Odbiór techniczny mieszkania i domu od dewelopera oraz szczegółowy przegląd przed zakupem na rynku wtórnym",
      features: ["Odbiór od dewelopera wg norm PN i protokół usterek (od 600 zł)", "Przegląd domu i mieszkania na rynku wtórnym przed zakupem", "Wykrywanie wad ukrytych, wilgoci, szkód górniczych i termowizja"],
      price: "Odbiór: od 600 zł / Nadzory: wyc. ind.",
      backContent: "Jako niezależni inżynierowie stajemy po stronie kupującego — zarówno przy odbiorze od dewelopera, jak i przy sprawdzeniu nieruchomości z rynku wtórnego.",
      link: "/odbior-techniczny",
      linkText: "Szczegóły odbioru (deweloper i rynek wtórny)"
    },
    {
      id: 'roof',
      title: "Przeglądy Dronem, Termowizja i Pomiary",
      description: "Inspekcje dachów, elewacji i hal dronem, termowizja budynków i fotowoltaiki (PV) oraz pomiary terenowe (fotogrametria)",
      features: ["Inspekcje dachów, kominów, elewacji i hal dronem 4K", "Termowizja z drona: straty ciepła, dachy płaskie, panele PV", "Pomiary terenowe: ortofotomapy, modele 3D, obmiary hałd i działek"],
      price: "Wycena indywidualna",
      backContent: "Łączymy uprawnienia inżyniera budownictwa z nowoczesnymi dronami optycznymi, termowizyjnymi i pomiarowymi — szybko, dokładnie i bez rusztowań.",
      link: "/inspekcje-dronem-termowizja",
      linkText: "Szczegóły inspekcji dronem, termowizji i pomiarów"
    },
    {
      id: 'energy',
      title: "Energetyka (ŚCHE)",
      description: "Dokumentacja energetyczna wymagana przy sprzedaży, wynajmie lub dotacjach",
      features: ["Świadectwa Charakterystyki Energetycznej", "Audyty energetyczne", "Optymalizacja kosztów ogrzewania"],
      price: "Wycena indywidualna",
      backContent: "Sprzedajesz lub wynajmujesz nieruchomość? Potrzebujesz Świadectwa Charakterystyki Energetycznej (ŚCHE)."
    }
  ];

  const activeServiceId = activeServiceClick || activeServiceHover || 'walls'; // default to walls
  const activeService = services.find(s => s.id === activeServiceId);
  const activeSegment = ['b2b', 'foundation'].includes(activeServiceId) ? 'b2b' : 'b2c';

  const handleSegmentSelect = (segment) => {
    const targetId = segment === 'b2b' ? 'b2b' : 'walls';
    setActiveServiceClick(targetId);
    setActiveServiceHover(null);
    trackAuditInteraction(`segment_${segment}`, segment === 'b2b' ? 'Wspólnoty i firmy (B2B)' : 'Dom jednorodzinny (B2C)');
  };

  return (
    <section className="scope-section" id="scope">
      <div className="scope-container-blueprint">

        <div className="scope-header-blueprint">
          <h2>Interaktywny Audyt Budowlany</h2>
          <p>Wybierz typ obiektu lub kliknij elementy budynku, aby poznać zakres i ceny usług inżynieryjnych.</p>
        </div>

        {/* B2C vs B2B Segment Switcher */}
        <div className="scope-segment-switcher" role="tablist" aria-label="Typ klienta">
          <button
            type="button"
            role="tab"
            aria-selected={activeSegment === 'b2c'}
            className={`segment-card ${activeSegment === 'b2c' ? 'active' : ''}`}
            onClick={() => handleSegmentSelect('b2c')}
          >
            <div className="segment-icon">
              <HomeIcon size={22} />
            </div>
            <div className="segment-body">
              <div className="segment-top">
                <span className="segment-tag">Klienci indywidualni (B2C)</span>
                <span className="segment-price-pill">Ceny od 250 zł · Pakiet 5-letni 900 zł</span>
              </div>
              <h4>Dom jednorodzinny i mieszkanie</h4>
              <p>Pakiet 5-letni: budowlany + elektryczny + gaz (900 zł), budowlany (400 zł), elektryczny (400 zł), gaz (250 zł), wentylacja (350 zł), odbiór od dewelopera i na rynku wtórnym (od 600 zł), termowizja i dron.</p>
            </div>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeSegment === 'b2b'}
            className={`segment-card ${activeSegment === 'b2b' ? 'active' : ''}`}
            onClick={() => handleSegmentSelect('b2b')}
          >
            <div className="segment-icon">
              <Building2 size={22} />
            </div>
            <div className="segment-body">
              <div className="segment-top">
                <span className="segment-tag">Zarządcy i Biznes (B2B)</span>
                <span className="segment-price-pill">Wpis do KOB / c-KOB · Wycena ind.</span>
              </div>
              <h4>Wspólnoty, spółdzielnie, hale i biura</h4>
              <p>Kontrole roczne, półroczne (&gt;2000 m²) i 5-letnie (art. 62), inspekcje dachów i fotowoltaiki dronem, termowizja oraz pomiary terenowe (fotogrametria, ortofotomapy).</p>
            </div>
          </button>
        </div>

        {/* Quick service tabs for direct access */}
        <div className="scope-quick-pills">
          {services.map((s) => (
            <button
              key={s.id}
              type="button"
              className={`scope-pill ${activeServiceId === s.id ? 'active' : ''}`}
              onClick={() => handleServiceClick(s.id)}
            >
              <span>{s.title}</span>
              <span className="pill-price">{s.price}</span>
            </button>
          ))}
        </div>

        <div className="audit-layout">

          <div className="audit-svg-container" style={{ background: '#fff' }}>
            <svg viewBox="0 0 1024 1024" className="interactive-house-svg" preserveAspectRatio="xMidYMid meet">

              {/* Background Image - Charcoal Sketch */}
              <image href={require("../../assets/blueprint-schematic.png")} x="0" y="0" width="1024" height="1024" />

              {/* 1. Walls / Przeglądy 5-letnie domu (Main house walls and rooms) */}
              <g
                className={`svg-group hover-zone ${activeServiceId === 'walls' ? 'active' : ''}`}
                onMouseEnter={() => setActiveServiceHover('walls')}
                onMouseLeave={() => setActiveServiceHover(null)}
                onClick={() => handleServiceClick('walls')}
              >
                <polygon points="120,320 528,320 528,780 120,780" className="svg-hotspot" />
              </g>

              {/* 2. B2B / Przeglądy roczne (Commercial Right Wing) */}
              <g
                className={`svg-group hover-zone ${activeServiceId === 'b2b' ? 'active' : ''}`}
                onMouseEnter={() => setActiveServiceHover('b2b')}
                onMouseLeave={() => setActiveServiceHover(null)}
                onClick={() => handleServiceClick('b2b')}
              >
                <polygon points="528,340 910,340 910,780 528,780" className="svg-hotspot" />
              </g>

              {/* 3. Pipes / Instalacje Gaz i Prąd (Piping lines inside walls and kitchen area) */}
              <g
                className={`svg-group hover-zone ${activeServiceId === 'pipes' ? 'active' : ''}`}
                onMouseEnter={() => setActiveServiceHover('pipes')}
                onMouseLeave={() => setActiveServiceHover(null)}
                onClick={() => handleServiceClick('pipes')}
              >
                {/* Specific inner hotspots marking "Electrical" and "Plumbing" zones from the sketch */}
                <rect x="238" y="325" width="280" height="300" className="svg-hotspot" />
                <rect x="135" y="635" width="375" height="145" className="svg-hotspot" />
              </g>

              {/* 4. Roof / Termowizja i Dron (Attic & Roof) */}
              <g
                className={`svg-group hover-zone ${activeServiceId === 'roof' ? 'active' : ''}`}
                onMouseEnter={() => setActiveServiceHover('roof')}
                onMouseLeave={() => setActiveServiceHover(null)}
                onClick={() => handleServiceClick('roof')}
              >
                <polygon points="325,145 100,320 550,320" className="svg-hotspot" />
                <rect x="290" y="70" width="70" height="85" className="svg-hotspot" /> {/* Chimney */}
              </g>

              {/* 5. Foundation / Doradztwo i Nadzory (Ground and Piers) */}
              <g
                className={`svg-group hover-zone ${activeServiceId === 'foundation' ? 'active' : ''}`}
                onMouseEnter={() => setActiveServiceHover('foundation')}
                onMouseLeave={() => setActiveServiceHover(null)}
                onClick={() => handleServiceClick('foundation')}
              >
                <rect x="0" y="780" width="1024" height="150" className="svg-hotspot" />
              </g>

              {/* 6. Energy / ŚCHE (Thermal Envelope) */}
              <g
                className={`svg-group hover-zone ${activeServiceId === 'energy' ? 'active' : ''}`}
                onMouseEnter={() => setActiveServiceHover('energy')}
                onMouseLeave={() => setActiveServiceHover(null)}
                onClick={() => handleServiceClick('energy')}
              >
                {/* A glowing envelope tracing the full exterior boundary of both structures */}
                <path d="M 0 780
                         L 0 514
                         L 100 440
                         L 100 320
                         L 326 142
                         L 556 320
                         L 556 339
                         L 910 339
                         L 910 780
                         Z"
                  className="svg-hotspot-envelope" />
              </g>

            </svg>
          </div>

          {/* RIGHT/MODAL: Active Service Details Panel */}
          <div className={`audit-details-panel ${isMobileModalOpen ? 'mobile-modal-open' : ''}`}>
            {activeService && (
              <div className="blueprint-card" key={activeService.id}>

                {/* Mobile Close Button */}
                <button className="mobile-close-btn" onClick={closeMobileModal} aria-label="Zamknij popup">
                  &times;
                </button>

                <div className="card-header-tech">
                  <span className="tech-id">DOC-{activeService.id.toUpperCase()}-01</span>
                  <h3>{activeService.title}</h3>
                </div>

                <p className="tech-desc">{activeService.description}</p>

                <div className="tech-specs">
                  <h4>SPECYFIKACJA AUDYTU</h4>
                  <ul>
                    {activeService.features.map((feature, idx) => (
                      <li key={idx}>
                        <span className="bracket">✓</span> {feature}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="tech-footer">
                  <div className="price-tag-tech">ESTYMACJA KOSZTÓW:<br /><span>{activeService.price}</span></div>

                  <div className="action-buttons">
                    {['b2b', 'walls', 'pipes', 'foundation'].includes(activeService.id) ? (
                      <OrderButton
                        text={activeService.id === 'foundation' ? "Umów odbiór / konsultację" : "Umów przegląd"}
                        onClick={scrollToInspectionForm}
                        showIcon={false}
                      />
                    ) : (
                      <CallButton />
                    )}
                  </div>

                  {activeService.link && (
                    <Link
                      to={activeService.link}
                      className="tech-service-link"
                      title={activeService.linkText}
                      style={{
                        color: "#f97316",
                        fontSize: "0.95rem",
                        textDecoration: "none",
                        fontWeight: "500",
                        marginTop: "8px",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                      }}
                    >
                      {activeService.linkText} &rarr;
                    </Link>
                  )}
                </div>
              </div>
            )}
          </div>

        </div>
      </div>
    </section>
  );
};

export default Scope;