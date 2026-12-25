import React from 'react';
import { PhoneCall, ArrowRight, Sparkles } from 'lucide-react';

export default function StickyActionDock({ onOpenOrder }) {
  return (
    <div className="sticky-action-dock">
      <a href="tel:+48600000000" className="dock-call-btn" title="Zadzwoń teraz">
        <PhoneCall size={20} />
        <span className="dock-call-lbl">Zadzwoń</span>
      </a>

      <button className="dock-order-main-btn" onClick={() => onOpenOrder()} type="button">
        <div className="dock-btn-text-group">
          <span className="dock-btn-main-lbl">ZAMÓW PRZEGLĄD</span>
          <span className="dock-btn-sub-lbl">Terminy w 48h • od 299 zł</span>
        </div>
        <div className="dock-btn-arrow">
          <ArrowRight size={17} />
        </div>
      </button>
    </div>
  );
}
