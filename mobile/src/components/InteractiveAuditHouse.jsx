import React, { useState } from 'react';
import { Home, Flame, Wind, Zap, FileText, CheckCircle, ArrowRight, Sparkles, Crosshair } from 'lucide-react';
import blueprintImg from '../assets/blueprint-schematic.png';

const AUDIT_AREAS = [
  {
    id: 'walls',
    name: 'Dach, Ściany i Konstrukcja',
    short: 'Dach i Mury',
    icon: Home,
    price: '400 zł (pakiet 5-letni: 900 zł)',
    badge: 'Obowiązek co 5 lat',
    hotspot: { x: '35%', y: '48%' },
    desc: 'Sprawdzenie stabilności konstrukcyjnej budynku, spękań murów, szczelności poszycia dachowego, rynien oraz stanu elewacji i izolacji termicznej. Kompletny pakiet 5-letni (budowlany + elektryczny + gaz): 900 zł.',
    features: [
      'Szczelność dachu i obróbek blacharskich',
      'Kontrola pęknięć ścian nośnych i fundamentów',
      'Stan zawilgocenia i termoizolacji'
    ]
  },
  {
    id: 'pipes',
    name: 'Instalacja Gazowa i Kocioł',
    short: 'Gaz i Kocioł',
    icon: Flame,
    price: '250 zł',
    badge: 'Obowiązek co 1 rok',
    hotspot: { x: '45%', y: '68%' },
    desc: 'Próba szczelności manometrem elektronicznym, badanie detektorem mikro-wycieków przy zaworach oraz sprawdzenie kotła i kuchenki gazowej.',
    features: [
      'Atestowane badanie szczelności manometrem',
      'Wykrywanie nieszczelności detektorem gazu',
      'Kontrola zaworów odcinających i filtrów'
    ]
  },
  {
    id: 'chimney',
    name: 'Przewody Kominowe i Wentylacja',
    short: 'Wentylacja',
    icon: Wind,
    price: '350 zł',
    badge: 'Obowiązek co 1 rok',
    hotspot: { x: '68%', y: '25%' },
    desc: 'Pomiar ciągu kominowego certyfikowanym anemometrem, kontrola drożności kratek wentylacyjnych oraz inspekcja przewodów dymowych.',
    features: [
      'Precyzyjny pomiar przepływu powietrza (m/s)',
      'Ochrona przed zatruciem czadem (tlenkiem węgla)',
      'Weryfikacja nawiewników okiennych'
    ]
  },
  {
    id: 'electric',
    name: 'Pomiary Elektryczne i Piorunochron',
    short: 'Pomiary Elektryczne',
    icon: Zap,
    price: '400 zł',
    badge: 'Obowiązek co 5 lat',
    hotspot: { x: '25%', y: '72%' },
    desc: 'Pomiary impedancji pętli zwarcia, skuteczności ochrony przeciwporażeniowej, czasów zadziałania różnicówek RCD oraz rezystancji izolacji kabli.',
    features: [
      'Badanie wyłączników różnicowoprądowych RCD',
      'Pomiary uziemienia i instalacji odgromowej',
      'Wymagane przez ubezpieczyciela przy pożarze'
    ]
  },
  {
    id: 'odbior',
    name: 'Odbiór Techniczny (Deweloper i Rynek Wtórny)',
    short: 'Odbiór techniczny',
    icon: CheckCircle,
    price: 'od 600 zł',
    badge: 'Rynek pierwotny i wtórny',
    hotspot: { x: '18%', y: '52%' },
    desc: 'Odbiór mieszkania lub domu od dewelopera (normy PN, protokół usterek) oraz szczegółowy przegląd nieruchomości przed zakupem na rynku wtórnym — wykrywanie wad ukrytych, wilgoci i szkód górniczych.',
    features: [
      'Odbiór od dewelopera wg Polskich Norm (tynki, posadzki, okna, instalacje)',
      'Przegląd domu/mieszkania na rynku wtórnym przed zakupem',
      'Pomiary laserowe, wilgotnościomierz i termowizja'
    ]
  },
  {
    id: 'dron',
    name: 'Inspekcje Dronem, Termowizja i Pomiary',
    short: 'Dron i Termowizja',
    icon: Crosshair,
    price: 'wycena ind.',
    badge: 'Dron 4K · Termowizja · PV',
    hotspot: { x: '52%', y: '18%' },
    desc: 'Przeglądy dachów, kominów, elewacji i hal z drona bez rusztowań, termowizja budynków i paneli fotowoltaicznych (PV) oraz fotogrametryczne pomiary terenowe (ortofotomapy, modele 3D, hałdy).',
    features: [
      'Inspekcje dachów, kominów i elewacji dronem 4K',
      'Termowizja z drona: straty ciepła, dachy płaskie, hot-spoty PV',
      'Pomiary terenowe: ortofotomapy, modele 3D i obmiary działek'
    ]
  },
  {
    id: 'energy',
    name: 'Świadectwo Energetyczne (ŚCHE)',
    short: 'Świadectwo ŚCHE',
    icon: FileText,
    price: 'wycena ind.',
    badge: 'Wpis do rejestru MRiT',
    hotspot: { x: '75%', y: '58%' },
    desc: 'Oficjalny certyfikat energetyczny z indywidualnym numerem wpisu w centralnym rejestrze Ministerstwa Rozwoju i Technologii.',
    features: [
      'Niezbędny przy sprzedaży lub wynajmie domu',
      'Wymagany do wniosków o dotacje (Czyste Powietrze)',
      'Ważny przez 10 lat od wystawienia'
    ]
  }
];

