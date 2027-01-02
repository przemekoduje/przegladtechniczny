#!/usr/bin/env node
/**
 * Generator gotowych materiałów reklamowych (PDF do druku + grafiki PNG na social media / GBP)
 * dla przeglady-domu.com. Zapisuje wyniki w docs/materialy-reklamowe/.
 *
 * Użycie: node scripts/build-marketing-assets.js
 */

const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");

const ROOT = path.join(__dirname, "..");
const OUT_DIR = path.join(ROOT, "docs/materialy-reklamowe");
const TMP_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "pd-assets-"));
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const LOGO_B64 = `data:image/png;base64,${fs.readFileSync(path.join(ROOT, "mobile/src/assets/logo_check.png")).toString("base64")}`;
const AVATAR_B64 = `data:image/jpeg;base64,${fs.readFileSync(path.join(ROOT, "src/assets/avatar.jpg")).toString("base64")}`;

async function fetchQrSvg(url) {
  const apiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=280x280&format=svg&margin=1&data=${encodeURIComponent(url)}`;
  const res = await fetch(apiUrl);
  if (!res.ok) throw new Error(`QR fetch failed: ${res.status}`);
  let svg = await res.text();
  svg = svg.replace(/<\?xml[^>]*\?>\s*/i, "").replace(/width="[^"]*"/i, 'width="100%"').replace(/height="[^"]*"/i, 'height="100%"');
  return svg;
}

function renderPdf(htmlContent, outPdfName) {
  const htmlPath = path.join(TMP_DIR, outPdfName.replace(/\.pdf$/, ".html"));
  const pdfPath = path.join(OUT_DIR, outPdfName);
  fs.writeFileSync(htmlPath, htmlContent, "utf8");
  execFileSync(
    CHROME,
    [
      "--headless=new",
      "--disable-gpu",
      "--no-sandbox",
      "--print-to-pdf-no-header",
      `--print-to-pdf=${pdfPath}`,
      `file://${htmlPath}`,
    ],
    { stdio: "pipe" }
  );
  console.log(`PDF OK -> docs/materialy-reklamowe/${outPdfName}`);
}

function renderPng(htmlContent, outPngName, width, height) {
  const htmlPath = path.join(TMP_DIR, outPngName.replace(/\.png$/, ".html"));
  const pngPath = path.join(OUT_DIR, outPngName);
  fs.writeFileSync(htmlPath, htmlContent, "utf8");
  execFileSync(
    CHROME,
    [
      "--headless=new",
      "--disable-gpu",
      "--no-sandbox",
      "--hide-scrollbars",
      "--force-device-scale-factor=1",
      `--window-size=${width},${height}`,
      `--screenshot=${pngPath}`,
      `file://${htmlPath}`,
    ],
    { stdio: "pipe" }
  );
  console.log(`PNG OK -> docs/materialy-reklamowe/${outPngName} (${width}x${height})`);
}

const BASE_CSS = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
    color: #0f172a;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .grid-bg {
    background-color: #f8fafc;
    background-image:
      linear-gradient(to right, rgba(15, 23, 42, 0.045) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(15, 23, 42, 0.045) 1px, transparent 1px);
    background-size: 24px 24px;
  }
  .dark-grid-bg {
    background-color: #0f172a;
    background-image:
      linear-gradient(to right, rgba(255, 255, 255, 0.045) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(255, 255, 255, 0.045) 1px, transparent 1px);
    background-size: 28px 28px;
  }
