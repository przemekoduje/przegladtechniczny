import React from 'react';
import { ShieldCheck, Phone } from 'lucide-react';

export default function MobileHeader({ onOpenOrder }) {
  return (
    <header className="mobile-header">
      <div className="brand-badge">
        <div className="brand-icon-box">
          <ShieldCheck size={22} />
        </div>
        <div className="brand-title-group">
          <h1>Przeglądy Domu</h1>
          <span className="brand-sub">
            <span className="pulse-dot"></span>
            Inżynierowie Śląsk
          </span>
        </div>
      </div>

      <div className="header-actions">
        <a href="tel:+48600000000" className="header-call-btn" title="Zadzwoń do inżyniera">
          <Phone size={14} />
          <span>Infolinia</span>
        </a>
      </div>
    </header>
  );
}
