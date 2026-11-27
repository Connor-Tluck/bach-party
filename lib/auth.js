'use strict';
const crypto = require('crypto');

const COOKIE = 'bp_session';
const MAX_AGE_MS = 1000 * 60 * 60 * 24 * 14; // 14 days

function b64url(buf) {
  return Buffer.from(buf).toString('base64url');
}

function sign(secret, payload) {
  return crypto.createHmac('sha256', secret).update(payload).digest('base64url');
}

function safeEqual(a, b) {
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

function makeToken(secret) {
  const payload = b64url(JSON.stringify({ exp: Date.now() + MAX_AGE_MS, n: crypto.randomBytes(8).toString('hex') }));
  return `${payload}.${sign(secret, payload)}`;
}

function verifyToken(secret, token) {
  if (typeof token !== 'string') return false;
  const i = token.indexOf('.');
  if (i < 1) return false;
  const payload = token.slice(0, i);
  const sig = token.slice(i + 1);
  const expected = sign(secret, payload);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  try {
    const { exp } = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return typeof exp === 'number' && exp > Date.now();
  } catch {
    return false;
  }
}

function parseCookies(header) {
  const out = {};
  if (!header) return out;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx < 0) continue;
    out[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
  }
  return out;
}

// Simple in-memory throttle: 5 failed attempts per IP per 15 minutes.
const fails = new Map();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILS = 5;

function throttled(ip) {
  const rec = fails.get(ip);
  if (!rec) return false;
  if (Date.now() - rec.first > WINDOW_MS) {
    fails.delete(ip);
    return false;
  }
  return rec.count >= MAX_FAILS;
}

function recordFail(ip) {
  const rec = fails.get(ip);
  if (!rec || Date.now() - rec.first > WINDOW_MS) fails.set(ip, { first: Date.now(), count: 1 });
  else rec.count += 1;
}

function clearFails(ip) {
  fails.delete(ip);
}

module.exports = { COOKIE, MAX_AGE_MS, makeToken, verifyToken, parseCookies, safeEqual, throttled, recordFail, clearFails };