`;

(async () => {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const [qrB2B, qrCard, qrFlyerDom, qrFlyerOdbior] = await Promise.all([
    fetchQrSvg("https://przeglady-domu.com/form?utm_source=b2b&utm_medium=pdf&utm_campaign=karta_wspolpracy"),
    fetchQrSvg("https://przeglady-domu.com/form?utm_source=offline&utm_medium=wizytowka"),
    fetchQrSvg("https://przeglady-domu.com/form?utm_source=offline&utm_medium=ulotka_dom"),
    fetchQrSvg("https://przeglady-domu.com/odbior-techniczny?utm_source=offline&utm_medium=ulotka_odbior"),
  ]);

  // =========================================================================
  // 1. KARTA WSPÓŁPRACY B2B (A4 PDF — 1 strona)
  // =========================================================================
  const kartaB2BHtml = `<!DOCTYPE html><html lang="pl"><head><meta charset="utf-8"><style>
    @page { size: A4; margin: 0; }
    ${BASE_CSS}
    body { width: 210mm; height: 297mm; overflow: hidden; display: flex; flex-direction: column; }
    .top { padding: 14mm 15mm 11mm; color: #fff; position: relative; border-bottom: 4px solid #ea580c; }
    .top-row { display: flex; justify-content: space-between; align-items: center; gap: 16px; }
    .brand { display: flex; align-items: center; gap: 12px; }
    .logo-wrap { width: 52px; height: 52px; background: #fff; border-radius: 12px; padding: 6px; display: flex; align-items: center; justify-content: center; }
    .logo-wrap img { width: 100%; height: 100%; object-fit: contain; }
    .brand-title { font-size: 20px; font-weight: 800; letter-spacing: -0.3px; }
    .brand-sub { font-size: 11px; color: #fb923c; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; margin-top: 2px; }
    .pill { background: rgba(234,88,12,0.18); border: 1px solid #ea580c; color: #fdba74; padding: 6px 12px; border-radius: 999px; font-size: 11px; font-weight: 700; }
    .hero-title { margin-top: 14px; font-size: 24px; font-weight: 900; line-height: 1.18; }
    .hero-title span { color: #fb923c; }
    .hero-sub { margin-top: 8px; font-size: 12.5px; color: #cbd5e1; line-height: 1.5; max-width: 92%; }
    .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-top: 14px; }
    .stat { background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.12); border-radius: 10px; padding: 9px 12px; }
    .stat strong { display: block; color: #fb923c; font-size: 15px; font-weight: 800; }
    .stat span { font-size: 10.5px; color: #e2e8f0; }

    .body { flex: 1; padding: 10mm 15mm 10mm; display: flex; flex-direction: column; gap: 14px; }
    .section-h { font-size: 13px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.7px; color: #ea580c; margin-bottom: 7px; }
    .two-col { display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 14px; }
    .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 13px 15px; }
    table { width: 100%; border-collapse: collapse; font-size: 11.5px; }
    td { padding: 6.5px 4px; border-bottom: 1px solid #f1f5f9; }
    tr:last-child td { border-bottom: none; }
    .price { text-align: right; font-weight: 800; color: #0f172a; white-space: nowrap; }
    .highlight-row td { background: #fff7ed; padding: 8px 6px; }
    .highlight-row .price { color: #ea580c; font-size: 13px; }
    .note { font-size: 10px; color: #64748b; margin-top: 7px; line-height: 1.4; }

    .partner-list { list-style: none; display: flex; flex-direction: column; gap: 8px; font-size: 11.3px; line-height: 1.42; }
    .partner-list li { background: #f8fafc; border-left: 3px solid #ea580c; padding: 7px 10px; border-radius: 0 8px 8px 0; }
    .partner-list strong { color: #0f172a; display: block; margin-bottom: 2px; }

    .eng-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .eng-card { background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 11px 13px; display: flex; align-items: center; gap: 11px; }
    .eng-card img { width: 48px; height: 48px; border-radius: 50%; object-fit: cover; border: 2px solid #ea580c; }
    .eng-monogram { width: 48px; height: 48px; border-radius: 50%; background: #0f172a; color: #fb923c; font-weight: 800; font-size: 15px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .eng-name { font-size: 12.5px; font-weight: 800; color: #0f172a; }
    .eng-cred { font-size: 10.5px; color: #475569; margin-top: 2px; line-height: 1.35; }

    .footer { background: #0f172a; color: #fff; border-radius: 14px; padding: 13px 16px; display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-top: auto; }
    .f-left h3 { font-size: 14px; font-weight: 800; color: #fff; }
    .f-left p { font-size: 11px; color: #cbd5e1; margin-top: 4px; line-height: 1.45; }
    .f-phone { font-size: 20px; font-weight: 900; color: #fb923c; margin-top: 6px; letter-spacing: 0.5px; }
    .qr-box { width: 84px; height: 84px; background: #fff; padding: 5px; border-radius: 10px; flex-shrink: 0; }
  </style></head><body class="grid-bg">
    <div class="top dark-grid-bg">
      <div class="top-row">
        <div class="brand">
          <div class="logo-wrap"><img src="${LOGO_B64}" /></div>
          <div>
            <div class="brand-title">przeglady-domu.com</div>
            <div class="brand-sub">Karta Współpracy · Gliwice i Cały Śląsk</div>
          </div>
        </div>
        <div class="pill">Uprawnienia PIIB · ŚCHE 38909</div>
      </div>
      <div class="hero-title">Rzetelne przeglądy budynków, odbiory techniczne <span>i świadectwa ŚCHE</span> dla Państwa klientów</div>
      <div class="hero-sub">Karta informacyjna dla agentów ubezpieczeniowych, pośredników nieruchomości, doradców kredytowych oraz zarządców wspólnot mieszkaniowych na terenie aglomeracji śląskiej.</div>
      <div class="stats">
        <div class="stat"><strong>nawet w 3h</strong><span>Podpisany protokół PDF ad hoc na e-mail</span></div>
        <div class="stat"><strong>48h termin</strong><span>Szybki dojazd na terenie całego Śląska</span></div>
        <div class="stat"><strong>100% OWU</strong><span>Pełna zgodność z art. 62 Prawa budowlanego</span></div>
      </div>
    </div>

    <div class="body">
      <div class="two-col">
        <div class="card">
          <div class="section-h">Jawny cennik (Domy i Mieszkania)</div>
          <table>
            <tr class="highlight-row"><td><strong>Kompletny Pakiet 5-letni</strong><br/><span style="font-size:10px;color:#475569;">Budowlany + elektryczny SEP + gazowy</span></td><td class="price">900 zł</td></tr>
            <tr><td><strong>Przegląd budowlany 5-letni</strong> (art. 62 PB)</td><td class="price">400 zł</td></tr>
            <tr><td><strong>Przegląd elektryczny</strong> (pomiary SEP E/D)</td><td class="price">400 zł</td></tr>
            <tr><td><strong>Coroczny przegląd gazowy</strong> (detektor gazu)</td><td class="price">250 zł</td></tr>
            <tr><td><strong>Wentylacja grawitacyjna</strong> (anemometr)</td><td class="price">350 zł</td></tr>
            <tr><td><strong>Odbiór techniczny</strong> (deweloper / rynek wtórny)</td><td class="price">600 zł</td></tr>
            <tr><td><strong>Świadectwo Energetyczne (ŚCHE)</strong> nr 38909</td><td class="price">wyc. ind.</td></tr>
            <tr><td><strong>Dron 4K, termowizja, wspólnoty B2B / c-KOB</strong></td><td class="price">wyc. ind.</td></tr>
          </table>
          <div class="note">Płatność dopiero po wizycie i wystawieniu protokołu. Nie wykonujemy przeglądów kominiarskich przewodów dymowych/spalinowych (e-protokół CEEB realizuje mistrz kominiarski).</div>
        </div>

        <div class="card">
          <div class="section-h">Jak wspieramy Partnerów?</div>
          <ul class="partner-list">
            <li><strong>Agenci ubezpieczeniowi (OWU)</strong>Szybkie przeglądy 5-letnie i roczne chroniące klientów przed odmową wypłaty odszkodowania po pożarze, wichurze lub zalaniu.</li>
            <li><strong>Pośrednicy i doradcy kredytowi</strong>Odbiory mieszkań od dewelopera i przeglądy domów przed zakupem (laser, wilgotność, termowizja, szkody górnicze) + ŚCHE do aktu notarialnego.</li>
            <li><strong>Zarządcy wspólnot i B2B</strong>Okresowe kontrole roczne, 5-letnie i półroczne (>2000 m²), wpisy do c-KOB oraz inspekcje dachów dronem 4K bez rusztowań.</li>
          </ul>
        </div>
      </div>

      <div>
        <div class="section-h">Zespół inżynierów realizujących kontrole</div>
        <div class="eng-row">
          <div class="eng-card">
            <img src="${AVATAR_B64}" />
            <div>
              <div class="eng-name">mgr inż. Przemysław Rakotny</div>
              <div class="eng-cred">Uprawnienia budowlane: <strong>SLK/2122/OWOK/08</strong> (PIIB)<br/>Centralny Rejestr ŚCHE: <strong>nr 38909</strong> · Dron &amp; Termowizja</div>
            </div>
          </div>
          <div class="eng-card">
            <div class="eng-monogram">MW</div>
            <div>
              <div class="eng-name">Marcin Wróbel (współpraca SEP)</div>
              <div class="eng-cred">Świadectwa kwalifikacyjne SEP: <strong>E-1/1276/691/22, D-1/1277/691/22</strong><br/>Pomiary rezystancji izolacji, pętli zwarcia, RCD i uziemień</div>
            </div>
          </div>
        </div>
      </div>

      <div class="footer">
        <div class="f-left">
          <h3>Zamówienie bez zakładania konta w 60 sekund</h3>
          <p>Gliwice, Katowice, Zabrze, Ruda Śląska, Bytom, Chorzów, Mikołów, Tarnowskie Góry, Tychy, Rybnik, Sosnowiec i cały Śląsk.<br/>E-mail: kontakt@przeglady-domu.com · www.przeglady-domu.com</p>
          <div class="f-phone">tel. 690 029 414</div>
        </div>
        <div style="text-align:center;">
          <div class="qr-box">${qrB2B}</div>
          <div style="font-size:9px;color:#94a3b8;margin-top:4px;">Zeskanuj → Formularz</div>
        </div>
      </div>
    </div>
  </body></html>`;
  renderPdf(kartaB2BHtml, "karta-wspolpracy-b2b.pdf");

  // =========================================================================
  // 2. WIZYTÓWKA DWUSTRONNA 90×50 mm (2-stronicowy PDF do drukarni)
  // =========================================================================
  const wizytowkaHtml = `<!DOCTYPE html><html lang="pl"><head><meta charset="utf-8"><style>
    @page { size: 90mm 50mm; margin: 0; }
    ${BASE_CSS}
    .page { width: 90mm; height: 50mm; overflow: hidden; page-break-after: always; position: relative; }
    .page:last-child { page-break-after: auto; }
    .front { padding: 5.5mm 6mm; color: #fff; display: flex; flex-direction: column; justify-content: space-between; border-bottom: 2.5mm solid #ea580c; }
    .f-top { display: flex; align-items: center; justify-content: space-between; }
    .f-brand { display: flex; align-items: center; gap: 7px; }
    .f-logo { width: 26px; height: 26px; background: #fff; border-radius: 6px; padding: 3px; }
    .f-logo img { width: 100%; height: 100%; object-fit: contain; }
    .f-domain { font-size: 10.5px; font-weight: 800; color: #fff; }
    .f-tag { font-size: 6.5px; font-weight: 700; color: #fb923c; text-transform: uppercase; letter-spacing: 0.7px; }
    .f-name { font-size: 12px; font-weight: 900; color: #fff; margin-top: 2px; }
    .f-cred { font-size: 7.2px; color: #cbd5e1; margin-top: 1.5px; }
    .f-bottom { display: flex; justify-content: space-between; align-items: flex-end; }
    .f-tel { font-size: 14px; font-weight: 900; color: #fb923c; letter-spacing: 0.4px; }
    .f-mail { font-size: 7px; color: #94a3b8; }

    .back { padding: 4.5mm 5.5mm; display: flex; align-items: center; justify-content: space-between; gap: 5mm; border-top: 2mm solid #0f172a; }
    .b-left { flex: 1; }
    .b-title { font-size: 8.5px; font-weight: 900; color: #ea580c; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px; }
    .b-list { list-style: none; font-size: 7.4px; line-height: 1.55; color: #0f172a; }
    .b-list li { display: flex; justify-content: space-between; border-bottom: 0.5px dashed #cbd5e1; padding: 1px 0; }
    .b-list strong { color: #0f172a; }
    .b-usp { margin-top: 4px; font-size: 6.8px; font-weight: 800; color: #fff; background: #0f172a; padding: 2.5px 6px; border-radius: 4px; display: inline-block; }
    .b-qr-wrap { text-align: center; width: 25mm; flex-shrink: 0; }
    .b-qr { width: 24mm; height: 24mm; background: #fff; border: 1px solid #cbd5e1; border-radius: 6px; padding: 2px; margin: 0 auto; }
    .b-qr-lbl { font-size: 6.3px; font-weight: 700; color: #475569; margin-top: 2px; }
  </style></head><body>
    <div class="page front dark-grid-bg">
      <div class="f-top">
        <div class="f-brand">
          <div class="f-logo"><img src="${LOGO_B64}" /></div>
          <div>
            <div class="f-domain">przeglady-domu.com</div>
            <div class="f-tag">Przeglądy Budowlane · Odbiory · Śląsk</div>
          </div>
        </div>
      </div>
      <div>
        <div class="f-name">mgr inż. Przemysław Rakotny</div>
        <div class="f-cred">Uprawnienia budowlane: <strong>SLK/2122/OWOK/08</strong> (PIIB) · ŚCHE nr <strong>38909</strong></div>
      </div>
      <div class="f-bottom">
        <div>
          <div class="f-tel">690 029 414</div>
          <div class="f-mail">kontakt@przeglady-domu.com</div>
        </div>
        <div style="text-align:right;font-size:6.8px;color:#e2e8f0;font-weight:700;">Protokół PDF<br/><span style="color:#fb923c;">nawet w 3h!</span></div>
      </div>
    </div>

    <div class="page back grid-bg">
      <div class="b-left">
        <div class="b-title">Przejrzysty cennik (Śląsk)</div>
        <ul class="b-list">
          <li><span>Pakiet 5-letni (bud+elektr+gaz)</span><strong>900 zł</strong></li>
          <li><span>Przegląd budowlany / elektr.</span><strong>400 zł</strong></li>
          <li><span>Przegląd gazowy (roczny)</span><strong>250 zł</strong></li>
          <li><span>Wentylacja (anemometr)</span><strong>350 zł</strong></li>
          <li><span>Odbiór mieszkania / domu</span><strong>600 zł</strong></li>
        </ul>
        <div class="b-usp">⚡ Protokół PDF na e-mail w 3h · Termin 48h</div>
      </div>
      <div class="b-qr-wrap">
        <div class="b-qr">${qrCard}</div>
        <div class="b-qr-lbl">Zeskanuj i zamów<br/>bez logowania</div>
      </div>
    </div>
  </body></html>`;
  renderPdf(wizytowkaHtml, "wizytowka-90x50mm.pdf");

  // =========================================================================
  // 3. ULOTKA A5 — PRZEGLĄD 5-LETNI DOMU (148×210 mm)
  // =========================================================================
  const ulotkaDomHtml = `<!DOCTYPE html><html lang="pl"><head><meta charset="utf-8"><style>
    @page { size: 148mm 210mm; margin: 0; }
    ${BASE_CSS}
    body { width: 148mm; height: 210mm; overflow: hidden; display: flex; flex-direction: column; }
    .hdr { padding: 9mm 10mm 8mm; color: #fff; border-bottom: 3.5px solid #ea580c; }
    .hdr-top { display: flex; justify-content: space-between; align-items: center; }
    .logo-b { display: flex; align-items: center; gap: 8px; }
    .logo-i { width: 34px; height: 34px; background: #fff; border-radius: 8px; padding: 4px; }
    .logo-i img { width: 100%; height: 100%; object-fit: contain; }
    .badge { background: #ea580c; color: #fff; font-size: 9px; font-weight: 800; padding: 4px 9px; border-radius: 99px; text-transform: uppercase; }
    h1 { font-size: 20px; font-weight: 900; line-height: 1.15; margin-top: 10px; }
    h1 span { color: #fb923c; }
    .lead { font-size: 10.5px; color: #cbd5e1; margin-top: 6px; line-height: 1.45; }

    .cnt { flex: 1; padding: 7mm 10mm; display: flex; flex-direction: column; gap: 9px; }
    .alert { background: #fff7ed; border: 1.5px solid #fdba74; border-radius: 10px; padding: 8px 11px; font-size: 10px; line-height: 1.4; color: #7c2d12; }
    .alert strong { color: #c2410c; }
    .price-box { background: #fff; border: 1.5px solid #0f172a; border-radius: 12px; padding: 10px 12px; }
    .p-title { font-size: 11px; font-weight: 800; text-transform: uppercase; color: #ea580c; margin-bottom: 5px; }
    table { width: 100%; border-collapse: collapse; font-size: 10.5px; }
    td { padding: 4.5px 2px; border-bottom: 1px solid #f1f5f9; }
    tr:last-child td { border-bottom: none; }
    .pr { text-align: right; font-weight: 900; color: #0f172a; }
    .best td { background: #fff7ed; padding: 6px 4px; }
    .best .pr { color: #ea580c; font-size: 12.5px; }
    .usp-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 7px; }
    .usp { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 7px; text-align: center; }
    .usp strong { display: block; font-size: 12px; font-weight: 900; color: #ea580c; }
    .usp span { font-size: 8.8px; color: #334155; font-weight: 600; }

    .ftr { background: #0f172a; color: #fff; border-radius: 12px; padding: 9px 12px; display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: auto; }
    .ftr-tel { font-size: 18px; font-weight: 900; color: #fb923c; }
    .ftr-sub { font-size: 9px; color: #cbd5e1; line-height: 1.4; margin-top: 2px; }
    .qr { width: 64px; height: 64px; background: #fff; border-radius: 8px; padding: 4px; flex-shrink: 0; }
  </style></head><body class="grid-bg">
    <div class="hdr dark-grid-bg">
      <div class="hdr-top">
        <div class="logo-b">
          <div class="logo-i"><img src="${LOGO_B64}" /></div>
          <div style="font-size:13px;font-weight:800;">przeglady-domu.com</div>
        </div>
        <div class="badge">Art. 62 PB · Śląsk</div>
      </div>
      <h1>Obowiązkowy przegląd domu <span>ważny do polisy (OWU)</span></h1>
      <div class="lead">Wykonaj wymagane przeglądy podczas jednej wizyty uprawnionego inżyniera (SLK/2122/OWOK/08) i elektryka SEP. Płatność dopiero po kontroli!</div>
    </div>

    <div class="cnt">
      <div class="alert">
        <strong>Uwaga na OWU ubezpieczycieli:</strong> Po pożarze, wichurze lub zalaniu towarzystwo (PZU, Warta, Hestia, Allianz) pyta o ważne protokoły z przeglądu 5-letniego (budowlany + elektryczny) oraz rocznego gazowego. Ich brak grozi obniżeniem lub odmową odszkodowania!
      </div>

      <div class="price-box">
        <div class="p-title">Dokładny cennik dla domu jednorodzinnego</div>
        <table>
          <tr class="best"><td><strong>Kompletny Pakiet 5-letni</strong><br/><span style="font-size:9px;color:#475569;">Budowlany + elektryczny SEP + gazowy</span></td><td class="pr">900 zł</td></tr>
          <tr><td>Przegląd budowlany 5-letni (konstrukcja, dach, elewacja)</td><td class="pr">400 zł</td></tr>
          <tr><td>Przegląd instalacji elektrycznej (pomiary SEP E/D)</td><td class="pr">400 zł</td></tr>
          <tr><td>Coroczny przegląd instalacji gazowej (detektor)</td><td class="pr">250 zł</td></tr>
          <tr><td>Przegląd wentylacji grawitacyjnej (anemometr)</td><td class="pr">350 zł</td></tr>
        </table>
        <div style="font-size:8.5px;color:#64748b;margin-top:4px;">Nie wykonujemy przeglądów kominiarskich przewodów dymowych/spalinowych (mistrz kominiarski / CEEB).</div>
      </div>

      <div class="usp-grid">
        <div class="usp"><strong>3 godziny</strong><span>Protokół PDF na e-mail</span></div>
        <div class="usp"><strong>48 godzin</strong><span>Szybki termin wizyty</span></div>
        <div class="usp"><strong>0 zł z góry</strong><span>Płatność po wizycie</span></div>
      </div>

      <div class="ftr">
        <div>
          <div style="font-size:10px;font-weight:700;color:#fff;">mgr inż. Przemysław Rakotny · Inżynier PIIB</div>
          <div class="ftr-tel">tel. 690 029 414</div>
          <div class="ftr-sub">Zamów online w 60s bez logowania: <strong>przeglady-domu.com</strong><br/>Gliwice · Zabrze · Katowice · Rybnik · Mikołów · cały Śląsk</div>
        </div>
        <div style="text-align:center;">
          <div class="qr">${qrFlyerDom}</div>
          <div style="font-size:8px;color:#94a3b8;margin-top:2px;">Zeskanuj → Termin</div>
        </div>
      </div>
    </div>
  </body></html>`;
  renderPdf(ulotkaDomHtml, "ulotka-a5-przeglad-5letni.pdf");

  // =========================================================================
  // 4. ULOTKA A5 — ODBIÓR TECHNICZNY DEWELOPERSKI + ŚCHE (148×210 mm)
  // =========================================================================
  const ulotkaOdbiorHtml = `<!DOCTYPE html><html lang="pl"><head><meta charset="utf-8"><style>
    @page { size: 148mm 210mm; margin: 0; }
    ${BASE_CSS}
    body { width: 148mm; height: 210mm; overflow: hidden; display: flex; flex-direction: column; }
    .hdr { padding: 9mm 10mm 8mm; color: #fff; border-bottom: 3.5px solid #ea580c; }
    .hdr-top { display: flex; justify-content: space-between; align-items: center; }
    .logo-b { display: flex; align-items: center; gap: 8px; }
    .logo-i { width: 34px; height: 34px; background: #fff; border-radius: 8px; padding: 4px; }
    .logo-i img { width: 100%; height: 100%; object-fit: contain; }
    .badge { background: #ea580c; color: #fff; font-size: 9px; font-weight: 800; padding: 4px 9px; border-radius: 99px; text-transform: uppercase; }
    h1 { font-size: 20px; font-weight: 900; line-height: 1.15; margin-top: 10px; }
    h1 span { color: #fb923c; }
    .lead { font-size: 10.5px; color: #cbd5e1; margin-top: 6px; line-height: 1.45; }

    .cnt { flex: 1; padding: 7mm 10mm; display: flex; flex-direction: column; gap: 9px; }
    .price-banner { background: #fff7ed; border: 2px solid #ea580c; border-radius: 12px; padding: 10px 13px; display: flex; justify-content: space-between; align-items: center; }
    .pb-left strong { font-size: 12.5px; color: #0f172a; display: block; }
    .pb-left span { font-size: 9.5px; color: #475569; }
    .pb-right { font-size: 24px; font-weight: 900; color: #ea580c; }
    .checklist { background: #fff; border: 1px solid #cbd5e1; border-radius: 12px; padding: 10px 13px; }
    .c-h { font-size: 10.5px; font-weight: 800; text-transform: uppercase; color: #0f172a; margin-bottom: 6px; }
    .checklist ul { list-style: none; font-size: 10px; line-height: 1.5; color: #1e293b; display: flex; flex-direction: column; gap: 4px; }
    .checklist li::before { content: "✓ "; color: #ea580c; font-weight: 900; }
    .sche-box { background: #f1f5f9; border-left: 3.5px solid #0f172a; border-radius: 0 8px 8px 0; padding: 8px 10px; font-size: 9.5px; color: #1e293b; line-height: 1.4; }
    .ftr { background: #0f172a; color: #fff; border-radius: 12px; padding: 9px 12px; display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: auto; }
    .ftr-tel { font-size: 18px; font-weight: 900; color: #fb923c; }
    .ftr-sub { font-size: 9px; color: #cbd5e1; line-height: 1.4; margin-top: 2px; }
    .qr { width: 64px; height: 64px; background: #fff; border-radius: 8px; padding: 4px; flex-shrink: 0; }
  </style></head><body class="grid-bg">
    <div class="hdr dark-grid-bg">
      <div class="hdr-top">
        <div class="logo-b">
          <div class="logo-i"><img src="${LOGO_B64}" /></div>
          <div style="font-size:13px;font-weight:800;">przeglady-domu.com</div>
        </div>
        <div class="badge">Inżynier PIIB · Śląsk</div>
      </div>
      <h1>Odbierasz mieszkanie <span>od dewelopera</span> lub kupujesz dom?</h1>
      <div class="lead">Podczas jednego odbioru wykrywamy średnio <strong>15–35 usterek</strong>, które deweloper musi usunąć na swój koszt w ciągu 30 dni. Nie podpisuj protokołu w ciemno!</div>
    </div>

    <div class="cnt">
      <div class="price-banner">
        <div class="pb-left">
          <strong>Odbiór techniczny mieszkania lub domu</strong>
          <span>Pełne pomiary + wpis usterek do protokołu odbioru</span>
        </div>
        <div class="pb-right">600 zł</div>
      </div>

      <div class="checklist">
        <div class="c-h">Co sprawdzamy profesjonalnym sprzętem wg norm PN?</div>
        <ul>
          <li><strong>Tynki, wylewki i kąty:</strong> łata 2 m, laser krzyżowy, kątownik (piony, poziomy, dylatacje).</li>
          <li><strong>Okna, drzwi i balkony:</strong> rysy na szybach wg normy, uszczelki, regulacja, spadki.</li>
          <li><strong>Kamera termowizyjna i wilgotnościomierz:</strong> mostki termiczne, zawilgocenia, ogrzewanie podłogowe.</li>
          <li><strong>Instalacje i wentylacja:</strong> gniazda, rozdzielnica, ciąg wentylacyjny, metraż.</li>
          <li><strong>Rynek wtórny:</strong> ślady szkód górniczych, stan dachu (opcjonalnie dron 4K) i wycena ryzyka remontu.</li>
        </ul>
      </div>

      <div class="sche-box">
        <strong>Dodatkowo wykonujemy Świadectwa Charakterystyki Energetycznej (ŚCHE):</strong> wpis do Centralnego Rejestru MRiT <strong>nr 38909</strong> — do sprzedaży, wynajmu lub odbioru budowy.
      </div>

      <div class="ftr">
        <div>
          <div style="font-size:10px;font-weight:700;color:#fff;">mgr inż. Przemysław Rakotny · SLK/2122/OWOK/08</div>
          <div class="ftr-tel">tel. 690 029 414</div>
          <div class="ftr-sub">Zarezerwuj termin online: <strong>przeglady-domu.com/odbior-techniczny</strong><br/>Gliwice · Katowice · Zabrze · Tarnowskie Góry · Tychy · Rybnik</div>
        </div>
        <div style="text-align:center;">
          <div class="qr">${qrFlyerOdbior}</div>
          <div style="font-size:8px;color:#94a3b8;margin-top:2px;">Zeskanuj → Oferta</div>
        </div>
      </div>
    </div>
  </body></html>`;
  renderPdf(ulotkaOdbiorHtml, "ulotka-a5-odbior-deweloperski.pdf");

  // =========================================================================
  // 5. GRAFIKI SOCIAL MEDIA 1080×1080 (3 szt.) + GBP COVER 1200×675
  // =========================================================================
  function buildSocialSquare({ tag, title, accent, bullets, priceBig, priceLabel, footerNote }) {
    return `<!DOCTYPE html><html lang="pl"><head><meta charset="utf-8"><style>
      ${BASE_CSS}
      body { width: 1080px; height: 1080px; overflow: hidden; display: flex; flex-direction: column; color: #fff; padding: 64px; position: relative; }
      .glow { position: absolute; right: -120px; top: -120px; width: 520px; height: 520px; border-radius: 50%; background: radial-gradient(circle, rgba(234,88,12,0.28) 0%, rgba(15,23,42,0) 70%); pointer-events: none; }
      .top { display: flex; justify-content: space-between; align-items: center; position: relative; z-index: 2; }
      .brand { display: flex; align-items: center; gap: 18px; }
      .logo { width: 72px; height: 72px; background: #fff; border-radius: 18px; padding: 10px; display: flex; align-items: center; justify-content: center; }
      .logo img { width: 100%; height: 100%; object-fit: contain; }
      .domain { font-size: 30px; font-weight: 900; letter-spacing: -0.5px; }
      .sub-d { font-size: 16px; color: #fb923c; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase; margin-top: 2px; }
      .tag { background: rgba(234,88,12,0.2); border: 2px solid #ea580c; color: #fdba74; font-size: 20px; font-weight: 800; padding: 12px 24px; border-radius: 999px; text-transform: uppercase; letter-spacing: 0.8px; }

      .main { margin-top: 56px; flex: 1; display: flex; flex-direction: column; justify-content: center; position: relative; z-index: 2; }
      h1 { font-size: 64px; font-weight: 900; line-height: 1.1; letter-spacing: -1px; }
      h1 span { color: #fb923c; }
      .bullets { list-style: none; margin-top: 40px; display: flex; flex-direction: column; gap: 18px; font-size: 28px; color: #e2e8f0; font-weight: 600; }
      .bullets li { display: flex; align-items: center; gap: 16px; }
      .dot { width: 18px; height: 18px; border-radius: 50%; background: #ea580c; flex-shrink: 0; }

      .price-bar { margin-top: 44px; background: rgba(255,255,255,0.06); border: 2px solid rgba(251,146,60,0.45); border-radius: 24px; padding: 28px 36px; display: flex; align-items: center; justify-content: space-between; }
      .p-left { font-size: 26px; font-weight: 700; color: #f8fafc; line-height: 1.3; }
      .p-left small { display: block; font-size: 20px; color: #94a3b8; font-weight: 500; margin-top: 4px; }
      .p-val { font-size: 64px; font-weight: 900; color: #fb923c; white-space: nowrap; }

      .bottom { margin-top: 38px; padding-top: 28px; border-top: 1px solid rgba(255,255,255,0.14); display: flex; align-items: center; justify-content: space-between; position: relative; z-index: 2; }
      .eng { display: flex; align-items: center; gap: 18px; }
      .eng img { width: 76px; height: 76px; border-radius: 50%; object-fit: cover; border: 3px solid #ea580c; }
      .eng-t { font-size: 22px; font-weight: 800; }
      .eng-s { font-size: 17px; color: #94a3b8; margin-top: 3px; }
      .cta-tel { background: #ea580c; color: #fff; font-size: 32px; font-weight: 900; padding: 18px 32px; border-radius: 18px; letter-spacing: 0.5px; }
    </style></head><body class="dark-grid-bg">
      <div class="glow"></div>
      <div class="top">
        <div class="brand">
          <div class="logo"><img src="${LOGO_B64}" /></div>
          <div>
            <div class="domain">przeglady-domu.com</div>
            <div class="sub-d">Gliwice · Katowice · Cały Śląsk</div>
          </div>
        </div>
        <div class="tag">${tag}</div>
      </div>

      <div class="main">
        <h1>${title} <span>${accent}</span></h1>
        <ul class="bullets">
          ${bullets.map((b) => `<li><span class="dot"></span><span>${b}</span></li>`).join("")}
        </ul>
        <div class="price-bar">
          <div class="p-left">${priceLabel}</div>
          <div class="p-val">${priceBig}</div>
        </div>
      </div>

      <div class="bottom">
        <div class="eng">
          <img src="${AVATAR_B64}" />
          <div>
            <div class="eng-t">mgr inż. Przemysław Rakotny</div>
            <div class="eng-s">${footerNote}</div>
          </div>
        </div>
        <div class="cta-tel">☎ 690 029 414</div>
      </div>
    </body></html>`;
  }

  renderPng(
    buildSocialSquare({
      tag: "Art. 62 PB · Polisa OWU",
      title: "Ważny przegląd 5-letni domu",
      accent: "z protokołem w 3h",
      bullets: [
        "Budowlany + elektryczny SEP + gazowy w 1 wizycie",
        "100% honorowane przez ubezpieczycieli (PZU, Warta, Hestia)",
        "Termin nawet w 48h · płatność dopiero po kontroli",
      ],
      priceLabel: `Kompletny Pakiet 5-letni domu<small>Pojedynczo: budowlany 400 zł · elektr. 400 zł · gaz 250 zł</small>`,
      priceBig: "900 zł",
      footerNote: "Uprawnienia SLK/2122/OWOK/08 · Bez logowania",
    }),
    "social-1-pakiet-5letni-1080x1080.png",
    1080,
    1080
  );

  renderPng(
    buildSocialSquare({
      tag: "Deweloper & Rynek Wtórny",
      title: "Odbierasz mieszkanie",
      accent: "lub kupujesz dom?",
      bullets: [
        "Wykrywamy średnio 15–35 usterek wg Polskich Norm (PN)",
        "Laser, łata 2 m, wilgotnościomierz, termowizja i szkody górnicze",
        "Opcjonalnie Świadectwo Energetyczne (wpis ŚCHE nr 38909)",
      ],
      priceLabel: `Odbiór techniczny nieruchomości<small>Stała cena na Śląsku · wpis usterek do protokołu odbioru</small>`,
      priceBig: "600 zł",
      footerNote: "Uprawnienia SLK/2122/OWOK/08 · ŚCHE nr 38909",
    }),
    "social-2-odbior-deweloperski-1080x1080.png",
    1080,
    1080
  );

  renderPng(
    buildSocialSquare({
      tag: "Dron 4K & Termowizja",
      title: "Sprawdź dach i straty ciepła",
      accent: "bez rusztowań",
      bullets: [
        "Inspekcja dachów, kominów, obróbek i paneli fotowoltaicznych PV",
        "Wykrywanie mostków termicznych, przecieków i zawilgoceń",
        "Idealne przed zakupem domu, dla wspólnot lub po wichurze",
      ],
      priceLabel: `Inspekcje dronem i termowizją<small>Szybki dojazd na całym Śląsku · zdjęcia i raport PDF</small>`,
      priceBig: "48h",
      footerNote: "Uprawnienia SLK/2122/OWOK/08 · Cały Śląsk",
    }),
    "social-3-dron-termowizja-1080x1080.png",
    1080,
    1080
  );

  // GBP / Facebook Cover 1200x675
  const gbpCoverHtml = `<!DOCTYPE html><html lang="pl"><head><meta charset="utf-8"><style>
    ${BASE_CSS}
    body { width: 1200px; height: 675px; overflow: hidden; color: #fff; padding: 54px 64px; display: flex; flex-direction: column; justify-content: space-between; position: relative; border-bottom: 10px solid #ea580c; }
    .glow { position: absolute; right: -80px; top: -80px; width: 480px; height: 480px; border-radius: 50%; background: radial-gradient(circle, rgba(234,88,12,0.32) 0%, rgba(15,23,42,0) 70%); }
    .top { display: flex; justify-content: space-between; align-items: center; position: relative; z-index: 2; }
    .brand { display: flex; align-items: center; gap: 16px; }
    .logo { width: 66px; height: 66px; background: #fff; border-radius: 16px; padding: 9px; }
    .logo img { width: 100%; height: 100%; object-fit: contain; }
    .domain { font-size: 32px; font-weight: 900; }
    .badge { background: rgba(234,88,12,0.22); border: 2px solid #ea580c; color: #fdba74; font-size: 18px; font-weight: 800; padding: 10px 22px; border-radius: 999px; }

    .mid { display: grid; grid-template-columns: 1.35fr 0.65fr; gap: 36px; align-items: center; position: relative; z-index: 2; }
    h1 { font-size: 54px; font-weight: 900; line-height: 1.08; }
    h1 span { color: #fb923c; }
    .sub { font-size: 22px; color: #cbd5e1; margin-top: 16px; line-height: 1.45; }
    .card { background: rgba(255,255,255,0.06); border: 1.5px solid rgba(255,255,255,0.16); border-radius: 22px; padding: 26px; text-align: center; }
    .card img { width: 112px; height: 112px; border-radius: 50%; object-fit: cover; border: 4px solid #ea580c; margin-bottom: 12px; }
    .card .nm { font-size: 21px; font-weight: 800; }
    .card .cr { font-size: 15px; color: #fdba74; font-weight: 700; margin-top: 4px; }
    .card .cr2 { font-size: 14px; color: #cbd5e1; margin-top: 3px; }

    .bot { display: flex; justify-content: space-between; align-items: center; position: relative; z-index: 2; }
    .pills { display: flex; gap: 14px; }
    .p { background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.16); padding: 10px 18px; border-radius: 12px; font-size: 18px; font-weight: 700; }
    .p strong { color: #fb923c; }
    .tel { background: #ea580c; color: #fff; font-size: 30px; font-weight: 900; padding: 14px 28px; border-radius: 16px; }
  </style></head><body class="dark-grid-bg">
    <div class="glow"></div>
    <div class="top">
      <div class="brand">
        <div class="logo"><img src="${LOGO_B64}" /></div>
        <div class="domain">przeglady-domu.com</div>
      </div>
      <div class="badge">GLIWICE · KATOWICE · CAŁY ŚLĄSK</div>
    </div>
    <div class="mid">
      <div>
        <h1>Przeglądy Budowlane <span>&amp; Odbiory Techniczne</span></h1>
        <div class="sub">Roczne i 5-letnie kontrole (art. 62 PB) · Odbiory od dewelopera · Dron &amp; Termowizja · Świadectwa Energetyczne (ŚCHE)</div>
      </div>
      <div class="card">
        <img src="${AVATAR_B64}" />
        <div class="nm">mgr inż. Przemysław Rakotny</div>
        <div class="cr">SLK/2122/OWOK/08 (PIIB)</div>
        <div class="cr2">Rejestr ŚCHE nr 38909</div>
      </div>
    </div>
    <div class="bot">
      <div class="pills">
        <div class="p"><strong>3h</strong> Protokół PDF</div>
        <div class="p"><strong>900 zł</strong> Pakiet 5-letni</div>
        <div class="p"><strong>600 zł</strong> Odbiór</div>
      </div>
      <div class="tel">☎ 690 029 414</div>
    </div>
  </body></html>`;
  renderPng(gbpCoverHtml, "gbp-okladka-1200x675.png", 1200, 675);

  fs.rmSync(TMP_DIR, { recursive: true, force: true });
  console.log("\nALL MARKETING ASSETS GENERATED IN docs/materialy-reklamowe/");
})();
