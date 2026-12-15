// Azeebo+ QA — Real-browser audit with Playwright (headless Chromium)
// Read-only QA. Saves JSON + screenshots under reports/qa/azeebo-plus/BROWSER-EVIDENCE/
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'file:///Users/deprof/www/azeebo+/apps/web/node_modules/@playwright/test/index.mjs';

const OUT_DIR = 'reports/qa/azeebo-plus/BROWSER-EVIDENCE';
const SHOT_DIR = path.join(OUT_DIR, 'screenshots');
fs.mkdirSync(SHOT_DIR, { recursive: true });
const OUT = path.join(OUT_DIR, 'browser-audit-results.json');

const results = { startedAt: new Date().toISOString(), system: {}, auth: {}, admin: [], creator: [], roleAccess: [], web: [], responsive: [], consoleSummary: {} };

const ADMIN_ROUTES = ['/', '/overview', '/users', '/users/sample-user', '/content', '/movies', '/content/sample-content',
  '/content-review', '/acdp-validation', '/challenge-entries', '/moderation', '/creators', '/reality', '/vertical-series',
  '/sports', '/comedy', '/games', '/music', '/rewards', '/referrals', '/merchandise', '/universes', '/wallets', '/financial',
  '/payment-gateways', '/engagement', '/search', '/notifications', '/announcements', '/audit-logs', '/ops', '/reports',
  '/reports/builder', '/settings', '/subscriptions', '/subscriptions/plans/sample-plan', '/feature-flags',
  '/feature-flags/global', '/agbala', '/agbala/storyworlds/sample-storyworld', '/live-events', '/bundle-passes',
  '/partner-banks', '/tipping', '/agents', '/cost-dashboard', '/task-router', '/risk-engine', '/capacity-ledger',
  '/system-health', '/service-health', '/performance', '/rate-limits', '/automations', '/support', '/dual-control',
  '/talent-clearance', '/lifestyle-guides', '/menus', '/nonexistent-qa-route'];

const CREATOR_ROUTES = ['/', '/overview', '/analytics', '/earnings', '/content', '/upload', '/payouts', '/subscribers',
  '/monetization', '/challenges', '/challenges/sample-challenge', '/profile', '/settings', '/boards/sample-board', '/nonexistent-qa-route'];

const WEB_ROUTES = ['/', '/auth/login', '/auth/register', '/browse', '/search', '/wallet', '/subscription', '/rewards',
  '/notifications', '/creator', '/admin', '/auth/forgot-password'];

const slug = (s) => s.replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '') || 'root';

async function newContext(browser, viewport = { width: 1440, height: 900 }) {
  return browser.newContext({ viewport, ignoreHTTPSErrors: true });
}

async function loginViaApi(ctx, base, email, password) {
  const res = await ctx.request.post(`${base}/api/v1/auth/login`, { data: { email, password }, timeout: 30000 });
  let body = null;
  try { body = await res.json(); } catch {}
  const d = body?.data ?? body ?? {};
  const accessToken = d.access_token ?? d.accessToken;
  const refreshToken = d.refresh_token ?? d.refreshToken;
  if (accessToken) {
    const cookies = [{ name: 'access_token', value: accessToken, domain: 'localhost', path: '/' }];
    if (refreshToken) cookies.push({ name: 'refresh_token', value: refreshToken, domain: 'localhost', path: '/' });
    await ctx.addCookies(cookies);
  }
  // Also exercise the app's own cookie endpoint for evidence (httpOnly flags).
  let cookieFlags = null;
  if (accessToken) {
    const cr = await ctx.request.post(`${base}/api/v1/auth/cookie`, { data: { access_token: accessToken, refresh_token: refreshToken || '' }, timeout: 15000 });
    const sc = cr.headersArray().filter((h) => h.name.toLowerCase() === 'set-cookie').map((h) => h.value.split(';').slice(1).map((x) => x.trim()).join('; '));
    cookieFlags = { status: cr.status(), setCookieAttrs: sc.map((x) => x.split('; ').filter((a) => /^(HttpOnly|SameSite|Path|Max-Age|Secure)/i.test(a)).join(' ')) };
  }
  return { status: res.status(), bodyStatus: body?.success, role: d.user?.role, gotAccessToken: !!accessToken, cookieFlags };
}

