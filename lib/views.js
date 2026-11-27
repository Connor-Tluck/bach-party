'use strict';
const fs = require('fs');
const path = require('path');

const IMG_DIR = path.join(__dirname, '..', 'public', 'images');
const CREDITS_FILE = path.join(__dirname, '..', 'data', 'photo-credits.json');
const EXTS = ['jpg', 'jpeg', 'webp', 'png'];

function esc(v) {
  return String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function safeUrl(u) {
  return /^https?:\/\//i.test(u || '') ? esc(u) : '';
}

function heroSrc(slug) {
  for (const ext of EXTS) {
    const f = `${slug}-hero.${ext}`;
    if (fs.existsSync(path.join(IMG_DIR, f))) return { src: `/images/${f}`, file: f, photo: true };
  }
  return { src: `/art/${slug}.svg`, file: '', photo: false };
}

function loadCredits() {
  try {
    return JSON.parse(fs.readFileSync(CREDITS_FILE, 'utf8'));
  } catch (e) {
    return {};
  }
}

const money = (n) => '$' + Number(n).toLocaleString('en-US');
const range = (t) => `${money(t.perPerson.low)}–${money(t.perPerson.high)}`;

function creditBlock(files) {
  const all = loadCredits();
  const seen = new Set();
  const rows = [];
  for (const f of files) {
    if (!f || seen.has(f)) continue;
    seen.add(f);
    const c = all[f];
    if (!c) continue;
    rows.push(`<li><a href="${safeUrl(c.source)}">${esc(c.title)}</a> — ${esc(c.author)}, ${esc(c.license)}</li>`);
  }
  if (!rows.length) return '';
  return `<details class="fold"><summary>Photo credits</summary><ul>${rows.join('')}</ul></details>`;
}

function layout({ title, body, trips = [], current = '', authed = true }) {
  const nav = authed
    ? `<nav class="nav" aria-label="Plans">
        <a href="/" class="${current === 'overview' ? 'active' : ''}">All</a>
        <div class="nav-trips">${trips
          .map((t) => `<a href="/trips/${esc(t.slug)}" class="${current === t.slug ? 'active' : ''}">${esc(t.short)}</a>`)
          .join('')}</div>
      </nav>
      <form method="post" action="/logout" class="logout"><button type="submit">Log out</button></form>`
    : '';
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>${esc(title)}</title>
<link rel="stylesheet" href="/css/styles.css">
</head>
<body class="${authed ? '' : 'login-page'}">
<header class="top"><a class="brand" href="/">Bachelor party</a>${nav}</header>
${body}
<footer class="foot"><p>Prices are planning ranges, not quotes. Check the listing before anyone pays a deposit.</p></footer>
<script src="/js/site.js" defer></script>
</body>
</html>`;
}

function loginPage({ error = '' } = {}) {
  const body = `<main class="login">
    <h1>Bachelor party</h1>
    <p>April 2–4, 2027. Enter the group password.</p>
    ${error ? `<p class="alert" role="alert">${esc(error)}</p>` : ''}
    <form method="post" action="/login" autocomplete="off">
      <label for="password">Password</label>
      <input id="password" name="password" type="password" required autofocus autocomplete="current-password">
      <button type="submit">Enter</button>
    </form>
  </main>`;
  return layout({ title: 'Log in · Bachelor party', body, authed: false });
}

function placeCard(p) {
  const url = safeUrl(p.url);
  const note = p.imageNote ? `<span class="note">${esc(p.imageNote)}</span>` : '';
  return `<a class="pcard" href="${url}" target="_blank" rel="noopener noreferrer">
    <div class="ph"><img src="/images/${esc(p.image)}" alt="${esc(p.name)}"></div>
    <div class="pb">
      <h3>${esc(p.name)}</h3>
      <p>${esc(p.line)}</p>
      ${note}
      <span class="go">Open site</span>
    </div>
  </a>`;
}

function placeRow(p) {
  return `<a class="prow" href="${safeUrl(p.url)}" target="_blank" rel="noopener noreferrer"><strong>${esc(p.name)}</strong><span>${esc(p.line)}</span><span class="go">View listing</span></a>`;
}

function stayCard(p) {
  const note = p.imageNote ? `<span class="note">${esc(p.imageNote)}</span>` : '';
  const img = p.image
    ? `<div class="ph"><img src="/images/${esc(p.image)}" alt="${esc(p.name)}"></div>`
    : '';
  return `<a class="scard" href="${safeUrl(p.url)}" target="_blank" rel="noopener noreferrer">
    ${img}
    <div class="pb">
      <h3>${esc(p.name)}</h3>
      <p>${esc(p.line)}</p>
      ${note}
      <span class="go">View listing</span>
    </div>
  </a>`;
}

function placesBlock(places, stayLead) {
  const titles = { Stay: 'Where to stay', Eat: 'Where to eat', Do: 'What to do' };
  return ['Stay', 'Eat', 'Do']
    .map((kind) => {
      const items = (places || []).filter((p) => p.kind === kind && safeUrl(p.url));
      if (!items.length) return '';
      if (kind === 'Stay') {
        return `<section class="block"><div class="wrap">
          <h2>${titles[kind]}</h2>
          ${stayLead ? `<p class="muted stay-lead">${esc(stayLead)}</p>` : ''}
          <div class="staygrid">${items.map(stayCard).join('')}</div>
        </div></section>`;
      }
      const photos = items.filter((p) => p.image);
      const links = items.filter((p) => !p.image);
      return `<section class="block"><div class="wrap">
        <h2>${titles[kind]}</h2>
        ${photos.length ? `<div class="pcards">${photos.map(placeCard).join('')}</div>` : ''}
        ${links.length ? `<div class="prows">${links.map(placeRow).join('')}</div>` : ''}
      </div></section>`;
    })
    .join('');
}

function overviewPage(site, trips) {
  const byslug = Object.fromEntries(trips.map((t) => [t.slug, t]));
  const ordered = site.tierOrder.map((s) => byslug[s]).filter(Boolean);
  const navTrips = [...trips].sort((a, b) => a.number - b.number);

  const cards = ordered
    .map((t) => {
      const h = heroSrc(t.slug);
      return `<a class="dcard" href="/trips/${esc(t.slug)}">
        <div class="ph"><img src="${esc(h.src)}" alt="${esc(t.heroCaption || t.name)}"></div>
        <div class="pb">
          <div class="row"><h3>${esc(t.name)}</h3><strong>${range(t)}</strong></div>
          <p>${esc(t.tagline)}</p>
          <span class="meta">${t.nights} nights · ${t.passport ? 'Passport' : 'No passport'}</span>
        </div>
      </a>`;
    })
    .join('');

  const compareRows = ordered
    .map(
      (t) =>
        `<tr><td><a href="/trips/${esc(t.slug)}">${esc(t.short)}</a></td><td class="num">${range(t)}</td><td>${t.nights}</td><td>${t.passport ? 'Yes' : 'No'}</td><td>${esc(t.bestFor)}</td></tr>`
    )
    .join('');

  const files = ordered.map((t) => heroSrc(t.slug).file);

  const body = `<main>
  <header class="pagehead wrap">
    <p class="date">${esc(site.dates)} · 6 people</p>
    <h1>Six ways to do it</h1>
    <p class="deck">${esc(site.intro)}</p>
  </header>
  <section class="block"><div class="wrap dcards">${cards}</div></section>
  <section class="block"><div class="wrap">
    <h2>Compare</h2>
    <div class="table-wrap"><table>
      <thead><tr><th>Plan</th><th>Per person</th><th>Nights</th><th>Passport</th><th>Best for</th></tr></thead>
      <tbody>${compareRows}</tbody>
    </table></div>
  </div></section>
  <section class="block"><div class="wrap">
    <h2>Still to decide</h2>
    <ul class="plain">${site.questions.map((q) => `<li>${esc(q)}</li>`).join('')}</ul>
  </div></section>
  <section class="block"><div class="wrap">
    <h2>Next</h2>
    <ul class="plain split">${site.nextSteps
      .map(([d, s]) => `<li><strong>${esc(d)}</strong><span>${esc(s)}</span></li>`)
      .join('')}</ul>
    <details class="fold"><summary>How the prices were built, and sources</summary>
      <p class="muted" style="margin:0.6rem 0">${esc(site.budgetNote)}</p>
      <p style="margin:0.6rem 0">${esc(site.vegas)}</p>
      <ul>${site.sources
        .map((s) => `<li><a href="${safeUrl(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a> — ${esc(s.note)}</li>`)
        .join('')}</ul>
    </details>
    ${creditBlock(files)}
  </div></section>
</main>`;
  return layout({ title: 'Bachelor party · Plans', body, trips: navTrips, current: 'overview' });
}

function tripPage(site, trips, t) {
  const sorted = site.tierOrder.map((s) => trips.find((x) => x.slug === s)).filter(Boolean);
  const idx = sorted.findIndex((x) => x.slug === t.slug);
  const prev = sorted[idx - 1];
  const next = sorted[idx + 1];
  const h = heroSrc(t.slug);
  const navTrips = [...trips].sort((a, b) => a.number - b.number);

  const costRows = t.costs
    .map((r) => `<tr><th scope="row">${esc(r[0])}</th><td>${esc(r[1])}</td><td class="num">${esc(r[2]) || '—'}</td></tr>`)
    .join('');

  const days = t.weekend
    .map((d) => `<div class="day"><strong>${esc(d.day)}</strong><span>${esc(d.plan)}</span></div>`)
    .join('');

  const files = [h.file, ...(t.places || []).map((p) => p.image)];

  const body = `<main>
  <p class="back wrap"><a href="/">All plans</a></p>
  <div class="heroimg">
    <img src="${esc(h.src)}" alt="${esc(t.heroCaption || t.name)}">
  </div>
  <header class="pagehead wrap">
    ${t.heroCaption ? `<p class="date">${esc(t.heroCaption)}</p>` : ''}
    <h1>${esc(t.name)}</h1>
    <p class="price">${range(t)} <span>per person</span></p>
    <p class="deck">${esc(t.summary)}</p>
    <ul class="facts">
      <li><span>Dates</span><strong>${esc(t.dates)}</strong></li>
      <li><span>Nights</span><strong>${t.nights}</strong></li>
      <li><span>Getting there</span><strong>${esc(t.flights)}</strong></li>
      <li><span>Passport</span><strong>${t.passport ? 'Required' : 'Not needed'}</strong></li>
    </ul>
  </header>

  ${placesBlock(t.places, t.stayLead)}

  <section class="block"><div class="wrap">
    <h2>The weekend</h2>
    <div class="days">${days}</div>
  </div></section>

  <section class="block"><div class="wrap">
    <h2>What it costs</h2>
    <p class="muted" style="margin-bottom:0.7rem">Per person, six people splitting lodging. Total ${esc(t.totalLabel)}.</p>
    <div class="table-wrap"><table>
      <thead><tr><th>Piece</th><th>Plan</th><th>Per person</th></tr></thead>
      <tbody>${costRows}<tr class="total"><th scope="row">Total</th><td></td><td class="num">${esc(t.totalLabel)}</td></tr></tbody>
    </table></div>
  </div></section>

  <section class="block"><div class="wrap">
    <h2>Before you book</h2>
    <ul class="plain">${t.watchOuts.map((w) => `<li>${esc(w)}</li>`).join('')}</ul>
    <details class="fold"><summary>Sources for this plan</summary>
      <ul>${t.sources
        .map((s) => `<li><a href="${safeUrl(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a></li>`)
        .join('')}</ul>
    </details>
    ${creditBlock(files)}
  </div></section>

  <nav class="pager wrap" aria-label="Other plans">
    ${prev ? `<a href="/trips/${esc(prev.slug)}"><span>Cheaper</span>${esc(prev.short)}</a>` : '<span></span>'}
    ${next ? `<a class="right" href="/trips/${esc(next.slug)}"><span>Pricier</span>${esc(next.short)}</a>` : ''}
  </nav>
</main>`;
  return layout({ title: `${t.name} · Bachelor party`, body, trips: navTrips, current: t.slug });
}

function notFoundPage(trips) {
  const body = `<main class="pagehead wrap"><h1>Not found</h1><p class="deck">That page doesn’t exist. <a href="/">Back to the plans</a>.</p></main>`;
  return layout({ title: 'Not found', body, trips: [...trips].sort((a, b) => a.number - b.number) });
}

module.exports = { loginPage, overviewPage, tripPage, notFoundPage };
