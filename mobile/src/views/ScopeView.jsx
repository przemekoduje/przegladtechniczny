import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import InteractiveAuditHouse from '../components/InteractiveAuditHouse';

export default function ScopeView() {
  return (
    <div className="view-container">
      <div className="subpage-header">
        <span className="section-tag">Zakres Usług Inżynieryjnych</span>
        <h1 className="section-title">Co dokładnie sprawdzamy?</h1>
        <p className="section-subtitle">
          Interaktywny Audyt Budowlany – dotknij elementu budynku na schemacie, aby poznać punkty kontrolne.
        </p>
      </div>

      <InteractiveAuditHouse showHeader={false} />

      <div style={{ padding: '0 16px 24px' }}>
        <Link to="/zamow" className="hero-btn-primary" style={{ textDecoration: 'none' }}>
          <span>PRZEJDŹ DO ZAMÓWIENIA PRZEGLĄDU</span>
          <ArrowRight size={17} />
        </Link>
      </div>
    </div>
  );
}
