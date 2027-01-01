#!/usr/bin/env node
/**
 * Cotygodniowy raport SEO & GA4 wysyłany e-mailem do administratora (przemek.rakotny@gmail.com).
 * Uruchamiany automatycznie przez macOS LaunchAgent (co poniedziałek o 08:00) lub ręcznie:
 *   npm run report:email
 *   node scripts/send-weekly-marketing-email.js --dry-run
 */

const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const dotenv = require("dotenv");
const nodemailer = require(path.join(__dirname, "../functions/node_modules/nodemailer"));

const ROOT_DIR = path.join(__dirname, "..");
const ENV_PATH = path.join(ROOT_DIR, "functions/.env");
const NODE_BIN = process.execPath;
const DRY_RUN = process.argv.includes("--dry-run");

if (fs.existsSync(ENV_PATH)) {
  dotenv.config({ path: ENV_PATH });
}

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "przemek.rakotny@gmail.com";
const BOT_EMAIL = process.env.BOT_EMAIL || ADMIN_EMAIL;
const GMAIL_APP_PASSWORD = process.env.GMAIL_APP_PASSWORD;

function runScript(scriptRelPath, args = []) {
  try {
    const out = execFileSync(NODE_BIN, [path.join(ROOT_DIR, scriptRelPath), ...args], {
      cwd: ROOT_DIR,
      encoding: "utf8",
      timeout: 90000,
    });
    return { ok: true, output: out.trim() };
  } catch (err) {
    return {
      ok: false,
      output: ((err.stdout || "") + "\n" + (err.stderr || err.message || "")).trim(),
    };
  }
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function markdownToSimpleHtml(md) {
  const lines = md.split("\n");
  const out = [];
  let inTable = false;
  let inList = false;

  const closeBlocks = () => {
    if (inTable) {
      out.push("</tbody></table>");
      inTable = false;
    }
    if (inList) {
      out.push("</ul>");
      inList = false;
    }
  };

  const formatInline = (text) =>
    escapeHtml(text)
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/`([^`]+)`/g, '<code style="background:#f1f5f9;padding:1px 5px;border-radius:4px;font-size:12px;">$1</code>');

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith("Zapisano raport do:")) {
      closeBlocks();
      continue;
    }
    if (line.startsWith("# ")) {
      closeBlocks();
      out.push(`<h2 style="margin:18px 0 8px;font-size:18px;color:#0f172a;">${formatInline(line.slice(2))}</h2>`);
    } else if (line.startsWith("## ")) {
      closeBlocks();
      out.push(`<h3 style="margin:18px 0 8px;font-size:15px;color:#ea580c;border-bottom:1px solid #e2e8f0;padding-bottom:4px;">${formatInline(line.slice(3))}</h3>`);
    } else if (line.startsWith("### ")) {
      closeBlocks();
      out.push(`<h4 style="margin:14px 0 6px;font-size:13.5px;color:#1e293b;">${formatInline(line.slice(4))}</h4>`);
    } else if (line.startsWith("|")) {
      if (inList) {
        out.push("</ul>");
        inList = false;
      }
      if (/^\|[\s-:|]+\|$/.test(line)) continue;
      const cells = line
        .slice(1, -1)
        .split("|")
        .map((c) => c.trim());
      if (!inTable) {
        inTable = true;
        out.push('<table style="width:100%;border-collapse:collapse;font-size:12.5px;margin:6px 0 12px;"><thead><tr style="background:#f8fafc;">');
        cells.forEach((c) => {
          out.push(`<th style="text-align:left;padding:6px 8px;border:1px solid #e2e8f0;color:#334155;">${formatInline(c)}</th>`);
        });
        out.push("</tr></thead><tbody>");
      } else {
        out.push("<tr>");
        cells.forEach((c) => {
          out.push(`<td style="padding:6px 8px;border:1px solid #e2e8f0;color:#0f172a;">${formatInline(c)}</td>`);
        });
        out.push("</tr>");
      }
    } else if (line.startsWith("- ")) {
      if (inTable) {
        out.push("</tbody></table>");
        inTable = false;
      }
      if (!inList) {
        inList = true;
        out.push('<ul style="margin:4px 0 10px;padding-left:20px;font-size:13px;line-height:1.55;color:#1e293b;">');
      }
      out.push(`<li style="margin-bottom:4px;">${formatInline(line.slice(2))}</li>`);
    } else {
      closeBlocks();
      out.push(`<p style="margin:6px 0;font-size:13px;color:#334155;">${formatInline(line)}</p>`);
    }
  }

  closeBlocks();
  return out.join("\n");
}

function summarizeSeoAudit(auditOutput) {
  const okMatch = auditOutput.match(/OK:\s+(\d+)/);
  const warnMatch = auditOutput.match(/WARN:\s+(\d+)/);
  const failMatch = auditOutput.match(/FAIL:\s+(\d+)/);
  const ok = okMatch ? Number(okMatch[1]) : 0;
  const warn = warnMatch ? Number(warnMatch[1]) : 0;
  const fail = failMatch ? Number(failMatch[1]) : 0;
  const badgeColor = fail > 0 ? "#dc2626" : warn > 0 ? "#d97706" : "#15803d";
  const badgeBg = fail > 0 ? "#fef2f2" : warn > 0 ? "#fffbeb" : "#f0fdf4";
  return {
    ok,
    warn,
    fail,
    html: `<div style="padding:12px 14px;border-radius:10px;background:${badgeBg};border:1px solid ${badgeColor}33;margin:10px 0 16px;">
      <strong style="color:${badgeColor};font-size:14px;">Audyt techniczny SEO (produkcja): ${ok} OK · ${warn} WARN · ${fail} FAIL</strong>
      <div style="font-size:12px;color:#475569;margin-top:4px;">Sprawdzono robots.txt, sitemap.xml (wszystkie kody HTTP 200), canonicale, JSON-LD oraz wersję mobilną /m/.</div>
    </div>`,
    text: `Audyt techniczny SEO: ${ok} OK, ${warn} WARN, ${fail} FAIL`,
  };
}

async function main() {
  const today = new Date().toISOString().slice(0, 10);
  console.log(`[${new Date().toISOString()}] Generuję cotygodniowy raport SEO & GA4 (${today})...`);

  const rep7 = runScript("scripts/analytics-report.js", ["--days=7"]);
  const rep28 = runScript("scripts/analytics-report.js", ["--days=28"]);
  const seoAudit = runScript("scripts/seo-audit.js");

  const seoSummary = summarizeSeoAudit(seoAudit.output);

  const htmlBody = `
  <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:720px;margin:0 auto;padding:20px;background:#f8fafc;color:#0f172a;">
    <div style="background:#0f172a;color:#ffffff;padding:20px 24px;border-radius:14px 14px 0 0;">
      <div style="font-size:11px;letter-spacing:1px;text-transform:uppercase;color:#fb923c;font-weight:700;">Przeglądy Domu • Automatyczny Raport</div>
      <h1 style="margin:6px 0 4px;font-size:20px;line-height:1.25;">Cotygodniowy raport SEO &amp; GA4 (${today})</h1>
      <div style="font-size:12.5px;color:#cbd5e1;">przeglady-domu.com — Google Analytics 4 (7 i 28 dni), Google Search Console oraz audyt techniczny SEO</div>
    </div>

    <div style="background:#ffffff;padding:20px 24px;border:1px solid #e2e8f0;border-top:none;border-radius:0 0 14px 14px;">
      ${seoSummary.html}

      <div style="margin-top:14px;padding:14px 16px;background:#fff7ed;border:1px solid #fed7aa;border-radius:10px;">
        <strong style="color:#9a3412;font-size:14px;">Podsumowanie ostatnich 7 dni (GA4 + GSC)</strong>
        ${markdownToSimpleHtml(rep7.output)}
      </div>

      <div style="margin-top:20px;">
        ${markdownToSimpleHtml(rep28.output)}
      </div>

      <div style="margin-top:24px;padding-top:16px;border-top:1px solid #e2e8f0;text-align:center;">
        <a href="https://przeglady-domu.com/admin" style="display:inline-block;background:#ea580c;color:#ffffff;padding:10px 16px;border-radius:8px;text-decoration:none;font-weight:700;font-size:13px;margin:4px;">Panel Admina</a>
        <a href="https://analytics.google.com/" style="display:inline-block;background:#0f172a;color:#ffffff;padding:10px 16px;border-radius:8px;text-decoration:none;font-weight:700;font-size:13px;margin:4px;">Otwórz GA4</a>
        <a href="https://search.google.com/search-console?resource_id=https%3A%2F%2Fprzeglady-domu.com%2F" style="display:inline-block;background:#1e40af;color:#ffffff;padding:10px 16px;border-radius:8px;text-decoration:none;font-weight:700;font-size:13px;margin:4px;">Otwórz GSC</a>
      </div>
    </div>
  </div>`;

  const plainText = [
    `Cotygodniowy raport SEO & GA4 — przeglady-domu.com (${today})`,
    "",
    seoSummary.text,
    "",
    "=== OSTATNIE 7 DNI ===",
    rep7.output,
    "",
    "=== OSTATNIE 28 DNI ===",
    rep28.output,
  ].join("\n");

  if (DRY_RUN) {
    console.log("DRY RUN OK — subject:", `📊 Raport SEO & GA4 – przeglady-domu.com (${today})`);
    console.log(seoSummary.text);
    return;
  }

  if (!GMAIL_APP_PASSWORD) {
    throw new Error("Brak GMAIL_APP_PASSWORD w functions/.env — nie można wysłać e-maila.");
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: BOT_EMAIL,
      pass: GMAIL_APP_PASSWORD,
    },
  });

  const info = await transporter.sendMail({
    from: `"Przeglądy Domu – Raport SEO" <${BOT_EMAIL}>`,
    to: ADMIN_EMAIL,
    subject: `📊 Cotygodniowy raport SEO & GA4 – przeglady-domu.com (${today})`,
    text: plainText,
    html: htmlBody,
  });

  console.log(`Wysłano raport e-mailem na ${ADMIN_EMAIL} (messageId: ${info.messageId})`);
}

main().catch((err) => {
  console.error("Błąd wysyłki cotygodniowego raportu:", err.message || err);
  process.exit(1);
});
