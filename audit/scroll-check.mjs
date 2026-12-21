/* A link followed from the middle of a page opens the next one at its top, a
   second press on the page's own link goes back up, Back returns to where the
   reader was, and `/privacy#cookies` lands on its heading under the fixed bar.
   The router leaves the window alone unless app.config.ts asks otherwise, and
   no static check notices.
   Usage: dev server on PORT (default 4321), then `node scroll-check.mjs`. */
import puppeteer from 'puppeteer-core';
import { mock } from './mocks.mjs';

const BASE = `http://localhost:${process.env.PORT || 4321}`;
const API = 'http://localhost:8000/api/';
const USER = { id: 1, name: 'Daniel', surname: 'Hart', email: 'daniel@example.com', role: 'user', country: 'United States', unit: 'kg', show_hints: true, two_factor_enabled: false, has_password: true, team: { role: 'owner', owner_name: 'Daniel Hart', member_count: 1, show_welcome: false } };
const SEED = {
  auth: { token: null, loading: false, error: null, twoFactorToken: null, twoFactorPending: null, pendingUser: null, pendingToken: null, retryAfterMinutes: null, user: USER },
  employeeAuth: { token: null, loading: false, error: null, twoFactorToken: null, twoFactorStep: null, employee: null },
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
const check = (name, ok, detail) => { results.push(ok); console.log(ok ? 'OK  ' : 'FAIL', name, detail); };

const browser = await puppeteer.launch({ executablePath: process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });

async function open(width, height, seed) {
  const context = await browser.createBrowserContext();
  const page = await context.newPage();
  await page.setViewport({ width, height });
  await page.setRequestInterception(true);
  page.on('request', (req) => {
    const url = req.url();
    const cors = { 'Access-Control-Allow-Origin': BASE, 'Access-Control-Allow-Credentials': 'true', 'Content-Type': 'application/json' };
    if (url.startsWith(API)) {
      if (req.method() === 'OPTIONS') return req.respond({ status: 204, headers: { ...cors, 'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With, X-XSRF-TOKEN', 'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS' } });
      return req.respond({ status: 200, headers: cors, body: JSON.stringify(mock(req.method(), url.slice(API.length))) });
    }
    if (url === BASE + '/cdn-cgi/trace') return req.respond({ status: 200, body: 'loc=US\n' });
    if (url.startsWith(BASE) || url.startsWith('data:') || url.startsWith('blob:')) return req.continue();
    return req.abort();
  });
  if (seed) await page.evaluateOnNewDocument((s) => localStorage.setItem('bhm_auth', JSON.stringify(s)), seed);
  return page;
}

const state = (page) => page.evaluate(() => ({ path: location.pathname, y: Math.round(scrollY) }));
/** Puts the link on screen, then follows it; answers where the window was. */
const follow = async (page, selector) => {
  const from = await page.evaluate((s) => {
    const a = document.querySelector(s);
    a.scrollIntoView({ block: 'center', behavior: 'instant' });
    const y = Math.round(scrollY);
    a.click();
    return y;
  }, selector);
  await sleep(1200);
  return from;
};

try {
  for (const [width, height] of [[390, 844], [1440, 900]]) {
    const page = await open(width, height);
    await page.goto(BASE + '/app', { waitUntil: 'networkidle0' });

    const from = await follow(page, '.public-footer a[href="/financial"]');
    let s = await state(page);
    check(`${width} footer link opens at the top`, from > 500 && s.path === '/financial' && s.y === 0, JSON.stringify({ from, ...s }));

    const again = await follow(page, '.public-footer a[href="/financial"]');
    s = await state(page);
    check(`${width} the page's own link goes back up`, again > 500 && s.y === 0, JSON.stringify({ from: again, ...s }));

    await page.goBack();
    await sleep(1200);
    s = await state(page);
    check(`${width} Back returns to the place`, s.path === '/app' && Math.abs(s.y - from) < 50, JSON.stringify({ from, ...s }));

    await follow(page, '.public-footer a[href="/privacy#cookies"]');
    const h = await page.evaluate(() => ({
      path: location.pathname + location.hash,
      heading: Math.round(document.getElementById('cookies').getBoundingClientRect().top),
      bar: Math.round(document.querySelector('.public-header').getBoundingClientRect().bottom),
    }));
    check(`${width} Cookies lands on its heading`, h.heading >= h.bar && h.heading < h.bar + 200, JSON.stringify(h));
    await page.close();
  }

  // The signed-in app scrolls inside its own panel, not the window.
  const app = await open(1440, 500, SEED);
  await app.goto(BASE + '/user/profile', { waitUntil: 'networkidle0' });
  const from = await app.evaluate(() => {
    const panel = document.querySelector('.user-content');
    panel.scrollTop = 400;
    const y = panel.scrollTop;
    document.querySelector('a[href="/user/dashboard"]').click();
    return y;
  });
  await sleep(1500);
  const a = await app.evaluate(() => ({ path: location.pathname, y: document.querySelector('.user-content').scrollTop }));
  check('a page of the app opens at the top', from > 100 && a.path === '/user/dashboard' && a.y === 0, JSON.stringify({ from, ...a }));

  // The guide's link to a card far down the page still wins over that.
  await app.evaluate(() => { history.pushState(history.state, '', '/user/profile?show=data'); dispatchEvent(new PopStateEvent('popstate', { state: history.state })); });
  await sleep(4000);
  const d = await app.evaluate(() => ({ url: location.pathname + location.search, y: document.querySelector('.user-content').scrollTop, top: Math.round(document.getElementById('your-data')?.getBoundingClientRect().top ?? -9999) }));
  check('?show=data still brings Your data into view', d.url === '/user/profile' && d.y > 0 && d.top >= 0 && d.top < 250, JSON.stringify(d));
} finally {
  await browser.close();
}
process.exit(results.every(Boolean) ? 0 : 1);
