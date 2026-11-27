'use strict';
const path = require('path');
const fs = require('fs');
const express = require('express');
const auth = require('./lib/auth');
const art = require('./lib/art');
const views = require('./lib/views');

const PASSWORD = process.env.SITE_PASSWORD;
const SECRET = process.env.SESSION_SECRET;
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

if (!PASSWORD || !SECRET) {
  console.error('Missing SITE_PASSWORD or SESSION_SECRET. Copy .env.example to .env and set both, or set them in your host environment.');
  process.exit(1);
}
if (SECRET.length < 32) {
  console.error('SESSION_SECRET must be at least 32 characters. Generate one with: node -e "console.log(require(\'crypto\').randomBytes(32).toString(\'hex\'))"');
  process.exit(1);
}

const readJson = (f) => JSON.parse(fs.readFileSync(path.join(__dirname, 'data', f), 'utf8'));
// Re-read in dev so edits to data/*.json show up on refresh; cache in production.
let cache = null;
function content() {
  if (IS_PROD && cache) return cache;
  cache = { site: readJson('site.json'), trips: readJson('trips.json') };
  return cache;
}

const app = express();
app.disable('x-powered-by');
if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY) || 1);

app.use((req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'same-origin',
    'X-Robots-Tag': 'noindex, nofollow',
    'Content-Security-Policy': "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'"
  });
  next();
});
app.use(express.urlencoded({ extended: false, limit: '4kb' }));

function isAuthed(req) {
  const cookies = auth.parseCookies(req.headers.cookie);
  return auth.verifyToken(SECRET, cookies[auth.COOKIE]);
}

function setSession(res) {
  res.cookie(auth.COOKIE, auth.makeToken(SECRET), {
    httpOnly: true,
    sameSite: 'lax',
    secure: IS_PROD,
    maxAge: auth.MAX_AGE_MS,
    path: '/'
  });
}

// Public: login/logout and the stylesheet + script the login page needs.
app.get('/login', (req, res) => {
  if (isAuthed(req)) return res.redirect('/');
  res.set('Cache-Control', 'no-store').type('html').send(views.loginPage());
});

app.post('/login', (req, res) => {
  const ip = req.ip || 'unknown';
  res.set('Cache-Control', 'no-store');
  if (auth.throttled(ip)) {
    return res.status(429).type('html').send(views.loginPage({ error: 'Too many attempts. Try again in 15 minutes.' }));
  }
  const given = typeof req.body.password === 'string' ? req.body.password : '';
  if (given && auth.safeEqual(given, PASSWORD)) {
    auth.clearFails(ip);
    setSession(res);
    return res.redirect('/');
  }
  auth.recordFail(ip);
  setTimeout(() => res.status(401).type('html').send(views.loginPage({ error: 'That password is not right.' })), 400);
});

app.post('/logout', (req, res) => {
  res.clearCookie(auth.COOKIE, { path: '/' });
  res.redirect('/login');
});

app.use('/css', express.static(path.join(__dirname, 'public', 'css')));
app.use('/js', express.static(path.join(__dirname, 'public', 'js')));

// Original artwork is public so the login page can show it.
app.get('/art/:slug.svg', (req, res) => {
  const svg = art.render(req.params.slug);
  if (!svg) return res.status(404).end();
  res.set('Cache-Control', 'private, max-age=3600').type('image/svg+xml').send(svg);
});

// Everything below requires login.
app.use((req, res, next) => {
  if (isAuthed(req)) return next();
  if (req.method === 'GET' || req.method === 'HEAD') return res.redirect('/login');
  return res.status(401).end();
});

app.use('/images', express.static(path.join(__dirname, 'public', 'images'), { maxAge: '1h', index: false, dotfiles: 'ignore' }));

app.get('/', (req, res) => {
  const { site, trips } = content();
  res.set('Cache-Control', 'private, no-cache').type('html').send(views.overviewPage(site, trips));
});

app.get('/trips/:slug', (req, res) => {
  const { site, trips } = content();
  const t = trips.find((x) => x.slug === req.params.slug);
  if (!t) return res.status(404).type('html').send(views.notFoundPage(trips));
  res.set('Cache-Control', 'private, no-cache').type('html').send(views.tripPage(site, trips, t));
});

app.use((req, res) => res.status(404).type('html').send(views.notFoundPage(content().trips)));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).type('text').send('Something went wrong.');
});

app.listen(PORT, () => console.log(`Bachelor party site on http://localhost:${PORT}`));
