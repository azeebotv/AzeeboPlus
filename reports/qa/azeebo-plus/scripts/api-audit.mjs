// Azeebo+ QA — Backend API audit (read-only, isolated QA script)
// Writes reports/qa/azeebo-plus/BROWSER-EVIDENCE/api-audit-results.json
import fs from 'node:fs';
import path from 'node:path';

const OUT = 'reports/qa/azeebo-plus/BROWSER-EVIDENCE/api-audit-results.json';
const GW = 'http://localhost:3013';
const AUTH = 'http://localhost:3000';
const ADMIN = 'http://localhost:4016';
const CREATOR = 'http://localhost:4014';

const services = [
  ['auth-service', 3000], ['user-service', 3001], ['wallet-service', 3002],
  ['payment-service', 3003], ['content-service', 3004], ['search-service', 3005],
  ['notification-service', 3006], ['reward-service', 3007], ['analytics-service', 3008],
  ['recommendation-service', 3009], ['reality-service', 3010], ['movie-service', 3011],
  ['comedy-service', 3012], ['games-service', 3014], ['queue-service', 3015],
  ['lifestyle-service', 3016], ['vertical-service', 3017], ['creator-service', 3018],
  ['media-service', 3019], ['knowledge-service', 3020], ['sports-service', 3021],
  ['moderation-service', 3022], ['engagement-service', 3023], ['messaging-service', 3024],
  ['referral-service', 3025], ['subscription-service', 3026], ['live-event-service', 3027],
  ['support-service', 3028],
];

const results = { startedAt: new Date().toISOString(), health: [], auth: [], gateway: [], admin: [], creator: [], security: [], notes: [] };

async function req(url, opts = {}) {
  const t0 = Date.now();
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), opts.timeout ?? 20000);
  try {
    const res = await fetch(url, { ...opts, signal: ctrl.signal });
    const text = await res.text();
    let json = null;
    try { json = JSON.parse(text); } catch {}
    return { status: res.status, ms: Date.now() - t0, text: text.slice(0, 600), json, headers: Object.fromEntries(res.headers.entries()) };
  } catch (e) {
    return { status: 0, ms: Date.now() - t0, error: e.name === 'AbortError' ? 'TIMEOUT' : String(e.message || e) };
  } finally { clearTimeout(timer); }
}

async function login(email, password = 'Demo123!') {
  return req(`${AUTH}/v1/auth/login`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, password }), timeout: 30000 });
}

async function gwLogin(email, password = 'Demo123!') {
  return req(`${GW}/api/v1/auth/login`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, password }), timeout: 30000 });
}

const tokens = {};
const accounts = ['admin@azeeboplus.com', 'moderator@azeeboplus.com', 'creator1@azeeboplus.com', 'user1@azeeboplus.com', 'banned@azeeboplus.com', 'unverified@azeeboplus.com'];
for (const email of accounts) {
  const r = await login(email);
  const token = r.json?.data?.access_token || r.json?.access_token;
  tokens[email] = token || null;
  results.auth.push({
    test: `direct-login:${email}`, status: r.status, ms: r.ms,
    role: r.json?.data?.user?.role ?? r.json?.user?.role ?? null,
    error: r.json?.message ?? r.json?.detail ?? null,
    gotToken: !!token,
  });
}

const adminTok = tokens['admin@azeeboplus.com'];
const modTok = tokens['moderator@azeeboplus.com'];
const creatorTok = tokens['creator1@azeeboplus.com'];
const userTok = tokens['user1@azeeboplus.com'];
const bearer = (t) => ({ authorization: `Bearer ${t}` });

// 1. Service health
for (const [name, port] of services) {
  const r = await req(`http://localhost:${port}/v1/health`, { timeout: 15000 });
  results.health.push({ service: name, port, status: r.status, ms: r.ms, body: (r.json?.data ?? r.json ?? r.error ?? r.text)?.toString?.().slice(0, 240) ?? r.text });
}
const gwHealth = await req(`${GW}/health`, { timeout: 10000 });
results.health.push({ service: 'api-gateway', port: 3013, status: gwHealth.status, ms: gwHealth.ms, body: gwHealth.text });

