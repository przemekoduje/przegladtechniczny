#!/usr/bin/env node
/**
 * Automatyczna codzienna publikacja kolejnego szkicu serii „Kupujesz dom? Część X/15”
 * z kolekcji Firestore `pending_posts` -> `posts`, aktualizacja nawigacji serii,
 * regeneracja sitemap.xml + prerender + deploy Firebase Hosting + audyt SEO + push Git + e-mail.
 *
 * Użycie:
 *   node scripts/publish-next-series-draft.js --dry-run
 *   node scripts/publish-next-series-draft.js
 */

const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync, execSync } = require("child_process");
const deburr = require("lodash/deburr");
const dotenv = require("dotenv");
const { google } = require("googleapis");
const nodemailer = require(path.join(__dirname, "../functions/node_modules/nodemailer"));

const ROOT_DIR = path.join(__dirname, "..");
const ENV_PATH = path.join(ROOT_DIR, "functions/.env");
const ADC_FILE = path.join(os.homedir(), ".config/gcloud/application_default_credentials.json");
const STATE_FILE = path.join(ROOT_DIR, "reports/series-publisher-state.json");
const PLIST_PATH = path.join(os.homedir(), "Library/LaunchAgents/com.przegladydomu.daily-series-publisher.plist");
const PROJECT = "przegladtechniczny-6b336";
const FS_BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;
const DOMAIN = "https://przeglady-domu.com";

const DRY_RUN = process.argv.includes("--dry-run");
const FORCE = process.argv.includes("--force");

if (fs.existsSync(ENV_PATH)) {
  dotenv.config({ path: ENV_PATH });
}

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "przemek.rakotny@gmail.com";
const BOT_EMAIL = process.env.BOT_EMAIL || ADMIN_EMAIL;
const GMAIL_APP_PASSWORD = process.env.GMAIL_APP_PASSWORD;

function getTodayWarsaw() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Warsaw",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const y = parts.find((p) => p.type === "year").value;
  const m = parts.find((p) => p.type === "month").value;
  const d = parts.find((p) => p.type === "day").value;
  return `${y}-${m}-${d}`;
}

function createSlug(title) {
  return deburr(title || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/gi, "")
    .replace(/\s+/g, "-");
}

function extractPartNumber(title) {
  const m = String(title || "").match(/Cz(?:ę|e)ść\s+(\d+)\s*\/\s*15/i);
  return m ? parseInt(m[1], 10) : null;
}

function toFsFields(obj) {
  const fields = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null) continue;
    if (k === "publishedAt" || k === "createdAt") {
      fields[k] = { timestampValue: v };
    } else if (Array.isArray(v)) {
      fields[k] = { arrayValue: { values: v.map((s) => ({ stringValue: String(s) })) } };
    } else if (typeof v === "string") {
      fields[k] = { stringValue: v };
    }
  }
  return fields;
}

function fromFsDoc(doc) {
  const f = doc.fields || {};
  return {
    id: doc.name.split("/").pop(),
    title: f.title?.stringValue || "",
    content: f.content?.stringValue || "",
    content2: f.content2?.stringValue || "",
    src: f.src?.stringValue || "",
    date: f.date?.stringValue || "",
    categories: (f.categories?.arrayValue?.values || []).map((v) => v.stringValue).filter(Boolean),
    tags: (f.tags?.arrayValue?.values || []).map((v) => v.stringValue).filter(Boolean),
  };
}

async function getAccessToken() {
  if (!fs.existsSync(ADC_FILE)) {
    throw new Error(`Brak pliku ADC: ${ADC_FILE}`);
  }
  const auth = new google.auth.GoogleAuth({
    scopes: ["https://www.googleapis.com/auth/datastore"],
  });
  const client = await auth.getClient();
  const tokenRes = await client.getAccessToken();
  const token = typeof tokenRes === "string" ? tokenRes : tokenRes?.token;
  if (!token) throw new Error("Nie udało się pobrać tokenu OAuth z ADC");
  return token;
}

function readState() {
  try {
    if (fs.existsSync(STATE_FILE)) {
      return JSON.parse(fs.readFileSync(STATE_FILE, "utf8"));
    }
  } catch (_) {}
  return { history: [] };
}

function saveState(state) {
  fs.mkdirSync(path.dirname(STATE_FILE), { recursive: true });
  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2));
}

