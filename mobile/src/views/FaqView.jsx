import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Phone } from 'lucide-react';
import FaqMobile from '../components/FaqMobile';

export default function FaqView() {
  return (
    <div className="view-container">
      <div className="subpage-header">
        <span className="section-tag">Pytania i Odpowiedzi</span>
        <h1 className="section-title">Najczęstsze Pytania (FAQ)</h1>
        <p className="section-subtitle">
          Poznaj odpowiedzi dotyczące terminów, ważności protokołów oraz przygotowania do badania.
        </p>
      </div>

      <FaqMobile />

      <div style={{ padding: '0 16px 24px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <Link to="/zamow" className="hero-btn-primary" style={{ textDecoration: 'none' }}>
          <span>ZAMÓW PRZEGLĄD BUDYNKU</span>
          <ArrowRight size={17} />
        </Link>

        <a href="tel:690029414" className="hero-btn-phone" style={{ textDecoration: 'none' }}>
          <Phone size={16} />
          <span>Masz inne pytanie? Zadzwoń: 690 029 414</span>
        </a>
      </div>
    </div>
  );
}