// 2. Gateway auth behaviors
{
  const valid = await gwLogin('admin@azeeboplus.com');
  results.auth.push({ test: 'gateway-login-valid', status: valid.status, ms: valid.ms, gotToken: !!(valid.json?.data?.access_token || valid.json?.access_token) });
  const bad = await gwLogin('admin@azeeboplus.com', 'WrongPass123!');
  results.auth.push({ test: 'gateway-login-invalid', status: bad.status, ms: bad.ms, body: bad.text.slice(0, 200) });
  const meNo = await req(`${GW}/api/v1/auth/me`, { timeout: 15000 });
  results.auth.push({ test: 'gateway-me-anonymous', status: meNo.status, ms: meNo.ms, body: meNo.text.slice(0, 200) });
  const meYes = await req(`${GW}/api/v1/auth/me`, { headers: bearer(adminTok), timeout: 15000 });
  results.auth.push({ test: 'gateway-me-admin', status: meYes.status, ms: meYes.ms, body: meYes.text.slice(0, 200) });
  const meBad = await req(`${GW}/api/v1/auth/me`, { headers: bearer('not.a.token'), timeout: 15000 });
  results.auth.push({ test: 'gateway-me-invalid-token', status: meBad.status, ms: meBad.ms, body: meBad.text.slice(0, 200) });
  const meDirect = await req(`${AUTH}/v1/auth/me`, { headers: bearer(userTok), timeout: 15000 });
  results.auth.push({ test: 'direct-me-user', status: meDirect.status, ms: meDirect.ms, body: meDirect.text.slice(0, 200) });
  const refreshNo = await req(`${AUTH}/v1/auth/refresh`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}', timeout: 15000 });
  results.auth.push({ test: 'refresh-no-token', status: refreshNo.status, ms: refreshNo.ms, body: refreshNo.text.slice(0, 200) });
}

