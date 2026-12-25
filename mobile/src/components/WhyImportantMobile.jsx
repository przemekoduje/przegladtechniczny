import React from 'react';
import { ShieldAlert, Scale, Check, ArrowRight, Info, AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import insuranceIcon from '../assets/why-insurance.png';
import lawIcon from '../assets/why-law.png';

export default function WhyImportantMobile({ onOpenOrder, showHeader = true }) {
  const navigate = useNavigate();

  const handleOrder = () => {
    if (onOpenOrder) onOpenOrder();
    navigate('/zamow');
  };

  return (
    <section className="section-mobile" id="dlaczego-kluczowy" style={{ padding: '0 16px 20px' }}>
      {showHeader && (
        <div style={{ marginBottom: '16px' }}>
          <div className="section-tag">
            <ShieldAlert size={13} />
            <span>Bezpieczeństwo i Finanse</span>
          </div>
          <h3 className="section-title">Dlaczego przegląd jest kluczowy?</h3>
          <p className="section-subtitle">
            To nie jest zbędna formalność. To ochrona Twojego majątku przed odmową wypłaty odszkodowania oraz spełnienie twardych wymogów prawa.
          </p>
        </div>
      )}

      <div className="bento-column">
        {/* Karta 1: Ubezpieczenie */}
        <div className="bento-card insurance-theme">
          <div className="bento-icon-header">
            <span className="bento-badge-alert badge-amber">
              <AlertTriangle size={12} />
              <span>Ryzyko 0 zł Odszkodowania</span>
            </span>
            <img src={insuranceIcon} alt="Polisa Ubezpieczeniowa" className="bento-asset-img" />
          </div>

          <h3>Polisa Ubezpieczeniowa a Przegląd</h3>
          <p>
            Czy wiesz, że Towarzystwo Ubezpieczeń może <strong>całkowicie odmówić wypłaty odszkodowania</strong> po pożarze, zalaniu lub wybuchu gazu, jeśli nie przedstawisz ważnego protokołu okresowego?
          </p>

          <div className="bento-quote-box">
            <Info size={14} style={{ display: 'inline', marginRight: '6px', verticalAlign: '-2px' }} />
            <strong>Zapis z OWU (Ogólne Warunki Ubezpieczenia):</strong>
            <br />
            „Ubezpieczony zobowiązany jest do utrzymania obiektu zgodnie z przepisami Prawa Budowlanego oraz posiadania aktualnych protokołów kontroli.”
          </div>

          <button 
            type="button" 
            className="bento-card-action"
            onClick={handleOrder}
          >
            <span>Zabezpiecz swoją polisę teraz</span>
            <ArrowRight size={14} />
          </button>
        </div>

        {/* Karta 2: Prawo Budowlane Art. 62 */}
        <div className="bento-card law-theme">
          <div className="bento-icon-header">
            <span className="bento-badge-alert badge-blue">
              <Scale size={12} />
              <span>Prawo Budowlane Art. 62</span>
            </span>
            <img src={lawIcon} alt="Prawo Budowlane" className="bento-asset-img" />
          </div>

          <h3>Obowiązek Ustawowy Właściciela</h3>
          <p>
            Obowiązek okresowych kontroli spoczywa na <strong>każdym właścicielu domu jednorodzinnego</strong>. Za brak kontroli Powiatowy Inspektor Nadzoru Budowlanego (PINB) może nałożyć mandat do 5 000 zł lub nakazać odcięcie gazu.
          </p>

          <ul className="bento-law-list">
            <li>
              <Check size={16} className="bullet-check" />
              <span><strong>Co 1 rok:</strong> Kontrola instalacji gazowej i przewodów wentylacyjno-kominowych.</span>
            </li>
            <li>
              <Check size={16} className="bullet-check" />
              <span><strong>Co 5 lat:</strong> Wielki przegląd konstrukcji budynku, dachu oraz pomiary instalacji elektrycznej.</span>
            </li>
          </ul>

          <button 
            type="button" 
            className="bento-card-action"
            onClick={handleOrder}
          >
            <span>Zamów obowiązkowy przegląd</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </section>
  );
}
