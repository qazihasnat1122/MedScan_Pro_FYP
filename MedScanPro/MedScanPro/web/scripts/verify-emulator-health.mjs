#!/usr/bin/env node
/**
 * MedScan Pro - Ultra-Fast, Resilient Read-Only Emulator & Stack Health Verifier
 *
 * SAFETY INVARIANT: Strictly read-only HTTP inspection.
 * - Checks Firestore Emulator REST API (verifies medicines collection has >= 10 items)
 * - Checks Auth Emulator REST API (authenticates admin demo credentials)
 * - Checks Next.js Web API endpoint (/api/medbot/chat)
 * - Automatically retries with bounded backoff during cold startup (Next.js route compilation & Firestore index loading)
 * - Exits INSTANTLY on Attempt 1 when services are already warm and operational.
 * - Never claims READY based solely on port listening status.
 * - 100% pure ASCII for universal Windows PowerShell 5.1 and cmd.exe compatibility.
 */

import http from 'http';

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function httpRequest(url, options = {}) {
  return new Promise((resolve) => {
    try {
      const parsed = new URL(url);
      const req = http.request(
        {
          hostname: parsed.hostname,
          port: parsed.port || 80,
          path: parsed.pathname + parsed.search,
          method: options.method || 'GET',
          headers: options.headers || { Accept: 'application/json' },
          timeout: options.timeout || 8000,
        },
        (res) => {
          let data = '';
          res.on('data', (chunk) => (data += chunk));
          res.on('end', () => {
            try {
              const json = data ? JSON.parse(data) : {};
              resolve({ ok: true, status: res.statusCode, data: json });
            } catch (_) {
              resolve({ ok: true, status: res.statusCode, raw: data });
            }
          });
        }
      );
      req.on('error', (err) => resolve({ ok: false, error: err.message, code: err.code }));
      req.on('timeout', () => {
        req.destroy();
        resolve({ ok: false, error: 'Request timed out', code: 'ETIMEDOUT' });
      });
      if (options.body) {
        req.write(options.body);
      }
      req.end();
    } catch (e) {
      resolve({ ok: false, error: e.message, code: 'ERR_EXCEPTION' });
    }
  });
}

async function checkServicesOnce() {
  const report = {
    timestamp: new Date().toISOString(),
    project: 'demo-medscan-local',
    services: {
      auth: { ok: false, details: '', warmingUp: false },
      firestore: { ok: false, details: '', warmingUp: false },
      nextjs: { ok: false, details: '', warmingUp: false },
    },
    ready: false,
    summary: '',
  };

  // 1. Check Firestore Emulator REST API for medicines collection
  const firestoreRes = await httpRequest(
    'http://127.0.0.1:8085/v1/projects/demo-medscan-local/databases/(default)/documents/medicines?pageSize=150',
    { timeout: 8000 }
  );

  if (firestoreRes.ok && firestoreRes.status === 200 && Array.isArray(firestoreRes.data.documents)) {
    const medCount = firestoreRes.data.documents.length;
    if (medCount >= 10) {
      report.services.firestore.ok = true;
      report.services.firestore.details = `${medCount}+ medicines verified in Firestore emulator`;
    } else {
      report.services.firestore.ok = false;
      report.services.firestore.details = `Incomplete dataset: found ${medCount} medicines (expected >= 10)`;
    }
  } else {
    report.services.firestore.ok = false;
    const isWarming =
      firestoreRes.code === 'ECONNREFUSED' ||
      firestoreRes.code === 'ETIMEDOUT' ||
      firestoreRes.error === 'Request timed out' ||
      firestoreRes.status === 503;
    report.services.firestore.warmingUp = isWarming;
    report.services.firestore.details = firestoreRes.ok
      ? `Firestore returned HTTP ${firestoreRes.status}`
      : `Firestore offline (${firestoreRes.error})`;
  }

  // 2. Check Auth Emulator by authenticating admin demo account
  const authPayload = JSON.stringify({
    email: 'admin@medscan.local',
    password: 'AdminPassword123!',
    returnSecureToken: true,
  });

  const authRes = await httpRequest(
    'http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=fake-key',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(authPayload),
      },
      body: authPayload,
      timeout: 8000,
    }
  );

  if (authRes.ok && authRes.status === 200 && authRes.data.registered) {
    report.services.auth.ok = true;
    report.services.auth.details = `Admin account verified (${authRes.data.email}, role: ${authRes.data.localId})`;
  } else {
    report.services.auth.ok = false;
    const isWarming =
      authRes.code === 'ECONNREFUSED' ||
      authRes.code === 'ETIMEDOUT' ||
      authRes.error === 'Request timed out' ||
      authRes.status === 503;
    report.services.auth.warmingUp = isWarming;
    report.services.auth.details = authRes.ok
      ? `Auth credentials check returned HTTP ${authRes.status}`
      : `Auth offline (${authRes.error})`;
  }

  // 3. Check Next.js MedBot Health API endpoint
  const nextRes = await httpRequest('http://127.0.0.1:3000/api/medbot/chat', { timeout: 8000 });

  if (nextRes.ok && nextRes.status === 200) {
    report.services.nextjs.ok = true;
    report.services.nextjs.details = `Next.js port 3000 online (MedBot service: ${nextRes.data.service || 'ready'})`;
  } else {
    report.services.nextjs.ok = false;
    const isWarming =
      nextRes.code === 'ECONNREFUSED' ||
      nextRes.code === 'ETIMEDOUT' ||
      nextRes.error === 'Request timed out' ||
      nextRes.status === 503;
    report.services.nextjs.warmingUp = isWarming;
    report.services.nextjs.details = nextRes.ok
      ? `Next.js returned HTTP ${nextRes.status}`
      : `Next.js offline (${nextRes.error})`;
  }

  report.ready = report.services.firestore.ok && report.services.auth.ok && report.services.nextjs.ok;

  if (report.ready) {
    report.summary = `READY: Stack verified operational with ${report.services.firestore.details}, ${report.services.auth.details}, and Next.js online.`;
  } else {
    const issues = [];
    if (!report.services.firestore.ok) issues.push(`Firestore: ${report.services.firestore.details}`);
    if (!report.services.auth.ok) issues.push(`Auth: ${report.services.auth.details}`);
    if (!report.services.nextjs.ok) issues.push(`Next.js: ${report.services.nextjs.details}`);
    report.summary = `NOT READY: ${issues.join(' | ')}`;
  }

  return report;
}

