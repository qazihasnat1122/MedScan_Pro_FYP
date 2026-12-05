const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const WebSocket = require('next/dist/compiled/ws');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const PORT = 9225;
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

async function capture() {
  const chrome = spawn(CHROME_PATH, [
    '--headless=new',
    `--remote-debugging-port=${PORT}`,
    '--disable-gpu',
    '--no-sandbox',
    'about:blank'
  ]);

  try {
    // Wait for Chrome to be ready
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

    // Create a new target page for login
    const targetRes = await fetch(`http://127.0.0.1:${PORT}/json/new?http://localhost:3000/login`, { method: 'PUT' });
    const targetData = await targetRes.json();
    const wsUrl = targetData.webSocketDebuggerUrl;

    const ws = new WebSocket(wsUrl);
    await new Promise(resolve => ws.once('open', resolve));

    await sendCommand(ws, 'Page.enable');
    await sendCommand(ws, 'Network.enable');

    // Wait for page to load
    await new Promise(r => setTimeout(r, 1200));

    // 1. Desktop Screenshot (1440 x 900)
    await sendCommand(ws, 'Emulation.setDeviceMetricsOverride', {
      width: 1440,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false
    });
    await new Promise(r => setTimeout(r, 400));
    const desktopScreenshot = await sendCommand(ws, 'Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(OUT_DIR, 'login_desktop.png'), Buffer.from(desktopScreenshot.data, 'base64'));
    console.log('✔ Captured login_desktop.png (1440x900)');

    // 2. Mobile Screenshot (375 x 812) with true mobile emulation
    await sendCommand(ws, 'Emulation.setDeviceMetricsOverride', {
      width: 375,
      height: 812,
      deviceScaleFactor: 2,
      mobile: true
    });
    await new Promise(r => setTimeout(r, 400));
    const mobileScreenshot = await sendCommand(ws, 'Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(OUT_DIR, 'login_mobile.png'), Buffer.from(mobileScreenshot.data, 'base64'));
    console.log('✔ Captured login_mobile.png (375x812 - True Mobile Viewport)');

    ws.close();
  } finally {
    chrome.kill();
  }
}

capture().catch(err => {
  console.error('Capture error:', err);
  process.exit(1);
});
