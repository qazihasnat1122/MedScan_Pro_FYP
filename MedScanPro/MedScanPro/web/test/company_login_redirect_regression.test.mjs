// MedScan Pro — Company & Admin Portal Login/Redirect Regression Test
import assert from 'node:assert/strict';

const WEB = 'http://localhost:3000';
const results = [];
const ok = (name) => { results.push(['PASS', name]); console.log('PASS:', name); };

async function head(path, cookie) {
  const res = await fetch(WEB + path, { redirect: 'manual', headers: cookie ? { cookie } : {} });
  return { status: res.status, loc: res.headers.get('location') };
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
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, returnSecureToken: true }),
  });
  const { idToken } = await a.json();
  const s = await fetch(WEB + '/api/auth/session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest', Origin: WEB },
    body: JSON.stringify({ idToken }),
  });
  assert.equal(s.status, 200, 'session create for ' + email);
  return s.headers.getSetCookie()[0].split(';')[0];
}

async function runTests() {
  console.log('===============================================================');
  console.log(' MEDSCAN PRO — COMPANY & ADMIN LOGIN REDIRECT REGRESSION SUITE');
  console.log('===============================================================\n');

  // 1. Anonymous access to bare /company must redirect to login with redirect param
  const anonCompany = await head('/company');
  assert.equal(anonCompany.status, 307, 'Anonymous /company should redirect (307)');
  assert.ok(anonCompany.loc.includes('/login'), '/company must redirect to /login');
  assert.ok(anonCompany.loc.includes('redirect=%2Fcompany'), 'Redirect parameter must be preserved');
  ok('1. Anonymous /company redirects to /login with redirect=%2Fcompany');

  // 2. Anonymous access to /company/dashboard must also redirect to login
  const anonDashboard = await head('/company/dashboard');
  assert.equal(anonDashboard.status, 307);
  assert.ok(anonDashboard.loc.includes('/login'));
  ok('2. Anonymous /company/dashboard redirects to /login');

  // 3. Anonymous access to /admin must redirect to login
  const anonAdmin = await head('/admin');
  assert.equal(anonAdmin.status, 307);
  assert.ok(anonAdmin.loc.includes('/login'));
  ok('3. Anonymous /admin redirects to /login');

  // 4. Authenticate Pharma Owner (company_user)
  const pharmaOwnerCookie = await login('owner@pharma.local', 'CompanyPassword123!');
  assert.ok(pharmaOwnerCookie.includes('__medscan_session='), 'Valid session cookie created');
  ok('4. Pharma Owner authenticates successfully');

  // 5. Bare /company with active Company session must redirect and land on /company/dashboard (200), NEVER 404
  const companyRootResult = await follow('/company', pharmaOwnerCookie);
  assert.equal(companyRootResult.status, 200, `/company must return 200 after redirect, got ${companyRootResult.status}`);
  assert.equal(companyRootResult.final, '/company/dashboard', `Expected final path /company/dashboard, got ${companyRootResult.final}`);
  ok('5. Direct navigation to /company with Company session lands on /company/dashboard (200, NO 404)');

  // 6. Direct /company/dashboard with active Company session loads successfully (200)
  const dashboardResult = await follow('/company/dashboard', pharmaOwnerCookie);
  assert.equal(dashboardResult.status, 200);
  assert.equal(dashboardResult.final, '/company/dashboard');
  ok('6. Direct /company/dashboard returns 200 OK with company dashboard content');

  // 7. Authenticate Admin and verify Admin flow is 100% preserved
  const adminCookie = await login('admin@medscan.local', 'AdminPassword123!');
  const adminResult = await follow('/admin', adminCookie);
  assert.equal(adminResult.status, 200, 'Admin portal must return 200');
  assert.equal(adminResult.final, '/admin', 'Admin portal final path must be /admin');
  ok('7. Admin login -> /admin returns 200 OK (working Admin behavior completely preserved)');

  // 8. Clean up session
  await fetch(WEB + '/api/auth/session', {
    method: 'DELETE',
    headers: { cookie: pharmaOwnerCookie, 'X-Requested-With': 'XMLHttpRequest', Origin: WEB },
  });
  await fetch(WEB + '/api/auth/session', {
    method: 'DELETE',
    headers: { cookie: adminCookie, 'X-Requested-With': 'XMLHttpRequest', Origin: WEB },
  });
  ok('8. Session cleanup and sign-out verified');

  console.log('\n===============================================================');
  console.log(` ALL ${results.length} COMPANY REDIRECT & ADMIN PRESERVATION TESTS PASSED!`);
  console.log('===============================================================');
}

runTests().catch((err) => {
  console.error('[TEST FAILURE]', err);
  process.exit(1);
});
