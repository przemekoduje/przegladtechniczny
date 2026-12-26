import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Phone, User } from 'lucide-react';
import logoUmbrella from '../assets/logo_check.png';
import { trackEvent } from '../utils/analytics';

export default function DesktopHeaderMobile() {
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const location = useLocation();

  const closePanel = () => setIsPanelOpen(false);

  return (
    <>
      {/* 1. TOP NAVBAR WZOROWANY NA DESKTOP */}
      <header className="desktop-mobile-header">
        <div className="header-inner">
          {/* Logo w stylu desktop */}
          <Link to="/" className="header-logo" onClick={closePanel}>
            <img
              src={logoUmbrella}
              alt="Przeglądy Domu"
              className="header-logo-img"
            />
            <span className="logo-main-title">Przeglądy Domu</span>
          </Link>

          {/* Akcje prawe: Telefon + Logowanie + Hamburger */}
          <div className="header-right-actions">
            <a href="tel:690029414" className="header-phone-pill" title="Zadzwoń do inżyniera">
              <Phone size={14} className="phone-icon" />
              <span className="phone-number">690 029 414</span>
            </a>

            <a href="/login" className="header-login-btn" title="Panel Klienta / Zaloguj">
              <User size={18} />
            </a>

            <button 
              type="button" 
              className="header-menu-toggle"
              onClick={() => setIsPanelOpen(!isPanelOpen)}
              aria-label="Otwórz menu nawigacji"
            >
              {isPanelOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </header>

      {/* 2. WYSUWANY PANEL BOCZNY (Identyczny jak w Panel.jsx na desktopie) */}
      <div className={`desktop-panel-drawer ${isPanelOpen ? 'open' : ''}`}>
        <div className="panel-drawer-header">
          <div className="drawer-logo">
            <img
              src={logoUmbrella}
              alt="Przeglądy Domu"
              className="drawer-logo-img"
            />
            <span>Nawigacja</span>
          </div>
          <button type="button" className="drawer-close-btn" onClick={closePanel}>
            <X size={24} />
          </button>
        </div>

        <nav className="panel-drawer-nav">
          <Link 
            to="/" 
            className={`drawer-link ${location.pathname === '/' ? 'active' : ''}`}
            onClick={closePanel}
          >
            Strona Główna
          </Link>

          <Link 
            to="/zamow" 
            className={`drawer-link highlight ${location.pathname === '/zamow' ? 'active' : ''}`}
            onClick={closePanel}
          >
            ⚡ Zamów Przegląd
          </Link>

          <Link 
            to="/audyt" 
            className={`drawer-link ${location.pathname === '/audyt' ? 'active' : ''}`}
            onClick={closePanel}
          >
            Co robimy (Audyt)
          </Link>

          <Link 
            to="/warto-wiedziec" 
            className={`drawer-link ${location.pathname === '/warto-wiedziec' ? 'active' : ''}`}
            onClick={closePanel}
          >
            Warto Wiedzieć (Prawo)
          </Link>

          <Link 
            to="/poradniki" 
            className={`drawer-link ${location.pathname === '/poradniki' ? 'active' : ''}`}
            onClick={closePanel}
          >
            Poradniki (Blog)
          </Link>

          <Link 
            to="/faq" 
            className={`drawer-link ${location.pathname === '/faq' ? 'active' : ''}`}
            onClick={closePanel}
          >
            FAQ
          </Link>

          <a 
            href="/login" 
            className="drawer-link drawer-link-login"
            onClick={closePanel}
          >
            <User size={18} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
            Panel Klienta / Zaloguj
          </a>
        </nav>

        <div className="panel-drawer-footer">
          <a href="tel:690029414" className="drawer-call-btn">
            <Phone size={18} />
            <span>Zadzwoń: 690 029 414</span>
          </a>

          <a 
            href="/?forceDesktop=true" 
            className="drawer-desktop-switch"
            onClick={(e) => {
              e.preventDefault();
              trackEvent('switch_to_desktop', { placement: 'mobile_drawer' });
              sessionStorage.setItem('forceDesktop', 'true');
              window.location.href = '/';
            }}
          >
            Przełącz na pełną wersję desktop 💻
          </a>
        </div>
      </div>
      {isPanelOpen && <div className="drawer-backdrop" onClick={closePanel}></div>}
    </>
  );
}