function unloadLaunchAgentIfExists() {
  if (!fs.existsSync(PLIST_PATH)) return;
  try {
    const uid = process.getuid();
    execFileSync("launchctl", ["bootout", `gui/${uid}`, PLIST_PATH], { stdio: "ignore" });
    console.log("Odłączono LaunchAgent (wszystkie części serii opublikowane).");
  } catch (_) {
    // already unloaded
  }
}

function buildSeriesNavHtml(publishedSeriesPosts) {
  const sorted = [...publishedSeriesPosts].sort((a, b) => a.part - b.part);
  const itemsHtml = sorted
    .map((p) => {
      const cleanLabel = p.title.replace(/^Kupujesz dom\?\s*/i, "");
      return `  <li><a href="/blog/${createSlug(p.title)}">${cleanLabel}</a></li>`;
    })
    .join("\n");

  return [
    `<hr />`,
    `<h3>Seria „Kupujesz dom? 15 rzeczy przed zakupem” – nawigacja</h3>`,
    `<ul>`,
    itemsHtml,
    `</ul>`,
    `<p><strong>Chcesz bezpiecznie kupić dom lub mieszkanie na Śląsku?</strong> Zamów niezależny <a href="/odbior-techniczny">odbiór techniczny nieruchomości (600 zł)</a> — wykonujemy również <a href="/odbior-techniczny">Świadectwa Charakterystyki Energetycznej (wpis ŚCHE nr 38909)</a>. Podpisany protokół PDF otrzymasz na e-mail nawet w 3 godziny.</p>`,
    `<p><a href="/form" class="main_button">Umów odbiór techniczny lub ŚCHE</a></p>`,
  ].join("\n");
}

function attachSeriesNav(content2, navHtml) {
  let base = content2 || "";
  const navMarker = `<hr />\n<h3>Seria „Kupujesz dom? 15 rzeczy przed zakupem” – nawigacja</h3>`;
  const ctaMarker = `<hr />\n<p><strong>Chcesz bezpiecznie kupić dom lub mieszkanie na Śląsku?</strong>`;
  const idxNav = base.indexOf(navMarker);
  const idxCta = base.indexOf(ctaMarker);
  if (idxNav !== -1) {
    base = base.slice(0, idxNav).trim();
  } else if (idxCta !== -1) {
    base = base.slice(0, idxCta).trim();
  }
  return `${base}\n${navHtml}`;
}

async function sendConfirmationEmail({ post, liveUrl, remainingCount, auditSummary, gitSummary }) {
  if (!GMAIL_APP_PASSWORD) {
    console.log("Brak GMAIL_APP_PASSWORD — pomijam wysyłkę e-maila.");
    return;
  }
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user: BOT_EMAIL, pass: GMAIL_APP_PASSWORD },
  });

  const subject = `✅ Opublikowano automatycznie: ${post.title}`;
  const html = `
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:640px;margin:0 auto;color:#0f172a;line-height:1.6;">
      <div style="background:#0f172a;color:#fff;padding:18px 22px;border-radius:12px 12px 0 0;">
        <div style="font-size:12px;color:#fb923c;font-weight:700;letter-spacing:.5px;text-transform:uppercase;">Przeglądy Domu · Auto-Publikacja Bloga</div>
        <h2 style="margin:6px 0 0;font-size:18px;">Opublikowano kolejną część serii</h2>
      </div>
      <div style="border:1px solid #e2e8f0;border-top:none;padding:20px 22px;border-radius:0 0 12px 12px;background:#fff;">
        <p style="margin-top:0;"><strong>Tytuł:</strong> ${post.title}</p>
        <p><strong>Adres na produkcji:</strong><br/><a href="${liveUrl}" style="color:#ea580c;font-weight:600;">${liveUrl}</a></p>
        <p><strong>Wykonane kroki:</strong></p>
        <ul>
          <li>Przeniesiono szkic z <code>pending_posts</code> do <code>posts</code> z datą <strong>${post.date}</strong></li>
          <li>Zaktualizowano wspólną nawigację serii we wszystkich opublikowanych odcinkach</li>
          <li>Przebudowano <code>sitemap.xml</code>, prerender HTML i wdrożono na Firebase Hosting</li>
          <li>Audyt SEO: <strong>${auditSummary}</strong></li>
          <li>Git: ${gitSummary}</li>
        </ul>
        <p style="margin-bottom:0;color:#475569;font-size:13px;">
          ${remainingCount > 0 ? `Pozostało w kolejce do publikacji: <strong>${remainingCount}</strong> ${remainingCount === 1 ? "odcinek" : "odcinki"} (kolejny jutro o 09:00).` : "<strong>Seria 15/15 została w całości opublikowana!</strong> Automatyczny harmonogram został wyłączony."}
        </p>
      </div>
    </div>
  `;

  const info = await transporter.sendMail({
    from: `"Przeglądy Domu Auto-Blog" <${BOT_EMAIL}>`,
    to: ADMIN_EMAIL,
    subject,
    html,
  });
  console.log("Wysłano e-mail potwierdzający:", info.messageId);
}

