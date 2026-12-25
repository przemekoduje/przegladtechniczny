import React, { useState } from 'react';
import { HelpCircle, ChevronDown } from 'lucide-react';
import { trackFaqExpand } from '../utils/analytics';

const FAQ_ITEMS = [
  {
    q: 'Czy przegląd techniczny domu jednorodzinnego jest w Polsce obowiązkowy?',
    a: 'Tak. Zgodnie z art. 62 ustawy Prawo budowlane, każdy właściciel domu jednorodzinnego ma ustawowy obowiązek dbać o stan techniczny obiektu i wykonywać coroczne kontrole instalacji gazowej i wentylacji oraz 5-letnie kontrole stanu technicznego i instalacji elektrycznej.'
  },
  {
    q: 'Czy brak przeglądu oznacza brak wypłaty odszkodowania po pożarze lub zalaniu?',
    a: 'W zdecydowanej większości przypadków – tak. Towarzystwa Ubezpieczeniowe w Ogólnych Warunkach Ubezpieczenia (OWU) wpisują klauzulę wymogu przestrzegania Prawa Budowlanego. Brak aktualnego protokołu z pieczęcią uprawnionego inżyniera daje ubezpieczycielowi legalną podstawę do odmowy lub drastycznego zaniżenia wypłaty.'
  },
  {
    q: 'Kto wykonuje przegląd i jakie uprawnienia posiada inżynier?',
    a: 'Nasze przeglądy wykonują wyłącznie wykwalifikowani inżynierowie z państwowymi uprawnieniami budowlanymi bez ograniczeń, wpisani do Polskiej Izby Inżynierów Budownictwa (PIIB) z ubezpieczeniem OC, a także uprawnieniami dozorowymi SEP (Grupa 1) i gazowymi (Grupa 3).'
  },
  {
    q: 'Ile trwa wizyta inżyniera na obiekcie i kiedy otrzymam protokół?',
    a: 'Wizyta w standardowym domu jednorodzinnym trwa zazwyczaj od 45 do 75 minut, w zależności od wybranego pakietu. Oficjalny protokół z pieczęcią, wnioskami i zaleceniami w formacie PDF wysyłamy w ciągu 24-48 godzin na podany adres e-mail.'
  },
  {
    q: 'Co jeśli podczas badania zostanie wykryta nieszczelność gazu lub usterka?',
    a: 'Inżynier natychmiast wskaże miejsce zagrożenia, zabezpieczy instalację oraz precyzyjnie opisze usterkę w protokole wraz z wytycznymi jak ją bezpiecznie naprawić. W przypadku drobnych nieszczelności często jesteśmy w stanie dokręcić złącze na miejscu.'
  }
];

export default function FaqMobile() {
  const [openIndex, setOpenIndex] = useState(0);

  const toggleItem = (idx) => {
    setOpenIndex((prev) => {
      const next = prev === idx ? -1 : idx;
      if (next !== -1 && FAQ_ITEMS[idx]) {
        trackFaqExpand(FAQ_ITEMS[idx].q, idx);
      }
      return next;
    });
  };

  return (
    <section className="section-mobile" id="faq">
      <div className="section-tag">
        <HelpCircle size={13} />
        <span>Pytania i Odpowiedzi</span>
      </div>
      <h3 className="section-title">Często zadawane pytania</h3>
      <p className="section-subtitle">
        Wszystko, co musisz wiedzieć o terminach, przepisach i przebiegu kontroli technicznej.
      </p>

      <div className="faq-list">
        {FAQ_ITEMS.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={idx} className={`faq-item ${isOpen ? 'open' : ''}`}>
              <button 
                type="button" 
                className="faq-question-btn"
                onClick={() => toggleItem(idx)}
              >
                <span>{item.q}</span>
                <ChevronDown size={18} className="faq-chevron" />
              </button>
              {isOpen && (
                <div className="faq-answer-box">
                  <p>{item.a}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
