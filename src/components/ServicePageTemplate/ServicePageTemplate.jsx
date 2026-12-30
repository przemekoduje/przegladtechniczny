import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import {
  Phone,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  AlertTriangle,
  ChevronDown,
  MapPin,
  Clock,
  FileCheck2,
  Award,
} from "lucide-react";
import ServiceBlogSection from "../ServiceBlogSection/ServiceBlogSection";
import Footer from "../../sections/footer/Footer";
import { trackCtaClick } from "../../utils/analytics";
import "./ServicePageTemplate.scss";

const ALL_SERVICES = [
  { path: "/przeglad-budowlany", label: "Przegląd budowlany", price: "400 zł / Pakiet 900 zł" },
  { path: "/przeglad-elektryczny", label: "Przegląd elektryczny (SEP)", price: "400 zł" },
  { path: "/przeglad-gazowy", label: "Przegląd gazowy", price: "250 zł" },
  { path: "/przeglad-wentylacyjny", label: "Przegląd wentylacji", price: "350 zł" },
  { path: "/odbior-techniczny", label: "Odbiór (deweloper i rynek wtórny)", price: "od 600 zł" },
  { path: "/inspekcje-dronem-termowizja", label: "Inspekcje dronem i termowizja", price: "Wycena ind." },
];

const TOP_CITIES = [
  { name: "Gliwice", slug: "gliwice" },
  { name: "Katowice", slug: "katowice" },
  { name: "Zabrze", slug: "zabrze" },
  { name: "Tychy", slug: "tychy" },
  { name: "Rybnik", slug: "rybnik" },
  { name: "Bytom", slug: "bytom" },
  { name: "Chorzów", slug: "chorzow" },
  { name: "Ruda Śląska", slug: "ruda-slaska" },
  { name: "Sosnowiec", slug: "sosnowiec" },
];

