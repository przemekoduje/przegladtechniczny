import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, ArrowRight, Phone, Crosshair, Scale, Clock, BookOpen, CheckCircle2 } from 'lucide-react';
import { trackCtaClick, trackEvent, openCookieSettings } from '../utils/analytics';

export default function HomeView() {
  return (
    <div className="view-container">
      {/* 1. HERO - CZYSTY, PRZEJRZYSTY, BEZ PRZEŁADOWANIA */}
      <section className="home-hero">
        <div className="badge-trust">
          <ShieldCheck size={14} color="#ff5f1f" />
          <span>Inżynier Budowlany • PIIB Śląsk</span>
        </div>

        <h1 className="home-hero-title">
          Przeglądy <br />
          <span className="hero-gradient-text">budowlane</span> <br />
          &amp; techniczne
        </h1>

        <p className="home-hero-subtitle">
          Roczne i 5-letnie kontrole, odbiory nieruchomości (deweloper i rynek wtórny) oraz inspekcje dronem w termowizji i pomiary terenowe.
          <br />
          <strong>Inżynier SLK/2122/OWOK/08 • Protokół PDF na e-mail nawet w 3h (ad hoc).</strong>
        </p>

        {/* Tylko 2 główne, czytelne przyciski */}
        <div className="home-hero-actions">
          <Link
            to="/zamow"
            className="hero-btn-primary"
            onClick={() => trackCtaClick('ZAMÓW PRZEGLĄD (od 250 zł)', 'mobile_hero', '/zamow')}
          >
            <span>ZAMÓW PRZEGLĄD (od 250 zł)</span>
            <ArrowRight size={17} />
          </Link>
          <span className="hero-price-clarity">
            od 250 zł (gaz) • budowlany 400 zł • pakiet 5-letni 900 zł • odbiór od 600 zł • dron i termowizja
          </span>

          <a href="tel:690029414" className="hero-btn-phone">
            <Phone size={16} />
            <span>Zadzwoń: 690 029 414</span>
          </a>
        </div>

        {/* 3 szybkie statystyki */}
        <div className="stats-strip">
          <div className="stat-item">
            <span className="stat-val">3h</span>
            <span className="stat-lbl">Protokół na mail</span>
          </div>
          <div className="stat-item">
            <span className="stat-val">48h</span>
            <span className="stat-lbl">Termin wizyty</span>
          </div>
          <div className="stat-item">
            <span className="stat-val">100%</span>
            <span className="stat-lbl">Ważne do OWU</span>
          </div>
        </div>
      </section>

      {/* 2. CZYTELNE KARTY PRZEJŚCIA DO PODSTRON (NAWIGACJA MODUŁOWA) */}
      <section className="gateway-section">
        <span className="section-tag">Nawigacja tematyczna</span>
        <h2 className="section-title">Co chcesz sprawdzić?</h2>

        <div className="gateway-grid">
          {/* Karta 1: Audyt */}
          <Link to="/audyt" className="gateway-card">
            <div className="gateway-card-icon">
              <Crosshair size={22} color="#ff5f1f" />
            </div>
            <div className="gateway-card-body">
              <h3>Interaktywny Audyt Budowlany</h3>
              <p>Dotknij schematu domu i sprawdź, co inżynier bada w dachu, gazie, wentylacji i instalacjach.</p>
              <span className="gateway-link-text">
                Otwórz schemat <ArrowRight size={14} />
              </span>
            </div>
          </Link>

          {/* Karta 2: Prawo i Ubezpieczenia */}
          <Link to="/warto-wiedziec" className="gateway-card">
            <div className="gateway-card-icon">
              <Scale size={22} color="#ff5f1f" />
            </div>
            <div className="gateway-card-body">
              <h3>Warto Wiedzieć: Prawo i Kary</h3>
              <p>Dlaczego brak przeglądu to ryzyko utraty odszkodowania po pożarze i kary PINB do 5 000 zł.</p>
              <span className="gateway-link-text">
                Poznaj przepisy <ArrowRight size={14} />
              </span>
            </div>
          </Link>

          {/* Karta 3: Terminy kontroli */}
          <Link to="/warto-wiedziec#terminy" className="gateway-card">
            <div className="gateway-card-icon">
              <Clock size={22} color="#ff5f1f" />
            </div>
            <div className="gateway-card-body">
              <h3>Zapamiętaj te terminy!</h3>
              <p>Kalendarz kontroli: co sprawdzamy co 1 rok (gaz, komin), a co co 5 lat (mury, elektryka).</p>
              <span className="gateway-link-text">
                Sprawdź kalendarz <ArrowRight size={14} />
              </span>
            </div>
          </Link>

          {/* Karta 4: Poradniki i FAQ */}
          <Link to="/faq" className="gateway-card">
            <div className="gateway-card-icon">
              <BookOpen size={22} color="#ff5f1f" />
            </div>
            <div className="gateway-card-body">
              <h3>Częste pytania (FAQ) i Baza wiedzy</h3>
              <p>Ile trwa kontrola, jakie dokumenty przygotować i jak przebiega wizyta inżyniera.</p>
              <span className="gateway-link-text">
                Zobacz odpowiedzi <ArrowRight size={14} />
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* 3. STOPKA */}
      <footer className="view-footer">
        <p>© {new Date().getFullYear()} www.przeglady-domu.com • Dedykowana Aplikacja Mobilna</p>
        <p>Inżynier Przemysław Rakotny • Uprawnienia Budowlane bez ograniczeń</p>
        <div style={{ margin: '10px 0 4px' }}>
          <a href="/moje-zgloszenia" className="footer-desktop-link">
            Sprawdź lub zsynchronizuj swoje zgłoszenia 🔗
          </a>
        </div>
        <a 
          href="/?forceDesktop=true" 
          className="footer-desktop-link"
          onClick={(e) => {
            e.preventDefault();
            trackEvent('switch_to_desktop', { placement: 'mobile_footer' });
            sessionStorage.setItem('forceDesktop', 'true');
            window.location.href = '/';
          }}
        >
          Przełącz na wersję desktop 💻
        </a>
        <div>
          <button
            type="button"
            className="footer-cookie-btn"
            onClick={openCookieSettings}
          >
            Ustawienia cookies
          </button>
        </div>
      </footer>
    </div>
  );
}