async function verifyStack() {
  const isOnce = process.argv.includes('--once');
  const retriesArg = process.argv.find((a) => a.startsWith('--retries='));
  const delayArg = process.argv.find((a) => a.startsWith('--delay='));
  const isJson = process.argv.includes('--json');

  const maxAttempts = isOnce ? 1 : (retriesArg ? parseInt(retriesArg.split('=')[1], 10) : 10);
  const delayMs = delayArg ? parseInt(delayArg.split('=')[1], 10) : 3000;

  let lastReport = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    lastReport = await checkServicesOnce();

    if (lastReport.ready) {
      if (attempt > 1 && !isJson) {
        console.log(`[OK] All services verified operational after ${attempt} attempt(s).`);
      }
      return lastReport;
    }

    // If not ready and we still have attempts remaining, wait and retry
    if (attempt < maxAttempts) {
      if (!isJson) {
        const warmingServices = [];
        if (lastReport.services.nextjs.warmingUp) warmingServices.push('Next.js route compiling');
        if (lastReport.services.firestore.warmingUp) warmingServices.push('Firestore initializing');
        if (lastReport.services.auth.warmingUp) warmingServices.push('Auth initializing');

        const reason = warmingServices.length > 0 ? warmingServices.join(' & ') : 'Services initializing';
        console.log(
          `[WARMUP] Attempt ${attempt}/${maxAttempts}: ${reason}... waiting ${Math.round(delayMs / 1000)}s for full readiness...`
        );
      }
      await sleep(delayMs);
    }
  }

  return lastReport;
}

verifyStack().then((report) => {
  if (process.argv.includes('--json')) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log('===============================================================');
    console.log(` MEDSCAN PRO - HEALTH STATUS: ${report.ready ? 'READY' : 'NOT READY'}`);
    console.log('===============================================================');
    console.log(` Auth       : ${report.services.auth.ok ? '[OK]' : '[FAIL]'} ${report.services.auth.details}`);
    console.log(` Firestore  : ${report.services.firestore.ok ? '[OK]' : '[FAIL]'} ${report.services.firestore.details}`);
    console.log(` Next.js    : ${report.services.nextjs.ok ? '[OK]' : '[FAIL]'} ${report.services.nextjs.details}`);
    console.log(` Summary    : ${report.summary}`);
    console.log('===============================================================');
  }
  process.exit(report.ready ? 0 : 1);
});