(async () => {
  const today = getTodayWarsaw();
  const state = readState();

  if (!DRY_RUN && !FORCE && state.lastPublishedDate === today) {
    console.log(`[${today}] Dzisiejszy odcinek (${state.lastPublishedTitle}) został już opublikowany — pomijam.`);
    process.exit(0);
  }

  const token = await getAccessToken();
  const headers = {
    Authorization: `Bearer ${token}`,
    "x-goog-user-project": PROJECT,
    "Content-Type": "application/json",
  };

  // 1. Fetch pending drafts
  const pendingRes = await fetch(`${FS_BASE}/pending_posts?pageSize=100`, { headers });
  if (!pendingRes.ok) throw new Error(`GET pending_posts failed: ${pendingRes.status}`);
  const pendingJson = await pendingRes.json();
  const seriesDrafts = (pendingJson.documents || [])
    .map(fromFsDoc)
    .map((d) => ({ ...d, part: extractPartNumber(d.title) }))
    .filter((d) => d.part !== null && /^Kupujesz dom\?/i.test(d.title))
    .sort((a, b) => a.part - b.part);

  if (seriesDrafts.length === 0) {
    console.log(`[${today}] Brak oczekujących szkiców serii „Kupujesz dom?” w pending_posts.`);
    if (!DRY_RUN) unloadLaunchAgentIfExists();
    process.exit(0);
  }

  const nextDraft = seriesDrafts[0];
  const remainingAfter = seriesDrafts.length - 1;
  const slug = createSlug(nextDraft.title);
  const liveUrl = `${DOMAIN}/blog/${slug}`;

  console.log(`[${today}] Następny do publikacji: Cz. ${nextDraft.part}/15 -> ${nextDraft.title}`);
  console.log(`  Docelowy URL: ${liveUrl}`);
  console.log(`  Pozostanie w kolejce po publikacji: ${remainingAfter}`);

  if (DRY_RUN) {
    console.log("[DRY-RUN] Nie wprowadzono żadnych zmian.");
    process.exit(0);
  }

  // 2. Fetch existing published posts to build updated series nav
  const postsRes = await fetch(`${FS_BASE}/posts?pageSize=100`, { headers });
  if (!postsRes.ok) throw new Error(`GET posts failed: ${postsRes.status}`);
  const postsJson = await postsRes.json();
  const existingSeriesPosts = (postsJson.documents || [])
    .map(fromFsDoc)
    .map((p) => ({ ...p, part: extractPartNumber(p.title) }))
    .filter((p) => p.part !== null && /^Kupujesz dom\?/i.test(p.title));

  // Guard: avoid publishing duplicate part number
  if (existingSeriesPosts.some((p) => p.part === nextDraft.part)) {
    console.log(`Część ${nextDraft.part}/15 już istnieje w posts — usuwam duplikat z pending_posts i kończę.`);
    await fetch(`${FS_BASE}/pending_posts/${nextDraft.id}`, { method: "DELETE", headers });
    process.exit(0);
  }

  const allSeriesAfter = [...existingSeriesPosts, { ...nextDraft, date: today }];
  const updatedNavHtml = buildSeriesNavHtml(allSeriesAfter);

  // If publishing Cz. 15/15, linkify Cz. 10..14 items inside the checklist as well!
  let newContent2 = nextDraft.content2;
  if (nextDraft.part === 15) {
    for (const p of allSeriesAfter) {
      if (p.part >= 10 && p.part <= 14) {
        const re = new RegExp(`—\\s*Cz\\.\\s*${p.part}\\/15`, "g");
        newContent2 = newContent2.replace(
          re,
          `— <a href="/blog/${createSlug(p.title)}">Cz. ${p.part}/15</a>`
        );
      }
    }
  }
  newContent2 = attachSeriesNav(newContent2, updatedNavHtml);

  // 3. Create published post in `posts`
  const nowIso = new Date().toISOString();
  const createRes = await fetch(`${FS_BASE}/posts`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      fields: toFsFields({
        title: nextDraft.title,
        content: nextDraft.content,
        content2: newContent2,
        src: nextDraft.src,
        categories: nextDraft.categories,
        tags: nextDraft.tags,
        date: today,
        status: "published",
        publishedAt: nowIso,
      }),
    }),
  });
  if (!createRes.ok) throw new Error(`POST posts failed: ${createRes.status} ${await createRes.text()}`);
  const createdPost = await createRes.json();
  const newPostId = createdPost.name.split("/").pop();
  console.log(`Opublikowano w posts: ${newPostId}`);

  // 4. Delete draft from `pending_posts`
  const delRes = await fetch(`${FS_BASE}/pending_posts/${nextDraft.id}`, { method: "DELETE", headers });
  if (!delRes.ok) console.warn(`Warn: nie udało się usunąć szkicu ${nextDraft.id}: ${delRes.status}`);

  // 5. Update series nav on all earlier published parts
  for (const p of existingSeriesPosts) {
    const patchedBody = attachSeriesNav(p.content2, updatedNavHtml);
    const patchRes = await fetch(`${FS_BASE}/posts/${p.id}?updateMask.fieldPaths=content2`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({ fields: toFsFields({ content2: patchedBody }) }),
    });
    if (!patchRes.ok) console.warn(`Warn: aktualizacja nawigacji dla ${p.id} nie powiodła się.`);
  }
  console.log(`Zaktualizowano nawigację serii w ${existingSeriesPosts.length} wcześniejszych odcinkach.`);

  // 6. Build (sitemap + mobile + CRA + prerender) & deploy to Firebase Hosting
  const envWithPath = {
    ...process.env,
    PATH: `/Users/przemyslawrakotny/node-env/bin:/usr/local/bin:/usr/bin:/bin:${process.env.PATH || ""}`,
  };
  console.log("Uruchamiam npm run build...");
  execSync("npm run build", { cwd: ROOT_DIR, env: envWithPath, stdio: "inherit" });

  console.log("Wdrażam na Firebase Hosting...");
  execSync("firebase deploy --only hosting", { cwd: ROOT_DIR, env: envWithPath, stdio: "inherit" });

  // 7. Run SEO audit
  let auditSummary = "sprawdzono";
  try {
    const auditOut = execSync("npm run seo:audit", { cwd: ROOT_DIR, env: envWithPath, encoding: "utf8" });
    const mOk = auditOut.match(/OK:\s+(\d+)/);
    const mWarn = auditOut.match(/WARN:\s+(\d+)/);
    const mFail = auditOut.match(/FAIL:\s+(\d+)/);
    auditSummary = `${mOk ? mOk[1] : "?"} OK / ${mWarn ? mWarn[1] : "?"} WARN / ${mFail ? mFail[1] : "?"} FAIL`;
  } catch (err) {
    auditSummary = `uwaga (kod wyjścia != 0): ${err.message}`;
  }

  // 8. Commit & push sitemap.xml to origin/main
  let gitSummary = "brak zmian w repo";
  try {
    const diff = execSync("git status --porcelain public/sitemap.xml", { cwd: ROOT_DIR, env: envWithPath, encoding: "utf8" }).trim();
    if (diff) {
      execSync("git add public/sitemap.xml", { cwd: ROOT_DIR, env: envWithPath });
      execFileSync(
        "git",
        ["commit", "-m", `content(blog): auto-publish Kupujesz dom Cz. ${nextDraft.part}/15`],
        { cwd: ROOT_DIR, env: envWithPath }
      );
      execSync("git push origin main", { cwd: ROOT_DIR, env: envWithPath });
      gitSummary = `wypchnięto aktualizację sitemap.xml do origin/main`;
    }
  } catch (err) {
    gitSummary = `błąd pusha (strona już wdrożona): ${err.message}`;
  }

  // 9. Update state file
  state.lastPublishedDate = today;
  state.lastPublishedPart = nextDraft.part;
  state.lastPublishedTitle = nextDraft.title;
  state.lastPublishedUrl = liveUrl;
  state.history = state.history || [];
  state.history.push({ date: today, part: nextDraft.part, id: newPostId, url: liveUrl });
  saveState(state);

  // 10. Send email notification
  await sendConfirmationEmail({
    post: { ...nextDraft, date: today },
    liveUrl,
    remainingCount: remainingAfter,
    auditSummary,
    gitSummary,
  });

  // 11. Self-disable LaunchAgent when queue is empty
  if (remainingAfter === 0) {
    unloadLaunchAgentIfExists();
  }

  console.log(`GOTOWE! Opublikowano Cz. ${nextDraft.part}/15: ${liveUrl}`);
})();
