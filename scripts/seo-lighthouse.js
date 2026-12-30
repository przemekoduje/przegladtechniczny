#!/usr/bin/env node
/**
 * Uruchamia Google Lighthouse (SEO, Performance, Accessibility, Best Practices + Core Web Vitals)
 * dla wskazanej strony przeglady-domu.com i zapisuje raporty HTML + JSON w reports/seo/.
 *
 * Użycie:
 *   npm run seo:lighthouse
 *   node scripts/seo-lighthouse.js --url=https://przeglady-domu.com/przeglad-budowlany --preset=desktop
 */

const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const args = process.argv.slice(2);
const urlArg = args.find((a) => a.startsWith("--url="));
const presetArg = args.find((a) => a.startsWith("--preset="));

const TARGET_URL = urlArg ? urlArg.split("=")[1] : "https://przeglady-domu.com/";
const PRESET = presetArg ? presetArg.split("=")[1] : "mobile"; // mobile | desktop
const REPORTS_DIR = path.join(__dirname, "../reports/seo");

fs.mkdirSync(REPORTS_DIR, { recursive: true });

const safeSlug = TARGET_URL.replace(/^https?:\/\//, "").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "");
const baseName = `lighthouse-${safeSlug}-${PRESET}`;
const outputBase = path.join(REPORTS_DIR, baseName);

const lhBin = path.join(
  __dirname,
  "../node_modules/.bin",
  process.platform === "win32" ? "lighthouse.cmd" : "lighthouse"
);

const lhArgs = [
  TARGET_URL,
  "--output=json",
  "--output=html",
  `--output-path=${outputBase}`,
  "--only-categories=performance,accessibility,best-practices,seo",
  '--chrome-flags=--headless=new --no-sandbox --disable-gpu',
  "--quiet",
];

if (PRESET === "desktop") {
  lhArgs.push("--preset=desktop");
}

console.log(`Uruchamiam Google Lighthouse (${PRESET}) dla: ${TARGET_URL} ...`);

try {
  execFileSync(lhBin, lhArgs, {
    stdio: "inherit",
    shell: process.platform === "win32",
  });
} catch (err) {
  console.error("Błąd uruchamiania Lighthouse:", err.message);
  process.exit(1);
}

const jsonPath = `${outputBase}.report.json`;
const htmlPath = `${outputBase}.report.html`;
const report = JSON.parse(fs.readFileSync(jsonPath, "utf8"));

const score = (cat) => Math.round((report.categories[cat]?.score || 0) * 100);
const auditVal = (id) => report.audits[id]?.displayValue || "n/a";

console.log(`\n=== WYNIKI LIGHTHOUSE (${PRESET.toUpperCase()}) — ${TARGET_URL} ===`);
console.log(`  SEO:            ${score("seo")} / 100`);
console.log(`  Performance:    ${score("performance")} / 100`);
console.log(`  Accessibility:  ${score("accessibility")} / 100`);
console.log(`  Best Practices: ${score("best-practices")} / 100`);
console.log("\n=== CORE WEB VITALS ===");
console.log(`  FCP:            ${auditVal("first-contentful-paint")}`);
console.log(`  LCP:            ${auditVal("largest-contentful-paint")}`);
console.log(`  TBT:            ${auditVal("total-blocking-time")}`);
console.log(`  CLS:            ${auditVal("cumulative-layout-shift")}`);
console.log(`  Speed Index:    ${auditVal("speed-index")}`);

// Wypisz niezdane audyty SEO (jeśli są)
const failedSeo = (report.categories.seo?.auditRefs || [])
  .map((ref) => report.audits[ref.id])
  .filter((a) => a && a.score !== null && a.score < 1);

if (failedSeo.length > 0) {
  console.log("\n=== DO POPRAWY W SEO ===");
  failedSeo.forEach((a) => console.log(`  - ${a.title} (${a.id})`));
} else {
  console.log("\n  Wszystkie audyty SEO zaliczone na 100%!");
}

// Wypisz top 5 możliwości przyspieszenia strony
const opportunities = Object.values(report.audits)
  .filter((a) => a.details?.type === "opportunity" && (a.details.overallSavingsMs || 0) > 100)
  .sort((a, b) => (b.details.overallSavingsMs || 0) - (a.details.overallSavingsMs || 0))
  .slice(0, 5);

if (opportunities.length > 0) {
  console.log("\n=== TOP MOŻLIWOŚCI OPTYMALIZACJI WYDAJNOŚCI ===");
  opportunities.forEach((a) => {
    console.log(`  - ${a.title}: oszczędność ~${Math.round(a.details.overallSavingsMs)} ms`);
  });
}

console.log(`\nRaport HTML: ${htmlPath}`);
console.log(`Raport JSON: ${jsonPath}`);
