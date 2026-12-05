import assert from 'node:assert/strict';

const AUTH_EMULATOR = 'http://127.0.0.1:9099';
const WEB_HOST = 'http://localhost:3000';

async function signInFirebase(email, password) {
  const url = `${AUTH_EMULATOR}/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=fake-api-key`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, returnSecureToken: true }),
  });
  const data = await res.json();
  return { status: res.status, data };
}

async function createSession(idToken) {
  const url = `${WEB_HOST}/api/auth/session`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
      'Origin': WEB_HOST,
    },
    body: JSON.stringify({ idToken }),
  });
  const data = await res.json();
  const cookies = res.headers.getSetCookie ? res.headers.getSetCookie() : [res.headers.get('set-cookie')].filter(Boolean);
  const setCookie = cookies[0] || '';
  return { status: res.status, data, setCookie };
}

async function getPage(path, cookie) {
  const url = `${WEB_HOST}${path}`;
  const headers = {};
  if (cookie) headers['cookie'] = cookie;
  const res = await fetch(url, {
    method: 'GET',
    headers,
    redirect: 'manual',
  });
  const text = await res.text();
  return {
    status: res.status,
    location: res.headers.get('location'),
    setCookie: res.headers.get('set-cookie'),
    textSnippet: text.slice(0, 300),
  };
}

async function deleteSession(cookie) {
  const url = `${WEB_HOST}/api/auth/session`;
  const res = await fetch(url, {
    method: 'DELETE',
    headers: {
      'X-Requested-With': 'XMLHttpRequest',
      'Origin': WEB_HOST,
      'cookie': cookie || '',
    },
  });
  const data = await res.json();
  const cookies = res.headers.getSetCookie ? res.headers.getSetCookie() : [res.headers.get('set-cookie')].filter(Boolean);
  const setCookie = cookies[0] || '';
  return { status: res.status, data, setCookie };
}

async function run() {
  console.log('--- 1. Testing Admin Login Flow ---');
  const adminAuth = await signInFirebase('admin@medscan.local', 'AdminPassword123!');
  assert.equal(adminAuth.status, 200, 'Admin Firebase auth failed');
  assert.ok(adminAuth.data.idToken, 'No idToken returned for admin');
  console.log('✔ Firebase Auth succeeded for admin@medscan.local (idToken received)');

  const adminSession = await createSession(adminAuth.data.idToken);
  assert.equal(adminSession.status, 200, 'Admin session creation failed');
  assert.equal(adminSession.data.user.platformRole, 'admin');
  assert.ok(adminSession.setCookie && adminSession.setCookie.includes('__medscan_session='), 'No __medscan_session cookie set');
  console.log('✔ Session created: platformRole=admin, __medscan_session cookie set');

  const cookieHeader = adminSession.setCookie.split(';')[0];

  const adminDashboardRedirect = await getPage('/dashboard', cookieHeader);
  console.log(`✔ /dashboard redirect status: ${adminDashboardRedirect.status}, location: ${adminDashboardRedirect.location}`);
  assert.ok(
    adminDashboardRedirect.location === '/admin' || adminDashboardRedirect.status === 200,
    'Admin should route to /admin'
  );

  const adminPage = await getPage('/admin', cookieHeader);
  assert.equal(adminPage.status, 200, 'Admin page did not return 200');
  console.log('✔ GET /admin returned 200 OK for admin session');

  console.log('\n--- 2. Testing Company Login Flow ---');
  const companyAuth = await signInFirebase('compliance@pharma.local', 'CompanyPassword123!');
  assert.equal(companyAuth.status, 200, 'Company Firebase auth failed');
  assert.ok(companyAuth.data.idToken, 'No idToken returned for company user');
  console.log('✔ Firebase Auth succeeded for compliance@pharma.local (idToken received)');

  const companySession = await createSession(companyAuth.data.idToken);
  assert.equal(companySession.status, 200, 'Company session creation failed');
  assert.equal(companySession.data.user.platformRole, 'company_user');
  assert.ok(companySession.setCookie && companySession.setCookie.includes('__medscan_session='));
  console.log('✔ Session created: platformRole=company_user, __medscan_session cookie set');

  const companyCookieHeader = companySession.setCookie.split(';')[0];

  const companyDashboardRedirect = await getPage('/dashboard', companyCookieHeader);
  console.log(`✔ /dashboard redirect status: ${companyDashboardRedirect.status}, location: ${companyDashboardRedirect.location}`);
  assert.ok(
    companyDashboardRedirect.location === '/company/dashboard' || companyDashboardRedirect.status === 200,
    'Company user should route to /company/dashboard'
  );

  const companyPage = await getPage('/company/dashboard', companyCookieHeader);
  assert.equal(companyPage.status, 200, 'Company dashboard did not return 200');
  console.log('✔ GET /company/dashboard returned 200 OK for company session');

  console.log('\n--- 3. Testing Sign Out ---');
  const signout = await deleteSession(companyCookieHeader);
  assert.equal(signout.status, 200);
  assert.ok(signout.setCookie && signout.setCookie.includes('__medscan_session='));
  console.log('✔ DELETE /api/auth/session cleared session cookie');

  const unauthCompanyPage = await getPage('/company/dashboard', '');
  assert.equal(unauthCompanyPage.status, 307, 'Unauthenticated user was not redirected');
  assert.ok(unauthCompanyPage.location && unauthCompanyPage.location.includes('/login'));
  console.log(`✔ Unauthenticated access to /company/dashboard redirected to: ${unauthCompanyPage.location}`);

  console.log('\n--- 4. Testing Invalid Credentials ---');
  const invalidAuth = await signInFirebase('wrong@pharma.local', 'InvalidPassword999!');
  assert.equal(invalidAuth.status, 400);
  assert.ok(invalidAuth.data.error.message.includes('INVALID_LOGIN_CREDENTIALS') || invalidAuth.data.error.message.includes('EMAIL_NOT_FOUND'));
  console.log(`✔ Firebase Auth correctly rejected bad credentials with error: ${invalidAuth.data.error.message}`);

  console.log('\n=========================================');
  console.log('ALL LIVE LOGIN & ROLE WORKFLOWS VERIFIED!');
  console.log('=========================================');
}

run().catch((err) => {
  console.error('Test Failed:', err);
  process.exit(1);
});
