import React from 'react';
import { Helmet } from 'react-helmet-async';

const LocalBusinessSchema = () => {
    const schemaData = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": ["LocalBusiness", "ProfessionalService"],
                "@id": "https://przeglady-domu.com/#business",
                "name": "Przeglądy Domu – Przeglądy Budowlane Śląsk | Inżynier Przemysław Rakotny",
                "image": "https://przeglady-domu.com/images/v2/hh_desktop6.png",
                "url": "https://przeglady-domu.com/",
                "telephone": "+48690029414",
                "email": "kontakt@przeglady-domu.com",
                "priceRange": "$$",
                "address": {
                    "@type": "PostalAddress",
                    "streetAddress": "ul. Powstańców Warszawy 1a/4",
                    "addressLocality": "Gliwice",
                    "postalCode": "44-100",
                    "addressRegion": "Śląskie",
                    "addressCountry": "PL"
                },
                "openingHoursSpecification": [
                    {
                        "@type": "OpeningHoursSpecification",
                        "dayOfWeek": [
                            "Monday",
                            "Tuesday",
                            "Wednesday",
                            "Thursday",
                            "Friday"
                        ],
                        "opens": "07:00",
                        "closes": "20:00"
                    },
                    {
                        "@type": "OpeningHoursSpecification",
                        "dayOfWeek": ["Saturday"],
                        "opens": "08:00",
                        "closes": "15:00"
                    }
                ],
                "sameAs": [
                    "https://www.facebook.com/przegladtechniczny"
                ],
                "description": "Okresowe przeglądy budowlane (roczne i 5-letnie), kompleksowy przegląd domu oraz kontrole instalacji gazowych, elektrycznych i wentylacyjnych na terenie całego Śląska.",
                "areaServed": [
                    { "@type": "AdministrativeArea", "name": "Śląsk" },
                    { "@type": "AdministrativeArea", "name": "Województwo śląskie" },
                    { "@type": "AdministrativeArea", "name": "Górnośląsko-Zagłębiowska Metropolia" },
                    ...[
                        "Gliwice", "Katowice", "Zabrze", "Bytom", "Ruda Śląska",
                        "Chorzów", "Tychy", "Sosnowiec", "Dąbrowa Górnicza",
                        "Tarnowskie Góry", "Mikołów", "Jaworzno", "Piekary Śląskie",
                        "Pyskowice", "Rybnik"
                    ].map(city => ({
                        "@type": "City",
                        "name": city
                    }))
                ],
                "founder": {
                    "@type": "Person",
                    "name": "Przemysław Rakotny",
                    "jobTitle": "Inżynier Budownictwa / Kontroler Obiektów Budowlanych",
                    "hasCredential": [
                        {
                            "@type": "EducationalOccupationalCredential",
                            "credentialCategory": "degree",
                            "name": "Uprawnienia budowlane nr SLK/2122/OWOK/08",
                            "recognizedBy": {
                                "@type": "Organization",
                                "name": "Polska Izba Inżynierów Budownictwa"
                            }
                        },
                        {
                            "@type": "EducationalOccupationalCredential",
                            "credentialCategory": "license",
                            "name": "Centralny Rejestr Charakterystyki Energetycznej Budynków nr 38909"
                        }
                    ]
                },
                "employee": {
                    "@type": "Person",
                    "name": "Marcin Wróbel",
                    "jobTitle": "Inżynier Elektryk / Pomiary Instalacji",
                    "hasCredential": {
                        "@type": "EducationalOccupationalCredential",
                        "name": "Uprawnienia elektryczne SEP E-1/1276/691/22, D-1/1277/691/22"
                    }
                }
            }
        ]
    };

    return (
        <Helmet>
            <script type="application/ld+json">
                {JSON.stringify(schemaData)}
            </script>
        </Helmet>
    );
};

export default LocalBusinessSchema;

