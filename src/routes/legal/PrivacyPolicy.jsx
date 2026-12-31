// src/routes/legal/PrivacyPolicy.jsx
import React from "react";
import { Helmet } from "react-helmet-async";
import "./legal.scss";

const PrivacyPolicy = () => {
  return (
    <div className="legal-page">
      <Helmet>
        <title>Polityka Prywatności | Przeglądy Domu Śląsk</title>
        <meta
          name="description"
          content="Polityka prywatności i zasady przetwarzania danych osobowych (RODO) w serwisie przeglady-domu.com."
        />
        <link rel="canonical" href="https://przeglady-domu.com/polityka-prywatnosci" />
      </Helmet>
      <h1>Polityka Prywatności</h1>

      <p>
        Niniejsza Polityka Prywatności określa zasady przetwarzania danych
        osobowych oraz stosowania plików cookies w serwisie{" "}
        <strong>przeglady-domu.com</strong> (oraz aplikacji mobilnej PWA pod
        adresem <code>/m/</code>).
      </p>

      <h2>1. Administrator danych osobowych</h2>
      <p>
        Administratorem Twoich danych osobowych jest{" "}
        <strong>Przemysław Rakotny</strong> (działalność nierejestrowana), adres
        do korespondencji: <strong>ul. Powstańców Warszawy 1a/4, 44-100 Gliwice</strong>,
        tel. <a href="tel:+48690029414">690 029 414</a>, e-mail:{" "}
        <a href="mailto:kontakt@przeglady-domu.com">
          kontakt@przeglady-domu.com
        </a>{" "}
        (kontakt techniczny: przemek.rakotny@gmail.com).
      </p>
      <p>
        Dane przetwarzane są zgodnie z Rozporządzeniem Parlamentu Europejskiego
        i Rady (UE) 2016/679 (RODO) oraz polskimi przepisami o ochronie danych
        osobowych.
      </p>

      <h2>2. Zakres zbieranych danych</h2>
      <p>
        W ramach składania zgłoszenia przeglądu i korzystania z serwisu
        przetwarzamy następujące dane:
      </p>
      <ul>
        <li>dane kontaktowe: imię i nazwisko, numer telefonu, adres e-mail,</li>
        <li>
          dane dotyczące nieruchomości: miejscowość, ulica i numer budynku, typ
          obiektu, wybrany zakres kontroli, proponowany termin wizyty oraz
          ewentualne uwagi przekazane w formularzu,
        </li>
        <li>
          dane techniczne i statystyczne: zanonimizowane dane o wizytach (Google
          Analytics 4 uruchamiane wyłącznie po wyrażeniu zgody w banerze
          cookies), lokalny identyfikator zgłoszenia zapisany w pamięci
          przeglądarki (<code>localStorage</code>) do podglądu statusu wizyty
          bez logowania.
        </li>
      </ul>

      <h2>3. Cele i podstawy prawne przetwarzania</h2>
      <ul>
        <li>
          <strong>Przyjęcie zgłoszenia, ustalenie terminu i wykonanie przeglądu</strong>{" "}
          (oraz wystawienie protokołu i rachunku) — art. 6 ust. 1 lit. b RODO
          (niezbędność do wykonania umowy lub podjęcia działań przed jej
          zawarciem),
        </li>
        <li>
          <strong>Wypełnienie obowiązków prawnych i podatkowych</strong>{" "}
          (ewidencja sprzedaży, archiwizacja dokumentacji) — art. 6 ust. 1 lit.
          c RODO,
        </li>
        <li>
          <strong>Przypomnienie o kolejnym obowiązkowym przeglądzie</strong>{" "}
          (wyłącznie jeśli zaznaczono dobrowolną zgodę w formularzu) — art. 6
          ust. 1 lit. a RODO,
        </li>
        <li>
          <strong>Analityka ruchu (Google Analytics 4)</strong> — wyłącznie na
          podstawie dobrowolnej zgody wyrażonej w ustawieniach cookies (art. 6
          ust. 1 lit. a RODO),
        </li>
        <li>
          <strong>Zapewnienie bezpieczeństwa serwisu i dochodzenie lub obrona przed roszczeniami</strong>{" "}
          — art. 6 ust. 1 lit. f RODO (prawnie uzasadniony interes
          Administratora).
        </li>
      </ul>

      <h2>4. Odbiorcy danych</h2>
      <p>Dane osobowe mogą być przekazywane wyłącznie w niezbędnym zakresie:</p>
      <ul>
        <li>
          dostawcom infrastruktury IT, hostingu, bazy danych i poczty
          elektronicznej (Google Firebase / Google Cloud / Gmail),
        </li>
        <li>
          współpracującemu uprawnionemu specjaliście branżowemu (np. inżynierowi
          z uprawnieniami SEP), wyłącznie gdy wybrane przez Klienta zgłoszenie
          obejmuje zakres wymagający jego udziału,
        </li>
        <li>
          organom publicznym — wyłącznie w przypadkach przewidzianych przepisami
          prawa.
        </li>
      </ul>

      <h2>5. Okres przechowywania danych</h2>
      <p>
        Dane związane z realizacją przeglądu przechowywane są przez czas
        realizacji usługi oraz przez okres wynikający z przepisów prawa
        podatkowego i terminów przedawnienia roszczeń (maksymalnie do 6 lat).
        Dane przetwarzane na podstawie zgody (przypomnienie o kolejnym
        przeglądzie, analityka) przechowywane są do czasu jej wycofania.
      </p>

      <h2>6. Prawa użytkownika</h2>
      <p>
        Przysługuje Ci prawo dostępu do swoich danych, ich sprostowania,
        usunięcia („prawo do bycia zapomnianym”), ograniczenia przetwarzania,
        przenoszenia danych, wniesienia sprzeciwu oraz cofnięcia zgody w
        dowolnym momencie bez wpływu na zgodność z prawem przetwarzania sprzed
        jej cofnięcia. Masz również prawo wnieść skargę do Prezesa Urzędu
        Ochrony Danych Osobowych (PUODO).
      </p>

      <h2>7. Pliki cookies i pamięć lokalna (localStorage)</h2>
      <p>
        Serwis wykorzystuje niezbędne mechanizmy pamięci przeglądarki (m.in.
        zapisanie wybranej zgody cookies oraz podglądu Twoich zgłoszeń na
        urządzeniu bez logowania) oraz — wyłącznie za Twoją zgodą w trybie
        Google Consent Mode v2 — analityczne pliki cookies Google Analytics 4.
        Swoje preferencje cookies możesz zmienić w dowolnym momencie, klikając
        „Ustawienia cookies” w stopce strony.
      </p>

      <h2>8. Kontakt w sprawach RODO</h2>
      <p>
        W sprawach dotyczących danych osobowych napisz na adres:{" "}
        <a href="mailto:kontakt@przeglady-domu.com">
          kontakt@przeglady-domu.com
        </a>{" "}
        lub zadzwoń pod numer <a href="tel:+48690029414">690 029 414</a>.
      </p>
    </div>
  );
};

export default PrivacyPolicy;