const ServicePageTemplate = ({
  path,
  seoTitle,
  seoDescription,
  serviceSchemaName,
  servicePriceNumber,
  badge,
  title,
  lead,
  ctaText = "Umów termin online",
  specs = {},
  highlights = [],
  scopeTitle = "Co dokładnie sprawdzamy podczas kontroli?",
  scopeItems = [],
  processTitle = "Jak przebiega realizacja krok po kroku",
  processSteps = [],
  warningTitle,
  warningText,
  warningBullets = [],
  faqs = [],
  blogTopic = "budowlany",
}) => {
  const navigate = useNavigate();
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [path]);

  const canonicalUrl = `https://przeglady-domu.com${path}`;
  const otherServices = ALL_SERVICES.filter((s) => s.path !== path);

  const handleOrderClick = () => {
    trackCtaClick(ctaText, `service_${path.replace("/", "")}`, "/form");
    navigate("/form");
  };

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        name: serviceSchemaName || title,
        description: seoDescription,
        provider: { "@id": "https://przeglady-domu.com/#business" },
        areaServed: { "@type": "AdministrativeArea", name: "Śląsk" },
        url: canonicalUrl,
        ...(servicePriceNumber
          ? {
              offers: {
                "@type": "Offer",
                priceCurrency: "PLN",
                price: String(servicePriceNumber),
              },
            }
          : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Strona główna", item: "https://przeglady-domu.com/" },
          { "@type": "ListItem", position: 2, name: title, item: canonicalUrl },
        ],
      },
      ...(faqs.length > 0
        ? [
            {
              "@type": "FAQPage",
              mainEntity: faqs.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            },
          ]
        : []),
    ],
  };

  return (
    <div className="service-page">
      <Helmet>
        <title>{seoTitle}</title>
        <meta name="description" content={seoDescription} />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:title" content={seoTitle} />
        <meta property="og:description" content={seoDescription} />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>

      {/* HERO BAND */}
      <header className="sp-hero">
        <div className="sp-container">
          <nav className="sp-breadcrumbs" aria-label="Ścieżka nawigacji">
            <Link to="/">Strona główna</Link>
            <span>/</span>
            <Link to="/#scope">Oferta</Link>
            <span>/</span>
            <span className="current">{title}</span>
          </nav>

          <div className="sp-hero-grid">
            <div className="sp-hero-main">
              <div className="sp-badge">
                <span className="sp-badge-dot" />
                {badge}
              </div>

              <h1>{title}</h1>
              <p className="sp-lead">{lead}</p>

              {highlights.length > 0 && (
                <ul className="sp-highlights">
                  {highlights.map((item, i) => (
                    <li key={i}>
                      <CheckCircle2 size={18} className="sp-icon-orange" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="sp-cta-row">
                <button type="button" className="sp-btn-primary" onClick={handleOrderClick}>
                  <span>{ctaText}</span>
                  <ArrowRight size={18} />
                </button>
                <a href="tel:+48690029414" className="sp-btn-secondary">
                  <Phone size={18} />
                  <span>690 029 414</span>
                </a>
              </div>
            </div>

            {/* ENGINEERING SPEC CARD */}
            <aside className="sp-spec-card" aria-label="Parametry usługi">
              <div className="sp-spec-header">
                <span className="sp-spec-tag">KARTA USŁUGI</span>
                <span className="sp-spec-price">{specs.price || "Wycena indywidualna"}</span>
                {specs.priceNote && <span className="sp-spec-note">{specs.priceNote}</span>}
              </div>

              <div className="sp-spec-list">
                {specs.frequency && (
                  <div className="sp-spec-row">
                    <Clock size={16} />
                    <div>
                      <span className="label">Częstotliwość / czas</span>
                      <strong>{specs.frequency}</strong>
                    </div>
                  </div>
                )}
                {specs.credentials && (
                  <div className="sp-spec-row">
                    <Award size={16} />
                    <div>
                      <span className="label">Uprawnienia</span>
                      <strong>{specs.credentials}</strong>
                    </div>
                  </div>
                )}
                {specs.document && (
                  <div className="sp-spec-row">
                    <FileCheck2 size={16} />
                    <div>
                      <span className="label">Dokumentacja</span>
                      <strong>{specs.document}</strong>
                    </div>
                  </div>
                )}
                <div className="sp-spec-row">
                  <MapPin size={16} />
                  <div>
                    <span className="label">Obszar działania</span>
                    <strong>{specs.area || "Cały Śląsk (Gliwice, Katowice, aglomeracja)"}</strong>
                  </div>
                </div>
              </div>

              <div className="sp-spec-footer">
                <ShieldCheck size={16} />
                <span>Protokół honorowany przez ubezpieczycieli (OWU) i PINB</span>
              </div>
            </aside>
          </div>
        </div>
      </header>

      {/* SCOPE / TECHNICAL CHECKLIST */}
      {scopeItems.length > 0 && (
        <section className="sp-section sp-scope">
          <div className="sp-container">
            <div className="sp-section-head">
              <span className="sp-kicker">ZAKRES TECHNICZNY</span>
              <h2>{scopeTitle}</h2>
            </div>

            <div className="sp-cards-grid">
              {scopeItems.map((item, idx) => (
                <article key={idx} className="sp-card">
                  <div className="sp-card-num">{String(idx + 1).padStart(2, "0")}</div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                  {item.points && item.points.length > 0 && (
                    <ul className="sp-card-points">
                      {item.points.map((pt, pIdx) => (
                        <li key={pIdx}>{pt}</li>
                      ))}
                    </ul>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* PROCESS STEPS */}
      {processSteps.length > 0 && (
        <section className="sp-section sp-process">
          <div className="sp-container">
            <div className="sp-section-head">
              <span className="sp-kicker">PRZEBIEG WIZYTY</span>
              <h2>{processTitle}</h2>
            </div>

            <div className="sp-steps-grid">
              {processSteps.map((step, idx) => (
                <div key={idx} className="sp-step">
                  <div className="sp-step-index">KROK {idx + 1}</div>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* WARNING / WHY IT MATTERS */}
      {warningTitle && (
        <section className="sp-warning-band">
          <div className="sp-container">
            <div className="sp-warning-box">
              <div className="sp-warning-head">
                <AlertTriangle size={26} className="sp-icon-orange" />
                <h2>{warningTitle}</h2>
              </div>
              <p>{warningText}</p>
              {warningBullets.length > 0 && (
                <ul className="sp-warning-bullets">
                  {warningBullets.map((b, i) => (
                    <li key={i}>
                      <CheckCircle2 size={16} className="sp-icon-orange" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}
              <div className="sp-warning-actions">
                <button type="button" className="sp-btn-primary" onClick={handleOrderClick}>
                  <span>{ctaText}</span>
                  <ArrowRight size={18} />
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* INTERACTIVE FAQ */}
      {faqs.length > 0 && (
        <section className="sp-section sp-faq">
          <div className="sp-container">
            <div className="sp-section-head">
              <span className="sp-kicker">PYTANIA I ODPOWIEDZI</span>
              <h2>Najczęstsze pytania klientów</h2>
            </div>

            <div className="sp-faq-list">
              {faqs.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={idx} className={`sp-faq-item ${isOpen ? "open" : ""}`}>
                    <button
                      type="button"
                      className="sp-faq-trigger"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    >
                      <span>{item.q}</span>
                      <ChevronDown size={20} className="sp-faq-chevron" />
                    </button>
                    {isOpen && (
                      <div className="sp-faq-answer">
                        <p>{item.a}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* CROSS-LINKING: OTHER SERVICES & SILESIA CITIES */}
      <section className="sp-section sp-related">
        <div className="sp-container">
          <div className="sp-related-grid">
            <div className="sp-related-col">
              <h3>Pozostałe usługi inżynierskie</h3>
              <div className="sp-related-links">
                {otherServices.map((s) => (
                  <Link key={s.path} to={s.path} className="sp-related-card">
                    <span>{s.label}</span>
                    <small>{s.price}</small>
                  </Link>
                ))}
              </div>
            </div>

            <div className="sp-related-col">
              <h3>Obsługiwane miasta na Śląsku</h3>
              <div className="sp-city-pills">
                {TOP_CITIES.map((c) => (
                  <Link key={c.slug} to={`/przeglad-budowlany-${c.slug}`} className="sp-city-pill">
                    {c.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <ServiceBlogSection topic={blogTopic} />
      <Footer />
    </div>
  );
};

export default ServicePageTemplate;