async function visit(ctx, url, { timeout = 25000, waitMs = 1500, screenshot = false, screenshotOnFail = false, shotName = '' } = {}) {
  const page = await ctx.newPage();
  const consoleErrors = []; const pageErrors = []; const httpErrors = [];
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text().slice(0, 220)); });
  page.on('pageerror', (e) => pageErrors.push(String(e.message || e).slice(0, 220)));
  page.on('response', (r) => { if (r.status() >= 400) httpErrors.push({ status: r.status(), url: r.url().slice(0, 180) }); });
  const rec = { url, requestedAt: new Date().toISOString() };
  try {
    const resp = await page.goto(url, { waitUntil: 'domcontentloaded', timeout });
    rec.httpStatus = resp?.status() ?? null;
    await page.waitForTimeout(waitMs);
    rec.finalUrl = page.url();
    rec.title = await page.title().catch(() => '');
    const info = await page.evaluate(() => {
      const txt = (document.body?.innerText || '').replace(/\s+/g, ' ').trim();
      const h = document.querySelector('h1,h2');
      return {
        textLength: txt.length, textSample: txt.slice(0, 260),
        heading: h?.textContent?.trim()?.slice(0, 120) || '',
        buttons: document.querySelectorAll('button').length,
        inputs: document.querySelectorAll('input,textarea,select').length,
        imgs: document.querySelectorAll('img').length,
        brokenImgs: [...document.querySelectorAll('img')].filter((i) => i.complete && i.naturalWidth === 0).length,
        overflowX: document.documentElement.scrollWidth > window.innerWidth + 2,
        docWidth: document.documentElement.scrollWidth, winWidth: window.innerWidth,
        links: document.querySelectorAll('a').length,
      };
    });
    Object.assign(rec, info);
  } catch (e) {
    rec.navigationError = String(e.message || e).split('\n')[0].slice(0, 220);
  }
  // Filter noisy favicon
  rec.consoleErrors = [...new Set(consoleErrors)].slice(0, 12);
  rec.pageErrors = [...new Set(pageErrors)].slice(0, 8);
  rec.httpErrors = httpErrors.slice(0, 15);
  rec.httpErrorCount = httpErrors.length;
  const st = classify(rec);
  if (screenshot || (screenshotOnFail && ['NAV_ERROR', 'HTTP_5XX', 'HTTP_4XX', 'BLANK_BODY'].includes(st))) {
    const f = path.join(SHOT_DIR, `r2-${shotName || slug(rec.finalUrl || url)}.png`);
    try { await page.screenshot({ path: f, timeout: 8000 }); rec.screenshot = path.relative(OUT_DIR, f); } catch {}
  }
  await page.close();
  return rec;
}

const classify = (r) => {
  if (r.navigationError) return 'NAV_ERROR';
  if (r.httpStatus >= 500) return 'HTTP_5XX';
  if (r.httpStatus >= 400) return 'HTTP_4XX';
  if (!r.textLength) return 'BLANK_BODY';
  if (r.httpErrorCount > 0 || r.pageErrors?.length) return 'PARTIAL_ERRORS';
  if (r.overflowX) return 'PASS_OVERFLOW';
  return 'PASS';
};

const EXEC = process.env.QA_CHROMIUM_PATH || '/Users/deprof/Library/Caches/ms-playwright/chromium_headless_shell-1259/chrome-headless-shell-mac-arm64/chrome-headless-shell';
const browser = await chromium.launch({ headless: true, executablePath: EXEC, args: ['--no-sandbox', '--disable-dev-shm-usage'] });

// ---------- Admin portal ----------
const adminCtx = await newContext(browser);
const adminLogin = await loginViaApi(adminCtx, 'http://localhost:4016', 'admin@azeeboplus.com', 'Demo123!');
results.auth.adminPortalLogin = adminLogin;
for (const route of ADMIN_ROUTES) {
  const r = await visit(adminCtx, `http://localhost:4016${route}`, { shotName: `admin-${slug(route)}`, screenshotOnFail: true });
  r.route = route; r.status = classify(r);
  results.admin.push(r);
}
await adminCtx.close();

// ---------- Creator portal ----------
const creatorCtx = await newContext(browser);
const creatorLogin = await loginViaApi(creatorCtx, 'http://localhost:4014', 'creator1@azeeboplus.com', 'Demo123!');
results.auth.creatorPortalLogin = creatorLogin;
for (const route of CREATOR_ROUTES) {
  const r = await visit(creatorCtx, `http://localhost:4014${route}`, { shotName: `creator-${slug(route)}`, screenshotOnFail: true, screenshot: ['/', '/overview', '/earnings', '/upload'].includes(route) });
  r.route = route; r.status = classify(r);
  results.creator.push(r);
}
await creatorCtx.close();

