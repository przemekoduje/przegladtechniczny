import React from "react";
import { Helmet } from "react-helmet-async";
import InspectionForm from "../../sections/inspectionsForm/InspectionForm";

export default function FormLanding({ user }) {
  return (
    <div className="form-landing-page">
      <Helmet>
        <title>Zamów Przegląd Domu na Śląsku – Formularz | Przeglądy Budowlane</title>
        <meta
          name="description"
          content="Umów online przegląd domu lub okresowe przeglądy budowlane na Śląsku. Wybierz termin, sprawdź cenę pakietu (budowlany, elektryczny, gaz, wentylacja)."
        />
        <link rel="canonical" href="https://przeglady-domu.com/form" />
      </Helmet>
      <InspectionForm user={user} />
    </div>
  );
}
