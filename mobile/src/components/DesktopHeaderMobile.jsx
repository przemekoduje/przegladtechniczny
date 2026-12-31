import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Phone, User, ShieldCheck } from 'lucide-react';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { auth, db } from '../services/firebase';
import logoUmbrella from '../assets/logo_check.png';
import { trackEvent, setDeviceExcludedFromAnalytics } from '../utils/analytics';

export default function DesktopHeaderMobile() {
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const ADMIN_CACHE_KEY = 'pd_verified_admin_uid_v1';
    let active = true;

    const unsub = onAuthStateChanged(auth, async (u) => {
      if (!active) return;
      setCurrentUser(u);
      setAvatarError(false);
      if (u && u.email) {
        let cachedAdmin = false;
        try {
          cachedAdmin = sessionStorage.getItem(ADMIN_CACHE_KEY) === u.uid;
        } catch {}
        if (cachedAdmin) {
          setIsAdmin(true);
          setDeviceExcludedFromAnalytics(true);
        }

        const q = query(
          collection(db, 'admins'),
          where('email', '==', u.email),
          where('isActive', '==', true)
        );
        try {
          const snap = await getDocs(q);
          if (!active) return;
          const flag = !snap.empty;
          setIsAdmin(flag);
          if (flag) setDeviceExcludedFromAnalytics(true);
          try {
            if (flag) sessionStorage.setItem(ADMIN_CACHE_KEY, u.uid);
            else sessionStorage.removeItem(ADMIN_CACHE_KEY);
          } catch {}
        } catch {
          try {
            await new Promise((r) => setTimeout(r, 900));
            const retrySnap = await getDocs(q);
            if (!active) return;
            const flag = !retrySnap.empty;
            setIsAdmin(flag);
            if (flag) setDeviceExcludedFromAnalytics(true);
            try {
              if (flag) sessionStorage.setItem(ADMIN_CACHE_KEY, u.uid);
              else sessionStorage.removeItem(ADMIN_CACHE_KEY);
            } catch {}
          } catch {
            if (!cachedAdmin && active) setIsAdmin(false);
          }
        }
      } else {
        setIsAdmin(false);
        try {
          sessionStorage.removeItem(ADMIN_CACHE_KEY);
        } catch {}
      }
    });
    return () => {
      active = false;
      unsub();
    };
  }, []);

  const avatarUrl =
    currentUser?.photoURL ||
    currentUser?.providerData?.find((p) => p?.photoURL)?.photoURL ||
    '';

  const getUserInitials = () => {
    const source = currentUser?.displayName || currentUser?.email || '';
    const parts = source.trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return source.slice(0, 2).toUpperCase() || 'U';
  };

  const panelHref = !currentUser ? '/login' : isAdmin ? '/admin' : '/dashboard';
  const panelLabel = !currentUser
    ? 'Panel Klienta / Zaloguj'
    : isAdmin
    ? 'Panel Admina'
    : 'Panel Klienta';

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

            <a
              href={panelHref}
              className={`header-login-btn ${currentUser ? (isAdmin ? 'is-admin' : 'is-logged-in') : ''}`}
              title={panelLabel}
              aria-label={panelLabel}
            >
              {currentUser && avatarUrl && !avatarError ? (
                <img
                  src={avatarUrl}
                  alt={currentUser.displayName || panelLabel}
                  className="header-user-avatar"
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarError(true)}
                />
              ) : currentUser ? (
                <span className="header-user-initials">{getUserInitials()}</span>
              ) : (
                <User size={18} />
              )}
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
            href={panelHref}
            className="drawer-link drawer-link-login"
            onClick={closePanel}
          >
            {currentUser && avatarUrl && !avatarError ? (
              <img
                src={avatarUrl}
                alt={currentUser.displayName || panelLabel}
                className="drawer-user-avatar"
                referrerPolicy="no-referrer"
                onError={() => setAvatarError(true)}
              />
            ) : isAdmin ? (
              <ShieldCheck size={18} style={{ marginRight: '8px', verticalAlign: 'middle', color: '#ff5f1f' }} />
            ) : (
              <User size={18} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
            )}
            <span>
              {panelLabel}
              {currentUser?.displayName && (
                <small className="drawer-user-sub">{currentUser.displayName}</small>
              )}
            </span>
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