// 3. Gateway route matrix (anonymous + admin + user)
const gwPaths = [
  '/api/v1/public/settings', '/api/v1/content/home', '/api/v1/content/categories', '/api/v1/content',
  '/api/v1/search?q=love', '/api/v1/reality/shows', '/api/v1/movies', '/api/v1/comedy', '/api/v1/games',
  '/api/v1/sports', '/api/v1/lifestyle', '/api/v1/vertical', '/api/v1/live-events', '/api/v1/creators',
  '/api/v1/recommendations', '/api/v1/bundles', '/api/v1/user/profile', '/api/v1/users/me',
  '/api/v1/wallet/balance', '/api/v1/wallet', '/api/v1/notifications', '/api/v1/rewards',
  '/api/v1/subscriptions', '/api/v1/messages', '/api/v1/referrals', '/api/v1/analytics/kpis',
  '/api/v1/support/tickets', '/api/v1/moderation/queue', '/api/v1/knowledge/events',
];
for (const p of gwPaths) {
  const anon = await req(`${GW}${p}`, { timeout: 12000 });
  const authed = await req(`${GW}${p}`, { headers: bearer(userTok), timeout: 12000 });
  results.gateway.push({
    path: p,
    anon: { status: anon.status, ms: anon.ms, snippet: (anon.json?.message ?? anon.text)?.slice?.(0, 140) },
    user: { status: authed.status, ms: authed.ms, snippet: (authed.json?.message ?? authed.text)?.slice?.(0, 140) },
  });
}
// gateway unknown route / method / malformed json
{
  const notFound = await req(`${GW}/api/v1/does-not-exist`, { timeout: 10000 });
  results.security.push({ test: 'gateway-unknown-route', status: notFound.status, ms: notFound.ms, body: notFound.text.slice(0, 180) });
  const malformed = await req(`${GW}/api/v1/auth/login`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{bad', timeout: 10000 });
  results.security.push({ test: 'gateway-malformed-json', status: malformed.status, ms: malformed.ms, body: malformed.text.slice(0, 180) });
}

// 4. Admin backend on 4016
const adminPaths = [
  '/api/v1/auth/me', '/api/v1/admin/dashboard', '/api/v1/admin/users', '/api/v1/admin/audit',
  '/api/v1/admin/feature-flags', '/api/v1/admin/universes/feature-flags', '/api/v1/admin/feature-flags/stale/metrics',
  '/api/v1/admin/content', '/api/v1/admin/settings', '/api/v1/admin/ops', '/api/v1/admin/subscriptions',
  '/api/v1/admin/wallets', '/api/v1/admin/moderation', '/api/v1/admin/payment-gateways',
];
for (const p of adminPaths) {
  const anon = await req(`${ADMIN}${p}`, { timeout: 15000 });
  const asAdmin = adminTok ? await req(`${ADMIN}${p}`, { headers: bearer(adminTok), timeout: 15000 }) : null;
  const asUser = userTok ? await req(`${ADMIN}${p}`, { headers: bearer(userTok), timeout: 15000 }) : null;
  const asCreator = creatorTok ? await req(`${ADMIN}${p}`, { headers: bearer(creatorTok), timeout: 15000 }) : null;
  results.admin.push({
    path: p,
    anon: anon.status, admin: asAdmin?.status, user: asUser?.status, creator: asCreator?.status,
    adminMs: asAdmin?.ms, adminSnippet: asAdmin?.text?.slice(0, 140),
  });
}

// 5. Creator backend on 4014
const creatorPaths = ['/api/v1/creator/flags', '/api/v1/creator/profile', '/api/v1/creator/dashboard', '/api/v1/creator/content', '/api/v1/creator/earnings', '/api/v1/creator/analytics', '/api/v1/creator/challenges', '/api/v1/creator/subscribers', '/api/v1/creator/monetization', '/v1/creator/flags'];
for (const p of creatorPaths) {
  const anon = await req(`${CREATOR}${p}`, { timeout: 15000 });
  const asCreator = creatorTok ? await req(`${CREATOR}${p}`, { headers: bearer(creatorTok), timeout: 15000 }) : null;
  const asUser = userTok ? await req(`${CREATOR}${p}`, { headers: bearer(userTok), timeout: 15000 }) : null;
  results.creator.push({
    path: p, anon: anon.status, creator: asCreator?.status, user: asUser?.status,
    creatorMs: asCreator?.ms, creatorSnippet: asCreator?.text?.slice(0, 140),
  });
}

// 6. Direct service auth enforcement samples (unauthenticated protected endpoints)
const protectedProbes = [
  ['user-service', 3001, '/v1/users/me'],
  ['wallet-service', 3002, '/v1/wallet/balance'],
  ['payment-service', 3003, '/v1/payments'],
  ['content-service', 3004, '/v1/content/admin'],
  ['notification-service', 3006, '/v1/notifications'],
  ['reward-service', 3007, '/v1/rewards'],
  ['reality-service', 3010, '/v1/reality/admin/shows'],
  ['creator-service', 3018, '/v1/creators/me'],
  ['moderation-service', 3022, '/v1/moderation/queue'],
  ['support-service', 3028, '/v1/support/tickets'],
];
for (const [name, port, p] of protectedProbes) {
  const r = await req(`http://localhost:${port}${p}`, { timeout: 12000 });
  results.security.push({ test: `direct-anon:${name}${p}`, status: r.status, ms: r.ms, body: r.text.slice(0, 160) });
}

results.finishedAt = new Date().toISOString();
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(results, null, 2));

// Console summary
const fmt = (s) => (s === 0 ? 'TIMEOUT' : s);
console.log('== HEALTH ==');
for (const h of results.health) console.log(`${h.service.padEnd(24)} :${h.port} ${fmt(h.status)} ${h.ms}ms ${h.status !== 200 && h.status !== 503 ? (h.body || '').slice(0, 80) : h.status === 503 ? '503' : ''}`);
console.log('== AUTH ==');
for (const a of results.auth) console.log(`${a.test.padEnd(34)} ${fmt(a.status)} ${a.ms}ms ${a.role ?? ''} ${a.error ?? ''}`);
console.log('== GATEWAY ==');
for (const g of results.gateway) console.log(`${g.path.padEnd(34)} anon=${fmt(g.anon.status)}(${g.anon.ms}ms) user=${fmt(g.user.status)}(${g.user.ms}ms)`);
console.log('== ADMIN 4016 ==');
for (const a of results.admin) console.log(`${a.path.padEnd(46)} anon=${fmt(a.anon)} admin=${fmt(a.admin)} user=${fmt(a.user)} creator=${fmt(a.creator)} ${a.adminMs ?? ''}ms`);
console.log('== CREATOR 4014 ==');
for (const c of results.creator) console.log(`${c.path.padEnd(34)} anon=${fmt(c.anon)} creator=${fmt(c.creator)} user=${fmt(c.user)} ${c.creatorMs ?? ''}ms`);
console.log('== SECURITY ==');
for (const s of results.security) console.log(`${s.test.padEnd(52)} ${fmt(s.status)} ${s.ms}ms ${s.body?.slice(0, 90) ?? ''}`);
