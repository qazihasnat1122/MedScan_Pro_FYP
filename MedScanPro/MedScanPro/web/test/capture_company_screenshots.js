const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const WebSocket = require('next/dist/compiled/ws');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9227;
const AUTH_EMULATOR = 'http://127.0.0.1:9099';
const WEB_HOST = 'http://localhost:3000';
const OUT_DIR = 'C:\\Users\\Nouman\\.gemini\\antigravity\\brain\\fbf1258b-f52d-40e2-a7d8-ba9de26f81d6';

function sendCommand(ws, method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = Math.floor(Math.random() * 100000);
    const handler = (data) => {
      const msg = JSON.parse(data.toString());
      if (msg.id === id) {
        ws.off('message', handler);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      }
    };
    ws.on('message', handler);
    ws.send(JSON.stringify({ id, method, params }));
  });
}

async function getCompanySessionCookie() {
  // 1. Sign in via Firebase Auth emulator as company compliance officer
  const authUrl = `${AUTH_EMULATOR}/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=fake-api-key`;
  const authRes = await fetch(authUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'compliance@pharma.local', password: 'CompanyPassword123!', returnSecureToken: true }),
  });
  const authData = await authRes.json();
  if (!authData.idToken) throw new Error('Failed to get company ID token');

  // 2. Create server session
  const sessionUrl = `${WEB_HOST}/api/auth/session`;
  const sessRes = await fetch(sessionUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
      'Origin': WEB_HOST,
    },
    body: JSON.stringify({ idToken: authData.idToken }),
  });
  const cookies = sessRes.headers.getSetCookie ? sessRes.headers.getSetCookie() : [sessRes.headers.get('set-cookie')].filter(Boolean);
  const setCookie = cookies[0] || '';
  const match = setCookie.match(/__medscan_session=([^;]+)/);
  if (!match) throw new Error('No session cookie returned');
  return match[1];
}

async function capture() {
  const cookieValue = await getCompanySessionCookie();
  console.log('✔ Obtained company compliance session cookie');

  const chrome = spawn(CHROME_PATH, [
    '--headless=new',
    `--remote-debugging-port=${PORT}`,
    '--disable-gpu',
    '--no-sandbox',
    'about:blank'
  ]);

  try {
    let targetWsUrl = null;
    for (let i = 0; i < 20; i++) {
      await new Promise(r => setTimeout(r, 200));
      try {
        const res = await fetch(`http://127.0.0.1:${PORT}/json/version`);
        const data = await res.json();
        targetWsUrl = data.webSocketDebuggerUrl;
        if (targetWsUrl) break;
      } catch (e) {}
    }

    if (!targetWsUrl) throw new Error('Could not connect to Chrome debugging port');

    const targetRes = await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' });
    const targetData = await targetRes.json();
    const wsUrl = targetData.webSocketDebuggerUrl;

    const ws = new WebSocket(wsUrl);
    await new Promise(resolve => ws.once('open', resolve));

    await sendCommand(ws, 'Page.enable');
    await sendCommand(ws, 'Network.enable');

    // Set HttpOnly session cookie in browser
    await sendCommand(ws, 'Network.setCookie', {
      name: '__medscan_session',
      value: cookieValue,
      domain: 'localhost',
      path: '/',
      httpOnly: true,
      sameSite: 'Strict'
    });

    // 1. Company Dashboard Desktop (1440 x 900)
    await sendCommand(ws, 'Emulation.setDeviceMetricsOverride', {
      width: 1440,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false
    });
    await sendCommand(ws, 'Page.navigate', { url: 'http://localhost:3000/company/dashboard' });
    await new Promise(r => setTimeout(r, 3500));
    const desktopScreenshot = await sendCommand(ws, 'Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(OUT_DIR, 'company_dashboard_desktop.png'), Buffer.from(desktopScreenshot.data, 'base64'));
    console.log('✔ Captured company_dashboard_desktop.png (1440x900)');

    // 2. Company Dashboard Mobile (375 x 812)
    await sendCommand(ws, 'Emulation.setDeviceMetricsOverride', {
      width: 375,
      height: 812,
      deviceScaleFactor: 2,
      mobile: true
    });
    await new Promise(r => setTimeout(r, 1000));
    const mobileScreenshot = await sendCommand(ws, 'Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(OUT_DIR, 'company_dashboard_mobile.png'), Buffer.from(mobileScreenshot.data, 'base64'));
    console.log('✔ Captured company_dashboard_mobile.png (375x812 - True Mobile Viewport)');

    // 3. Company Medicine Wizard Desktop (1440 x 900)
    await sendCommand(ws, 'Emulation.setDeviceMetricsOverride', {
      width: 1440,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false
    });
    await sendCommand(ws, 'Page.navigate', { url: 'http://localhost:3000/company/medicines/new' });
    await new Promise(r => setTimeout(r, 2500));
    const wizardScreenshot = await sendCommand(ws, 'Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(OUT_DIR, 'company_medicine_wizard_desktop.png'), Buffer.from(wizardScreenshot.data, 'base64'));
    console.log('✔ Captured company_medicine_wizard_desktop.png (1440x900)');

    // 4. Company Medicines Catalog Desktop (1440 x 900)
    await sendCommand(ws, 'Page.navigate', { url: 'http://localhost:3000/company/medicines' });
    await new Promise(r => setTimeout(r, 2500));
    const medsScreenshot = await sendCommand(ws, 'Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(OUT_DIR, 'company_medicines_desktop.png'), Buffer.from(medsScreenshot.data, 'base64'));
    console.log('✔ Captured company_medicines_desktop.png (1440x900)');

    ws.close();
  } finally {
    chrome.kill();
  }
}

capture().catch(err => {
  console.error('Capture error:', err);
  process.exit(1);
});
