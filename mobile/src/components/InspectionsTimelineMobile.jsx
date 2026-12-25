import React, { useState } from 'react';
import { Clock, Flame, Wind, Zap, Home, ChevronDown, CheckCircle2, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const TIMELINE_GROUPS = [
  {
    period: 'CO 1 ROK',
    badgeClass: 'period-badge-1year',
    subtitle: 'Coroczne badania instalacji zasilających i kominów',
    items: [
      {
        id: 'gas-1y',
        title: 'Przegląd instalacji gazowej',
        icon: Flame,
        why: 'Wymagane przez Towarzystwa Ubezpieczeń i Nadzór Budowlany. Zapobiega eksplozji i ulatnianiu gazu.',
        who: 'Osoba ze świadectwem kwalifikacyjnym Dozoru i Eksploatacji gazu.',
        legal: 'Art. 62 ust. 1 pkt 1.c Prawa Budowlanego'
      },
      {
        id: 'chimney-1y',
        title: 'Wentylacja i przewody kominowe',
        icon: Wind,
        why: 'Ochrona przed zaczadzeniem (cichy zabójca - tlenek węgla) oraz pożarem sadzy w kominie.',
        who: 'Mistrz kominiarski lub uprawniony inżynier.',
        legal: 'Art. 62 ust. 1 pkt 1.c Prawa Budowlanego'
      }
    ]
  },
  {
    period: 'CO 5 LAT',
    badgeClass: 'period-badge-5year',
    subtitle: 'Wielki przegląd generalny i pomiary elektryczne',
    items: [
      {
        id: 'elec-5y',
        title: 'Pomiary instalacji elektrycznej i odgromowej',
        icon: Zap,
        why: 'Zwarcie instalacji to główna przyczyna pożarów domów w Polsce. Badanie różnicówek RCD i rezystancji kabli.',
        who: 'Uprawniony elektryk z uprawnieniami pomiarowymi SEP (Grupa 1).',
        legal: 'Art. 62 ust. 1 pkt 2 Prawa Budowlanego'
      },
      {
        id: 'build-5y',
        title: 'Generalny przegląd ogólnobudowlany',
        icon: Home,
        why: 'Badanie dachu, fundamentów, ścian, rynien, zawilgoceń i estetyki obiektu. Klucz do uniknięcia kosztownych awarii.',
        who: 'Inżynier z uprawnieniami budowlanymi wpisany do Izby Inżynierów (PIIB).',
        legal: 'Art. 62 ust. 1 pkt 2 Prawa Budowlanego'
      }
    ]
  }
];

export default function InspectionsTimelineMobile({ onOpenOrder, showHeader = true }) {
  const [expandedId, setExpandedId] = useState('gas-1y');
  const navigate = useNavigate();

  const toggleItem = (id) => {
    setExpandedId(prev => (prev === id ? null : id));
  };

  const handleOrder = () => {
    if (onOpenOrder) onOpenOrder();
    navigate('/zamow');
  };

  return (
    <section className="section-mobile" id="terminy-przegladow" style={{ padding: '0 16px 20px' }}>
      {showHeader && (
        <div style={{ marginBottom: '16px' }}>
          <div className="section-tag">
            <Clock size={13} />
            <span>Harmonogram Prawny</span>
          </div>
          <h3 className="section-title">Zapamiętaj te terminy!</h3>
          <p className="section-subtitle">
            Oficjalny kalendarz kontroli technicznych budynku jednorodzinnego i wielorodzinnego w Polsce.
          </p>
        </div>
      )}

      <div className="timeline-mobile-wrapper">
        {TIMELINE_GROUPS.map((group, idx) => (
          <div key={idx} className="timeline-period-card">
            <div className="timeline-period-header">
              <span className={group.badgeClass}>{group.period}</span>
              <span className="period-frequency">{group.subtitle}</span>
            </div>

            <div>
              {group.items.map(item => {
                const isExpanded = expandedId === item.id;
                const Icon = item.icon;
                return (
                  <div 
                    key={item.id} 
                    className="timeline-item-row"
                    onClick={() => toggleItem(item.id)}
                  >
                    <div className="timeline-row-title-bar">
                      <div className="timeline-title-with-icon">
                        <div className="timeline-icon-box">
                          <Icon size={16} />
                        </div>
                        <span className="timeline-row-name">{item.title}</span>
                      </div>
                      <ChevronDown 
                        size={16} 
                        color="#ff5f1f"
                        style={{ 
                          transform: isExpanded ? 'rotate(180deg)' : 'none',
                          transition: 'transform 0.2s ease'
                        }} 
                      />
                    </div>

                    {isExpanded && (
                      <div className="timeline-expandable-content">
                        <p><strong>Dlaczego:</strong> {item.why}</p>
                        <p><strong>Kto wykonuje:</strong> {item.who}</p>
                        <span className="timeline-legal-ref">
                          <CheckCircle2 size={12} color="#ff5f1f" />
                          <span>Podstawa prawna: {item.legal}</span>
                        </span>

                        <button 
                          type="button" 
                          className="blueprint-add-btn" 
                          style={{ marginTop: '8px', padding: '9px 12px', fontSize: '12px' }}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOrder();
                          }}
                        >
                          <span>Zleć ten przegląd</span>
                          <ArrowRight size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