import { useNavigate } from 'react-router-dom';
import { trackAuditInteraction, trackCtaClick } from '../utils/analytics';

export default function InteractiveAuditHouse({ onSelectService, showHeader = false }) {
  const [activeId, setActiveId] = useState('walls');
  const activeArea = AUDIT_AREAS.find(a => a.id === activeId) || AUDIT_AREAS[0];
  const navigate = useNavigate();

  const handleSelectArea = (area) => {
    setActiveId(area.id);
    trackAuditInteraction(area.id, area.name);
  };

  const handleOrderClick = () => {
    trackCtaClick(`Zamów ten zakres (${activeArea.price})`, `mobile_audit_${activeArea.id}`, '/zamow');
    if (onSelectService) onSelectService(activeArea.id);
    navigate('/zamow');
  };

  return (
    <section className="section-mobile audit-section-wrap" id="interaktywny-audyt">
      {showHeader && (
        <div className="audit-section-header">
          <div className="section-tag">
            <Crosshair size={13} />
            <span>Interaktywny Audyt</span>
          </div>
          <h3 className="section-title">Interaktywny Audyt Budowlany</h3>
          <p className="section-subtitle">
            Dotknij element budynku na schemacie, aby poznać punkty kontrolne inżyniera i zakres wymagany prawnie.
          </p>
        </div>
      )}

      <div className="blueprint-card">
        <div className="blueprint-header-tip">
          <Sparkles size={15} />
          <span>Dotknij punktu na schemacie lub wybierz strefę</span>
        </div>

        {/* Blueprint image with interactive pins */}
        <div className="blueprint-media-wrapper">
          <img src={blueprintImg} alt="Schemat techniczny budynku" className="blueprint-img" />

          {AUDIT_AREAS.map((area, idx) => {
            const isSelected = area.id === activeId;
            return (
              <div 
                key={area.id}
                className={`blueprint-hotspot-pin ${isSelected ? 'active' : ''}`}
                style={{ left: area.hotspot.x, top: area.hotspot.y }}
                onClick={() => handleSelectArea(area)}
              >
                <span>{idx + 1}</span>
              </div>
            );
          })}
        </div>

        {/* Horizontal thumb pills selector */}
        <div className="blueprint-pills-slider">
          {AUDIT_AREAS.map((area) => {
            const isSel = area.id === activeId;
            const Icon = area.icon;
            return (
              <button 
                key={area.id}
                type="button"
                className={`blueprint-pill ${isSel ? 'active' : ''}`}
                onClick={() => handleSelectArea(area)}
              >
                <Icon size={14} />
                <span>{area.short}</span>
              </button>
            );
          })}
        </div>

        {/* Selected area detail drawer */}
        <div className="blueprint-details-box">
          <h4>
            <span>{activeArea.name}</span>
            <span className="blueprint-price-tag">{activeArea.price}</span>
          </h4>
          <span style={{ 
            display: 'inline-block', 
            fontSize: '11px', 
            color: '#ff5f1f', 
            fontFamily: 'var(--font-secondary)',
            fontWeight: 700, 
            background: '#fff7ed', 
            border: '1px solid #fed7aa',
            padding: '3px 8px', 
            borderRadius: '4px',
            marginBottom: '8px'
          }}>
            {activeArea.badge}
          </span>
          <p className="blueprint-desc">{activeArea.desc}</p>

          <ul className="blueprint-features-list">
            {activeArea.features.map((feat, i) => (
              <li key={i}>
                <CheckCircle size={14} color="#ff5f1f" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>

          <button 
            type="button" 
            className="blueprint-add-btn"
            onClick={handleOrderClick}
          >
            <span>Zamów ten zakres ({activeArea.price})</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </section>
  );
}
