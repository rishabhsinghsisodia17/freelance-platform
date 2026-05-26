// backend/src/services/jobFetcher.js
const pool = require("../config/db");

function extractTechStack(text = "") {
  const techs = [
    "React","Vue","Angular","Next.js","Nuxt","Svelte","TypeScript","JavaScript",
    "Node.js","Express","Python","Django","Flask","FastAPI","Ruby","Rails",
    "PHP","Laravel","Java","Spring","Go","Rust","MySQL","PostgreSQL","MongoDB",
    "Redis","GraphQL","Docker","Kubernetes","AWS","GCP","Azure","Firebase",
    "Tailwind","Flutter","React Native","Swift","Kotlin","WordPress","Shopify",
    "Figma","Webflow","HTML","CSS","Redux","Prisma","Supabase","Vite","OpenAI",
  ];
  const found = techs.filter(t => new RegExp(`\\b${t}\\b`, "i").test(text));
  return [...new Set(found)].slice(0, 6).join(", ");
}

function cleanHtml(html = "") {
  if (!html) return "";
  return html
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ").replace(/&quot;/g, '"').replace(/&#\d+;/g, "")
    .replace(/&[a-z]+;/gi, " ")
    .replace(/\s+/g, " ").trim();
}

function truncate(str = "", len = 350) {
  const clean = cleanHtml(str);
  return clean.length > len ? clean.slice(0, len) + "…" : clean;
}

function extractBudget(text = "") {
  const m = text.match(/\$[\d,]+(?:\s*[-–]\s*\$[\d,]+)?(?:\s*\/(?:hr|hour|month|yr|year))?/i);
  return m ? m[0] : "";
}

async function insertLead({ title, description, summary, budget, techStack, source, sourceURL }) {
  if (!title || !source) return false;
  title = cleanHtml(title).trim().slice(0, 255);
  if (!title) return false;

  // Clean summary — must be plain text, no HTML
  summary = cleanHtml(summary || description || "").slice(0, 400);
  description = cleanHtml(description || "").slice(0, 2000);

  const [dup] = await pool.query(
    "SELECT LeadID FROM Leads WHERE Title = ? AND Source = ?", [title, source]
  );
  if (dup.length > 0) return false;
  await pool.query(
    `INSERT INTO Leads (Title, Description, Summary, Budget, TechStack, Source, SourceURL) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [title, description, summary, budget || "", techStack || "", source, sourceURL || ""]
  );
  return true;
}

async function parseRSS(url, source, limit = 30) {
  const res = await fetch(url, {
    headers: {
      "User-Agent": "Mozilla/5.0 (compatible; RSS Reader)",
      "Accept": "application/rss+xml,application/xml,text/xml,*/*"
    },
    redirect: "follow",
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const xml = await res.text();
  const items = [];
  const itemRegex = /<item>([\s\S]*?)<\/item>/g;
  let match;
  while ((match = itemRegex.exec(xml)) !== null && items.length < limit) {
    const b = match[1];
    const title = cleanHtml(
      b.match(/<title[^>]*><!\[CDATA\[([\s\S]*?)\]\]><\/title>/)?.[1] ||
      b.match(/<title[^>]*>([\s\S]*?)<\/title>/)?.[1] || ""
    );
    const link = (
      b.match(/<link>(https?[^<]+)<\/link>/) ||
      b.match(/<link[^>]+href="(https?[^"]+)"/) ||
      b.match(/<guid[^>]*>(https?[^<]+)<\/guid>/)
    )?.[1]?.trim() || "";
    const rawDesc =
      b.match(/<description[^>]*><!\[CDATA\[([\s\S]*?)\]\]><\/description>/)?.[1] ||
      b.match(/<content:encoded><!\[CDATA\[([\s\S]*?)\]\]><\/content:encoded>/)?.[1] ||
      b.match(/<description[^>]*>([\s\S]*?)<\/description>/)?.[1] || "";
    const desc = cleanHtml(rawDesc);
    if (title && title.length > 3) items.push({ title, link, description: desc });
  }
  let inserted = 0;
  for (const item of items) {
    const combined = item.title + " " + item.description;
    const ok = await insertLead({
      title:       item.title,
      description: item.description,
      summary:     item.description.slice(0, 350),
      budget:      extractBudget(combined),
      techStack:   extractTechStack(combined),
      source,
      sourceURL:   item.link,
    });
    if (ok) inserted++;
  }
  return inserted;
}

// ── Source 1: Remotive ────────────────────────────────────────────────────────
async function fetchRemotive() {
  const cats = ["software-dev","design","marketing","writing","data","devops-sysadmin","product","finance"];
  let total = 0;
  for (const cat of cats) {
    try {
      const res = await fetch(`https://remotive.com/api/remote-jobs?category=${cat}&limit=30`);
      if (!res.ok) continue;
      const { jobs = [] } = await res.json();
      for (const job of jobs) {
        const desc = cleanHtml(job.description || "");
        const ok = await insertLead({
          title:       job.title,
          description: desc.slice(0, 2000),
          summary:     desc.slice(0, 350),
          budget:      job.salary || "",
          techStack:   extractTechStack((job.tags||[]).join(" ") + " " + job.title),
          source:      "Remotive",
          sourceURL:   job.url, // direct job URL
        });
        if (ok) total++;
      }
      await new Promise(r => setTimeout(r, 300));
    } catch (e) { console.error(`Remotive [${cat}]:`, e.message); }
  }
  console.log(`[JobFetcher] Remotive: +${total}`);
  return total;
}

