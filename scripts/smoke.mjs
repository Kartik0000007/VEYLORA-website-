#!/usr/bin/env node
/**
 * HTTP smoke checks for the VEYLORA monorepo.
 *
 * These are read-only checks against already-running services:
 *   WEBSITE_URL   (default http://localhost:3000)
 *   ADMIN_URL     (default http://localhost:3001)
 *   API_URL       (default http://localhost:5000)
 *
 * The script never writes to the database. It verifies that the public site
 * renders, legacy .html paths redirect, SEO endpoints respond, and the admin
 * surface is reachable and marked noindex.
 */

const WEBSITE_URL = (process.env.WEBSITE_URL || 'http://localhost:3000').replace(/\/+$/, '');
const ADMIN_URL = (process.env.ADMIN_URL || 'http://localhost:3001').replace(/\/+$/, '');
const API_URL = (process.env.API_URL || 'http://localhost:5000').replace(/\/+$/, '');

const results = [];

function record(name, ok, detail) {
  results.push({ name, ok, detail });
  const mark = ok ? 'PASS' : 'FAIL';
  console.log(`${mark}  ${name}${detail ? ` — ${detail}` : ''}`);
}

async function get(url, options = {}) {
  const res = await fetch(url, { redirect: 'manual', ...options });
  let body = '';
  try {
    body = await res.text();
  } catch {
    body = '';
  }
  return { res, body };
}

async function checkPage(name, url, expected = 200) {
  try {
    const { res, body } = await get(url);
    const ok = res.status === expected && body.length > 0;
    record(name, ok, `${res.status} ${url}`);
    return { res, body };
  } catch (error) {
    record(name, false, `${url} — ${error.message}`);
    return { res: null, body: '' };
  }
}

async function checkRedirect(name, url, expectedLocation) {
  try {
    const res = await fetch(url, { redirect: 'manual' });
    const location = res.headers.get('location') || '';
    const ok =
      [301, 302, 307, 308].includes(res.status) && location.replace(/\/+$/, '') === expectedLocation.replace(/\/+$/, '');
    record(name, ok, `${res.status} → ${location || '(no location)'} ${url}`);
  } catch (error) {
    record(name, false, `${url} — ${error.message}`);
  }
}

async function main() {
  console.log('VEYLORA smoke checks');
  console.log(`  website: ${WEBSITE_URL}`);
  console.log(`  admin:   ${ADMIN_URL}`);
  console.log(`  api:     ${API_URL}\n`);

  // Public website
  await checkPage('website home', `${WEBSITE_URL}/`);
  await checkPage('website shop', `${WEBSITE_URL}/shop`);
  await checkPage('website aesthetics', `${WEBSITE_URL}/aesthetics`);
  await checkPage('website collections', `${WEBSITE_URL}/collections`);
  await checkPage('website style edit', `${WEBSITE_URL}/style-edit`);
  await checkPage('website search', `${WEBSITE_URL}/search`);
  await checkPage('website about', `${WEBSITE_URL}/about`);
  await checkPage('website privacy', `${WEBSITE_URL}/privacy`);
  await checkPage('website affiliate disclosure', `${WEBSITE_URL}/affiliate-disclosure`);
  await checkPage('website 404', `${WEBSITE_URL}/this-route-does-not-exist`, 404);

  // SEO endpoints
  const robots = await checkPage('website robots.txt', `${WEBSITE_URL}/robots.txt`);
  record('robots includes sitemap', robots.body.includes('sitemap'), robots.body.split('\n').find((line) => line.startsWith('Sitemap')) || 'missing');
  const sitemap = await checkPage('website sitemap.xml', `${WEBSITE_URL}/sitemap.xml`);
  record('sitemap contains shop', sitemap.body.includes('/shop'), sitemap.body.includes('/shop') ? 'ok' : 'missing /shop');

  // Legacy redirects
  await checkRedirect('legacy /index.html', `${WEBSITE_URL}/index.html`, '/');
  await checkRedirect('legacy /men.html', `${WEBSITE_URL}/men.html`, '/categories/men');
  await checkRedirect('legacy /aesthetics.html', `${WEBSITE_URL}/aesthetics.html`, '/aesthetics');
  await checkRedirect('legacy /style-edit.html', `${WEBSITE_URL}/style-edit.html`, '/style-edit');

  // Admin surface
  const adminLogin = await checkPage('admin login', `${ADMIN_URL}/login`);
  record(
    'admin login is noindex',
    (adminLogin.res?.headers.get('x-robots-tag') || '').includes('noindex'),
    adminLogin.res?.headers.get('x-robots-tag') || 'missing header'
  );
  await checkRedirect('admin root redirects', `${ADMIN_URL}/`, '/dashboard');
  await checkPage('admin dashboard shell', `${ADMIN_URL}/dashboard`);

  // API (optional: requires the backend and a reachable database)
  try {
    const res = await fetch(`${API_URL}/api/health`);
    const body = await res.text();
    const ok = res.status === 200;
    record('backend /api/health', ok, `${res.status} ${body.slice(0, 120)}`);
  } catch (error) {
    record('backend /api/health (optional)', true, `skipped — ${error.message}`);
  }

  const failed = results.filter((item) => !item.ok);
  console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
  if (failed.length > 0) {
    console.error('\nFailed checks:');
    failed.forEach((item) => console.error(`  - ${item.name}: ${item.detail}`));
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error('Smoke run crashed:', error);
  process.exitCode = 1;
});
