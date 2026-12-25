import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import WhyImportantMobile from '../components/WhyImportantMobile';
import InspectionsTimelineMobile from '../components/InspectionsTimelineMobile';

export default function WhyView() {
  return (
    <div className="view-container">
      <div className="subpage-header">
        <span className="section-tag">Wymogi Prawne i Polisa</span>
        <h1 className="section-title">Warto wiedzieć</h1>
        <p className="section-subtitle">
          Dlaczego regularny przegląd to konieczność formalna i finansowa każdego właściciela nieruchomości.
        </p>
      </div>

      <WhyImportantMobile showHeader={false} />

      <InspectionsTimelineMobile showHeader={false} />

      <div style={{ padding: '0 16px 24px' }}>
        <Link to="/zamow" className="hero-btn-primary" style={{ textDecoration: 'none' }}>
          <span>ZAMÓW OBOWIĄZKOWY PRZEGLĄD</span>
          <ArrowRight size={17} />
        </Link>
      </div>
    </div>
  );
}