// ── Source 2: Arbeitnow ───────────────────────────────────────────────────────
async function fetchArbeitnow() {
  let total = 0;
  for (let page = 1; page <= 5; page++) {
    try {
      const res = await fetch(`https://www.arbeitnow.com/api/job-board-api?page=${page}`);
      if (!res.ok) break;
      const { data = [] } = await res.json();
      if (!data.length) break;
      for (const job of data) {
        const desc = cleanHtml(job.description || "");
        const ok = await insertLead({
          title:       job.title,
          description: desc.slice(0, 2000),
          summary:     desc.slice(0, 350),
          budget:      "",
          techStack:   extractTechStack(`${job.title} ${(job.tags||[]).join(" ")}`),
          source:      "Arbeitnow",
          sourceURL:   job.url,
        });
        if (ok) total++;
      }
      await new Promise(r => setTimeout(r, 400));
    } catch (e) { break; }
  }
  console.log(`[JobFetcher] Arbeitnow: +${total}`);
  return total;
}

// ── Source 3: RemoteOK ────────────────────────────────────────────────────────
async function fetchRemoteOK() {
  let total = 0;
  try { total += await parseRSS("https://remoteok.com/remote-jobs.rss", "RemoteOK", 50); }
  catch (e) { console.error("RemoteOK:", e.message); }
  console.log(`[JobFetcher] RemoteOK: +${total}`);
  return total;
}

// ── Source 4: WeWorkRemotely ──────────────────────────────────────────────────
async function fetchWeWorkRemotely() {
  const feeds = [
    "https://weworkremotely.com/categories/remote-programming-jobs.rss",
    "https://weworkremotely.com/categories/remote-design-jobs.rss",
    "https://weworkremotely.com/remote-jobs.rss",
  ];
  let total = 0;
  for (const url of feeds) {
    try { total += await parseRSS(url, "WeWorkRemotely", 20); await new Promise(r => setTimeout(r, 500)); }
    catch (e) { console.error("WeWorkRemotely:", e.message); }
  }
  console.log(`[JobFetcher] WeWorkRemotely: +${total}`);
  return total;
}

// ── Source 5: Himalayas ───────────────────────────────────────────────────────
async function fetchHimalayas() {
  let total = 0;
  try {
    const res = await fetch("https://himalayas.app/jobs/api?limit=100", {
      headers: { "Accept": "application/json", "User-Agent": "Mozilla/5.0" }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const { jobs = [] } = await res.json();
    for (const job of jobs) {
      const desc = cleanHtml(job.descriptionHtml || job.description || "");
      const ok = await insertLead({
        title:       job.title,
        description: desc.slice(0, 2000),
        summary:     desc.slice(0, 350),
        budget:      job.salaryMax ? `$${job.salaryMax}` : "",
        techStack:   extractTechStack(`${job.title} ${(job.skills||[]).join(" ")}`),
        source:      "Himalayas",
        sourceURL:   `https://himalayas.app/jobs/${job.slug}`,
      });
      if (ok) total++;
    }
  } catch (e) { console.error("Himalayas:", e.message); }
  console.log(`[JobFetcher] Himalayas: +${total}`);
  return total;
}

// ── Source 6: Jobicy ──────────────────────────────────────────────────────────
async function fetchJobicy() {
  let total = 0;
  try {
    const res = await fetch("https://jobicy.com/api/v2/remote-jobs?count=50", {
      headers: { "User-Agent": "Mozilla/5.0", "Accept": "application/json" }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const { jobs = [] } = await res.json();
    for (const job of jobs) {
      const desc = cleanHtml(job.jobDescription || "");
      const ok = await insertLead({
        title:       job.jobTitle,
        description: desc.slice(0, 2000),
        summary:     cleanHtml(job.jobExcerpt || desc).slice(0, 350),
        budget:      job.annualSalaryMax ? `$${job.annualSalaryMax}` : "",
        techStack:   extractTechStack(`${job.jobTitle} ${job.jobIndustry||""}`),
        source:      "Jobicy",
        sourceURL:   job.url,
      });
      if (ok) total++;
    }
  } catch (e) { console.error("Jobicy:", e.message); }
  console.log(`[JobFetcher] Jobicy: +${total}`);
  return total;
}

// ── Source 7: Remote.co RSS ───────────────────────────────────────────────────
async function fetchRemoteCo() {
  let total = 0;
  try { total += await parseRSS("https://remote.co/remote-jobs/feed/", "Remote.co", 25); }
  catch (e) { console.error("Remote.co:", e.message); }
  console.log(`[JobFetcher] Remote.co: +${total}`);
  return total;
}

// ── Main ──────────────────────────────────────────────────────────────────────
async function fetchAllJobs() {
  console.log("\n[JobFetcher] ── Starting fetch ──");
  const results = await Promise.allSettled([
    fetchRemotive(),
    fetchArbeitnow(),
    fetchRemoteOK(),
    fetchWeWorkRemotely(),
    fetchHimalayas(),
    fetchJobicy(),
    fetchRemoteCo(),
  ]);
  const total = results.reduce((sum, r) => sum + (r.status === "fulfilled" ? r.value : 0), 0);
  console.log(`[JobFetcher] ── Done: ${total} new leads inserted ──\n`);
  return total;
}

function startScheduler() {
  fetchAllJobs();
  setInterval(fetchAllJobs, 6 * 60 * 60 * 1000);
  console.log("[JobFetcher] Scheduler started — runs every 6 hours");
}

module.exports = { fetchAllJobs, startScheduler };
