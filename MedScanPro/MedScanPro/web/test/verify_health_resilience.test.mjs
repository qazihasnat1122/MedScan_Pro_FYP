import { describe, it } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const scriptPath = path.join(__dirname, '..', 'scripts', 'verify-emulator-health.mjs');

describe('Verify Emulator Health Script Resilience & Compatibility', () => {
  it('contains zero non-ASCII characters for pure Windows PowerShell 5.1 compatibility', () => {
    const content = fs.readFileSync(scriptPath);
    let nonAsciiCount = 0;
    for (let i = 0; i < content.length; i++) {
      if (content[i] > 127) nonAsciiCount++;
    }
    assert.strictEqual(nonAsciiCount, 0, `Expected 0 non-ASCII bytes, found ${nonAsciiCount}`);
  });

  it('exits with code 0 on active healthy environment', async () => {
    const { execFile } = await import('node:child_process');
    await new Promise((resolve, reject) => {
      execFile('node', [scriptPath, '--once'], (error, stdout, stderr) => {
        if (error) {
          reject(new Error(`Script exited with code ${error.code}: ${stdout} ${stderr}`));
        } else {
          assert.ok(stdout.includes('HEALTH STATUS: READY'), 'Expected READY output');
          assert.ok(stdout.includes('100+ medicines verified'), 'Expected 100+ medicines');
          assert.ok(stdout.includes('Admin account verified'), 'Expected admin account');
          resolve();
        }
      });
    });
  });

  it('returns valid JSON report when --json flag is passed', async () => {
    const { execFile } = await import('node:child_process');
    await new Promise((resolve, reject) => {
      execFile('node', [scriptPath, '--json', '--once'], (error, stdout) => {
        if (error) {
          reject(error);
        } else {
          const report = JSON.parse(stdout);
          assert.strictEqual(report.ready, true);
          assert.strictEqual(report.project, 'demo-medscan-local');
          assert.strictEqual(report.services.firestore.ok, true);
          assert.strictEqual(report.services.auth.ok, true);
          assert.strictEqual(report.services.nextjs.ok, true);
          resolve();
        }
      });
    });
  });
});