// ---------- Role access (non-admin/creator signed-in user) ----------
{
  const adminDeny = await newContext(browser);
  await loginViaApi(adminDeny, 'http://localhost:4016', 'user1@azeeboplus.com', 'Demo123!');
  const r1 = await visit(adminDeny, 'http://localhost:4016/', { waitMs: 2500, screenshot: true, shotName: 'role-user-on-admin' });
  r1.test = 'user visiting admin portal'; r1.status = classify(r1); results.roleAccess.push(r1);
  await adminDeny.close();

  const creatorDeny = await newContext(browser);
  await loginViaApi(creatorDeny, 'http://localhost:4014', 'user1@azeeboplus.com', 'Demo123!');
  const r2 = await visit(creatorDeny, 'http://localhost:4014/', { waitMs: 2500, screenshot: true, shotName: 'role-user-on-creator' });
  r2.test = 'user visiting creator portal'; r2.status = classify(r2); results.roleAccess.push(r2);
  await creatorDeny.close();

  const anon = await newContext(browser);
  const r3 = await visit(anon, 'http://localhost:4016/users', { timeout: 12000, waitMs: 1500 });
  r3.test = 'anonymous visiting admin portal /users'; r3.status = classify(r3); results.roleAccess.push(r3);
  await anon.close();
}

// ---------- Web app (short timeouts; dev server is unstable) ----------
{
  const webCtx = await newContext(browser);
  for (const route of WEB_ROUTES) {
    const r = await visit(webCtx, `http://localhost:4000${route}`, { timeout: 15000, waitMs: 1000 });
    r.route = route; r.status = classify(r);
    if (['HTTP_5XX', 'NAV_ERROR'].includes(r.status) && ['/', '/auth/login'].includes(route)) {
      const pg = await webCtx.newPage();
      try { await pg.goto(`http://localhost:4000${route}`, { waitUntil: 'domcontentloaded', timeout: 15000 }); await pg.screenshot({ path: path.join(SHOT_DIR, `r2-web-${slug(route)}.png`) }); r.screenshot = `screenshots/r2-web-${slug(route)}.png`; } catch {}
      await pg.close();
    }
    results.web.push(r);
  }
  await webCtx.close();
}

// ---------- Responsive checks (admin/creator key pages) ----------
for (const [label, base, email, routes] of [
  ['admin', 'http://localhost:4016', 'admin@azeeboplus.com', ['/', '/users', '/settings']],
  ['creator', 'http://localhost:4014', 'creator1@azeeboplus.com', ['/', '/overview', '/earnings']],
]) {
  for (const [vpName, viewport] of [['tablet', { width: 768, height: 1024 }], ['mobile', { width: 390, height: 844 }]]) {
    const ctx = await newContext(browser, viewport);
    await loginViaApi(ctx, base, email, 'Demo123!');
    for (const route of routes) {
      const r = await visit(ctx, `${base}${route}`, { timeout: 20000, waitMs: 1500 });
      r.app = label; r.viewport = vpName; r.viewportSize = viewport; r.route = route; r.status = classify(r);
      const pg = await ctx.newPage();
      try { await pg.setViewportSize(viewport); await pg.goto(`${base}${route}`, { waitUntil: 'domcontentloaded', timeout: 20000 }); await pg.waitForTimeout(1500); const f = path.join(SHOT_DIR, `r2-${label}-${route === '/' ? 'root' : slug(route)}-${vpName}.png`); await pg.screenshot({ path: f, fullPage: false }); r.screenshot = path.relative(OUT_DIR, f); } catch {}
      await pg.close();
      results.responsive.push(r);
    }
    await ctx.close();
  }
}

await browser.close();
results.finishedAt = new Date().toISOString();
fs.writeFileSync(OUT, JSON.stringify(results, null, 2));

const summarize = (arr) => { const m = {}; for (const r of arr) m[r.status] = (m[r.status] || 0) + 1; return m; };
console.log('AUTH', JSON.stringify(results.auth));
console.log('ADMIN', ADMIN_ROUTES.length, JSON.stringify(summarize(results.admin)));
for (const r of results.admin) if (r.status !== 'PASS') console.log('  ADMIN', r.route, r.status, r.httpStatus, r.textLength, (r.heading || r.navigationError || '').slice(0, 70), 'httpErr=' + r.httpErrorCount, r.httpErrors?.[0]?.url ? `(${r.httpErrors[0].status} ${r.httpErrors[0].url})` : '');
console.log('CREATOR', CREATOR_ROUTES.length, JSON.stringify(summarize(results.creator)));
for (const r of results.creator) console.log('  CREATOR', r.route, r.status, r.httpStatus, r.textLength, (r.heading || r.navigationError || '').slice(0, 70), 'httpErr=' + r.httpErrorCount);
console.log('ROLE', JSON.stringify(results.roleAccess.map((r) => ({ test: r.test, status: r.status, finalUrl: r.finalUrl, httpStatus: r.httpStatus, text: r.textSample?.slice(0, 100) }))));
console.log('WEB', JSON.stringify(results.web.map((r) => ({ route: r.route, status: r.status, httpStatus: r.httpStatus, ms: undefined, textLength: r.textLength, navErr: r.navigationError || '' }))));
console.log('RESPONSIVE', JSON.stringify(results.responsive.map((r) => ({ app: r.app, vp: r.viewport, route: r.route, status: r.status, overflowX: r.overflowX, docW: r.docWidth, winW: r.winWidth }))));
