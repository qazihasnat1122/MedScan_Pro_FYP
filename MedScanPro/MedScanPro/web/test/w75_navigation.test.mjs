// W7.5 navigation verification (HTTP level, real running server + emulators)
import assert from 'node:assert/strict';

const WEB = 'http://localhost:3000';
const results = [];
const ok = (name) => { results.push(['PASS', name]); console.log('PASS', name); };

async function head(path, cookie) {
  const res = await fetch(WEB + path, { redirect: 'manual', headers: cookie ? { cookie } : {} });
  return { status: res.status, loc: res.headers.get('location'), setCookie: res.headers.getSetCookie?.() ?? [] };
}
async function follow(path, cookie, max = 8) {
  let url = path, jar = cookie, hops = [];
  for (let i = 0; i < max; i++) {
    const r = await fetch(WEB + url, { redirect: 'manual', headers: jar ? { cookie: jar } : {} });
    for (const c of r.headers.getSetCookie?.() ?? []) {
      const [pair] = c.split(';');
      jar = /Max-Age=0|expires=Thu, 01 Jan 1970/i.test(c) ? undefined : pair;
    }
    const loc = r.headers.get('location');
    hops.push(`${r.status} ${url}`);
    if (!loc || r.status < 300 || r.status >= 400) return { status: r.status, final: url, hops, jar };
    url = loc.startsWith('http') ? new URL(loc).pathname + new URL(loc).search : loc;
  }
  return { status: 'LOOP', final: url, hops, jar };
}
async function login(email, password) {
  const a = await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo-key', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, returnSecureToken: true }),
  });
  const { idToken } = await a.json();
  const s = await fetch(WEB + '/api/auth/session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest', Origin: WEB },
    body: JSON.stringify({ idToken }),
  });
  assert.equal(s.status, 200, 'session create ' + email);
  return s.headers.getSetCookie()[0].split(';')[0];
}

// 1. Homepage links: extract every href and verify destination
const html = await (await fetch(WEB + '/')).text();
const hrefs = [...new Set([...html.matchAll(/<a [^>]*?href="([^"]*)"/g)].map((m) => m[1]))];
assert.ok(!hrefs.includes('#') && !hrefs.includes(''), 'no placeholder hrefs');
ok('no placeholder href="#" or empty hrefs (' + hrefs.length + ' unique links)');
for (const h of hrefs) {
  if (h.startsWith('#')) {
    assert.ok(html.includes(`id="${h.slice(1)}"`), 'missing section for ' + h);
  } else {
    const p = await follow(h);
    assert.ok(['200'].includes(String(p.status)), `${h} -> ${p.status} ${p.hops}`);
  }
}
ok('every homepage link resolves (anchors -> real section ids; routes -> 200 for anonymous)');
assert.ok(html.includes('aria-controls="mobile-nav"'), 'mobile menu toggle present');
ok('mobile menu toggle rendered in homepage HTML');

// 2. Anonymous protected routes
for (const p of ['/admin', '/admin/batches', '/company/dashboard', '/company/medicines', '/dashboard']) {
  const r = await head(p);
  assert.equal(r.status, 307);
  assert.ok(r.loc.includes('/login'), p + ' -> ' + r.loc);
}
ok('anonymous users are redirected to /login for /admin, /company, /dashboard');

// 3. Stale cookie (the root-cause scenario) no longer loops
const stale = '__medscan_session=stale.invalid.token';
for (const p of ['/login', '/dashboard', '/admin', '/company/dashboard']) {
  const r = await follow(p, stale);
  assert.notEqual(r.status, 'LOOP', `${p} loops: ${r.hops.join(' > ')}`);
  assert.equal(r.status, 200, `${p} final ${r.status}: ${r.hops.join(' > ')}`);
  assert.ok(r.final.startsWith('/login'), `${p} ended at ${r.final}`);
}
ok('stale/invalid cookie: no redirect loop; cookie cleared; lands on /login');

// 4. Real sessions
const adminCookie = await login('admin@medscan.local', 'AdminPassword123!');
const compCookie = await login('compliance@pharma.local', 'CompanyPassword123!');
let r = await follow('/login', adminCookie);
assert.ok(r.final === '/admin' && r.status === 200, 'admin via /login -> ' + r.hops.join(' > '));
ok('admin: Access Portal (/login) -> /admin dashboard (200)');
r = await follow('/login?redirect=/admin', adminCookie);
assert.equal(r.final, '/admin');
ok('admin: Admin button -> /admin');
r = await follow('/login', compCookie);
assert.ok(r.final === '/company/dashboard' && r.status === 200, 'company via /login -> ' + r.hops.join(' > '));
ok('company: Access Portal (/login) -> /company/dashboard (200)');
r = await follow('/admin', compCookie);
assert.notEqual(r.final, '/admin', 'company user must not reach /admin');
assert.equal(r.final, '/company/dashboard');
ok('company user requesting /admin is bounced to /company/dashboard');
r = await follow('/admin/batches', compCookie);
assert.equal(r.final, '/company/dashboard');
ok('company user requesting /admin/batches is bounced');
const apiRes = await fetch(WEB + '/api/admin/batches/submissions', { headers: { cookie: compCookie } });
assert.equal(apiRes.status, 403);
ok('company user API access to /api/admin/* still 403');
r = await follow('/company/dashboard', adminCookie);
assert.equal(r.status, 200);
ok('admin can open company workspace (existing behavior preserved)');

// 5. Open redirect guard is client-side; verify logout works
const out = await fetch(WEB + '/api/auth/session', { method: 'DELETE', headers: { cookie: adminCookie, 'X-Requested-With': 'XMLHttpRequest', Origin: WEB } });
assert.ok(out.status === 200);
ok('logout (DELETE /api/auth/session) works');

console.log(`\n${results.length} checks passed`);
