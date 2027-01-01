import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import BlogFeedMobile from '../components/BlogFeedMobile';

export default function BlogView() {
  const navigate = useNavigate();

  return (
    <div className="view-container">
      <div className="subpage-header">
        <span className="section-tag">Baza Wiedzy Inżynierskiej</span>
        <h1 className="section-title">Poradniki dla Właścicieli</h1>
        <p className="section-subtitle">
          Artykuły i analizy techniczne przygotowane przez uprawnionych inżynierów budownictwa.
        </p>
      </div>

      <BlogFeedMobile onOpenOrder={() => navigate('/zamow')} />

      <div style={{ padding: '0 16px 24px' }}>
        <Link to="/zamow" className="hero-btn-primary" style={{ textDecoration: 'none' }}>
          <span>ZAMÓW KONTROLĘ W SWOIM DOMU</span>
          <ArrowRight size={17} />
        </Link>
      </div>
    </div>
  );
}
