// src/routes/legal/Terms.jsx
import React from "react";
import { Helmet } from "react-helmet-async";
import "./legal.scss";

const Terms = () => {
  return (
    <div className="legal-page">
      <Helmet>
        <title>Regulamin Serwisu | Przeglądy Domu Śląsk</title>
        <meta
          name="description"
          content="Regulamin serwisu przeglady-domu.com — zasady zamawiania przeglądów budowlanych i przeglądów domu na terenie Śląska."
        />
        <link rel="canonical" href="https://przeglady-domu.com/regulamin" />
      </Helmet>
      <h1>Regulamin Serwisu</h1>

      <h2>1. Postanowienia ogólne i dane Usługodawcy</h2>
      <p>
        Niniejszy Regulamin określa zasady korzystania z serwisu internetowego{" "}
        <strong>przeglady-domu.com</strong> (w tym aplikacji mobilnej PWA pod
        adresem <code>/m/</code>) oraz zasady zamawiania i realizacji usług
        inżynieryjnych.
      </p>
      <p>
        Właścicielem serwisu i bezpośrednim Usługodawcą jest{" "}
        <strong>mgr inż. Przemysław Rakotny</strong>, prowadzący działalność
        nierejestrowaną (nieewidencjonowaną) zgodnie z art. 5 ustawy z dnia 6
        marca 2018 r. – Prawo przedsiębiorców.
      </p>
      <ul>
        <li>
          <strong>Adres do korespondencji / siedziba:</strong> ul. Powstańców
          Warszawy 1a/4, 44-100 Gliwice (usługi wykonywane są w terenie,
          bezpośrednio w lokalizacji nieruchomości Klienta)
        </li>
        <li>
          <strong>Telefon:</strong>{" "}
          <a href="tel:+48690029414">690 029 414</a>
        </li>
        <li>
          <strong>E-mail:</strong>{" "}
          <a href="mailto:kontakt@przeglady-domu.com">
            kontakt@przeglady-domu.com
          </a>
        </li>
        <li>
          <strong>Uprawnienia zawodowe:</strong> uprawnienia budowlane bez
          ograniczeń nr <strong>SLK/2122/OWOK/08</strong> (członek PIIB),
          Centralny Rejestr Charakterystyki Energetycznej Budynków nr{" "}
          <strong>38909</strong>
        </li>
      </ul>

      <h2>2. Zakres usług i sposób realizacji</h2>
      <ol>
        <li>
          Usługodawca świadczy bezpośrednio usługi inżynieryjne na terenie
          województwa śląskiego, w szczególności: okresowe kontrole stanu
          technicznego obiektów budowlanych (roczne i 5-letnie zgodnie z art. 62
          Prawa budowlanego), odbiory techniczne mieszkań od dewelopera oraz
          domów przed zakupem, przeglądy wentylacji grawitacyjnej, kontrole
          instalacji gazowych, inspekcje dronem i badania termowizyjne.
        </li>
        <li>
          W przypadku zlecenia obejmującego pomiary instalacji elektrycznych lub
          innych instalacji wymagających odrębnych kwalifikacji branżowych (np.
          uprawnień SEP E/D), Usługodawca realizuje ten zakres wspólnie ze
          współpracującym uprawnionym specjalistą (m.in. Marcin Wróbel,
          uprawnienia SEP E-1/1276/691/22, D-1/1277/691/22).
        </li>
        <li>
          Serwis udostępnia również bezpłatne materiały informacyjne (baza
          wiedzy, interaktywny audyt, poradniki) oraz formularz zgłoszeniowy z
          kalkulatorem cen.
        </li>
      </ol>

      <h2>3. Składanie zamówień i ustalanie terminu</h2>
      <ol>
        <li>
          Zamówienie przeglądu lub zapytanie o wycenę składa się za pomocą
          formularza w serwisie (bez konieczności zakładania konta i logowania)
          albo telefonicznie pod numerem 690 029 414.
        </li>
        <li>
          Klient zobowiązany jest do podania prawdziwych danych kontaktowych
          (imię i nazwisko, numer telefonu, adres e-mail) oraz lokalizacji
          nieruchomości w celu potwierdzenia terminu wizyty i wystawienia
          protokołu.
        </li>
        <li>
          Po wysłaniu zgłoszenia Klient otrzymuje indywidualny numer zgłoszenia
          oraz wiadomość e-mail z linkiem umożliwiającym podgląd statusu,
          propozycję lub akceptację terminu wizyty bez logowania.
        </li>
        <li>
          Wizyty realizowane są w dni robocze (Pon–Pt w godz. 07:00–20:00) oraz
          w soboty (08:00–15:00), z wyłączeniem niedziel i dni ustawowo wolnych
          od pracy. Wysłanie formularza stanowi zgłoszenie zapotrzebowania —
          umowa zostaje zawarta z chwilą ostatecznego potwierdzenia terminu i
          zakresu wizyty przez Usługodawcę (telefonicznie, e-mailowo lub w
          systemie rezerwacji).
        </li>
      </ol>

      <h2>4. Ceny i zasady rozliczeń</h2>
      <ol>
        <li>
          Dla domów jednorodzinnych i mieszkań (B2C) w formularzu prezentowane
          są dokładne ceny poszczególnych usług oraz pakietów przed wysłaniem
          zgłoszenia. Dla wspólnot mieszkaniowych, bloków oraz obiektów
          komercyjnych (B2B) wycena przygotowywana jest indywidualnie.
        </li>
        <li>
          Płatność za usługę następuje dopiero po wykonaniu kontroli na miejscu
          i sporządzeniu protokołu (gotówką, przelewem lub BLIK-iem).
        </li>
        <li>
          Z uwagi na prowadzenie działalności nierejestrowanej Usługodawca nie
          jest czynnym podatnikiem VAT; na żądanie Klienta wystawiany jest
          imienny rachunek potwierdzający wykonanie usługi.
        </li>
      </ol>

      <h2>5. Odstąpienie od umowy i reklamacje</h2>
      <ol>
        <li>
          Klient może bezpłatnie zmienić termin lub odwołać wizytę przed
          przyjazdem inżyniera, kontaktując się telefonicznie (690 029 414) lub
          mailowo (kontakt@przeglady-domu.com).
        </li>
        <li>
          Konsumentowi przysługuje prawo do odstąpienia od umowy zawartej na
          odległość w terminie 14 dni bez podania przyczyny, z zastrzeżeniem
          art. 38 pkt 1 ustawy o prawach konsumenta (prawo odstąpienia nie
          przysługuje po pełnym wykonaniu usługi za wyraźną zgodą konsumenta).
        </li>
        <li>
          Ewentualne reklamacje dotyczące wykonanej usługi lub sporządzonego
          protokołu można zgłaszać mailowo na adres{" "}
          <a href="mailto:kontakt@przeglady-domu.com">
            kontakt@przeglady-domu.com
          </a>
          . Usługodawca rozpatruje reklamację i udziela odpowiedzi w terminie do
          14 dni kalendarzowych.
        </li>
      </ol>

      <h2>6. Dane osobowe</h2>
      <p>
        Zasady przetwarzania danych osobowych oraz wykorzystywania plików
        cookies opisane są szczegółowo w{" "}
        <a href="/polityka-prywatnosci">Polityce Prywatności</a>.
      </p>

      <h2>7. Postanowienia końcowe</h2>
      <p>
        Usługodawca zastrzega sobie prawo do wprowadzania zmian w Regulaminie z
        ważnych przyczyn (np. zmiany przepisów prawa lub zakresu usług). Zmiany
        nie naruszają praw nabytych Klientów dla zgłoszeń złożonych przed dniem
        ich wejścia w życie.
      </p>
    </div>
  );
};

export default Terms;
