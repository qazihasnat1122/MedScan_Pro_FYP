#!/usr/bin/env node
/**
 * MedScan Pro — Controlled Test Artifact Cleanup Script
 *
 * Scoped strictly to remove 7 test artifacts created during integration tests:
 * - 2 extra medicines: 7BgWEQcRL6p3xznbslIh, tTKYA1TyiMbZ4aByxI7f
 * - 1 extra batch: oyCOnVCTBS2I3lwsdeQu
 * - 1 pending price proposal: s39ht3MeWJK0P04I1Agz
 * - 2 extra medicine submissions: 7BgWEQcRL6p3xznbslIh, tTKYA1TyiMbZ4aByxI7f
 * - 1 extra batch submission: oyCOnVCTBS2I3lwsdeQu
 *
 * PRESERVED:
 * - All 8 audit logs (including the 7 test activity audit logs)
 * - All 100 original medicines
 * - All 24 original batches
 * - All scan events, verification records, alerts, users, companies
 *
 * SAFETY GUARDS:
 * - Default: DRY RUN (no writes or deletes)
 * - Requires explicit --execute flag to perform deletion
 * - Fails closed if run against production
 */

import http from 'http';
import fs from 'fs';
import path from 'path';

const FIRESTORE_HOST = process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8085';
const PROJECT_ID = process.env.GCLOUD_PROJECT || 'demo-medscan-local';

// Production safety guard
if (PROJECT_ID === 'medscan-bed48' || process.env.NODE_ENV === 'production') {
  console.error('FATAL: This cleanup script is strictly forbidden from running against production!');
  process.exit(1);
}

const isExecute = process.argv.includes('--execute');

const TARGET_DOCUMENTS = [
  { collection: 'medicines', id: '7BgWEQcRL6p3xznbslIh', desc: 'Extra Augmentin test medicine' },
  { collection: 'medicines', id: 'tTKYA1TyiMbZ4aByxI7f', desc: 'Extra Ceftriaxone test medicine' },
  { collection: 'batches', id: 'oyCOnVCTBS2I3lwsdeQu', desc: 'Extra B-CEF-717040 test batch' },
  { collection: 'price_submissions', id: 's39ht3MeWJK0P04I1Agz', desc: 'Pending Calpol price proposal' },
  { collection: 'medicine_submissions', id: '7BgWEQcRL6p3xznbslIh', desc: 'Extra Augmentin test submission' },
  { collection: 'medicine_submissions', id: 'tTKYA1TyiMbZ4aByxI7f', desc: 'Extra Ceftriaxone test submission' },
  { collection: 'batch_submissions', id: 'oyCOnVCTBS2I3lwsdeQu', desc: 'Extra B-CEF-717040 test batch submission' }
];

async function checkDocExists(collection, id) {
  const url = `http://${FIRESTORE_HOST}/v1/projects/${PROJECT_ID}/databases/(default)/documents/${collection}/${id}`;
  return new Promise((resolve) => {
    http.get(url, { headers: { Authorization: 'Bearer owner' } }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve(Boolean(parsed.name && !parsed.error));
        } catch {
          resolve(false);
        }
      });
    }).on('error', () => resolve(false));
  });
}

async function deleteDoc(collection, id) {
  const url = `http://${FIRESTORE_HOST}/v1/projects/${PROJECT_ID}/databases/(default)/documents/${collection}/${id}`;
  return new Promise((resolve, reject) => {
    const req = http.request(url, {
      method: 'DELETE',
      headers: { Authorization: 'Bearer owner' }
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(res.statusCode === 200 || res.statusCode === 204));
    });
    req.on('error', reject);
    req.end();
  });
}

async function getCollectionCount(collection) {
  let count = 0;
  let pageToken = '';
  do {
    const url = `http://${FIRESTORE_HOST}/v1/projects/${PROJECT_ID}/databases/(default)/documents/${collection}?pageSize=300${pageToken ? '&pageToken=' + pageToken : ''}`;
    const res = await new Promise((resolve, reject) => {
      http.get(url, { headers: { Authorization: 'Bearer owner' } }, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => {
          try { resolve(JSON.parse(data)); } catch(e) { reject(e); }
        });
      }).on('error', reject);
    });
    if (res.documents) count += res.documents.length;
    pageToken = res.nextPageToken;
  } while (pageToken);
  return count;
}

async function run() {
  console.log('===============================================================');
  console.log(' MEDSCAN PRO — CONTROLLED TEST ARTIFACT CLEANUP');
  console.log(` Environment: ${PROJECT_ID} (${FIRESTORE_HOST})`);
  console.log(` Mode:        ${isExecute ? '*** EXECUTE (LIVE DELETION) ***' : 'DRY RUN (SAFE / READ-ONLY)'}`);
  console.log('===============================================================\n');

  // Verify baseline protection
  const backupMedsPath = path.resolve('MedScan_Pro_FYP/MedScanPro/MedScanPro/test-artifacts/backups/post_100_med_expansion_20261116/json_snapshot/medicines.json');
  let baselineProtected = true;
  if (fs.existsSync(backupMedsPath)) {
    const backupMeds = JSON.parse(fs.readFileSync(backupMedsPath, 'utf8'));
    const baselineIds = new Set(backupMeds.map(m => m.name.split('/').pop()));
    for (const target of TARGET_DOCUMENTS) {
      if (baselineIds.has(target.id)) {
        console.error(`FATAL: Target ID ${target.id} is an original baseline document! Aborting.`);
        baselineProtected = false;
        process.exit(1);
      }
    }
  }

  console.log('--- 1. PRE-CLEANUP STATUS AUDIT ---');
  const initialCounts = {
    medicines: await getCollectionCount('medicines'),
    batches: await getCollectionCount('batches'),
    price_submissions: await getCollectionCount('price_submissions'),
    medicine_submissions: await getCollectionCount('medicine_submissions'),
    batch_submissions: await getCollectionCount('batch_submissions'),
    audit_logs: await getCollectionCount('audit_logs')
  };
  console.log('Current Counts:', initialCounts);

  console.log('\n--- 2. TARGET ARTIFACT MANIFEST ---');
  for (const item of TARGET_DOCUMENTS) {
    const exists = await checkDocExists(item.collection, item.id);
    console.log(`  [${exists ? 'EXISTS' : 'NOT FOUND'}] ${item.collection}/${item.id} — ${item.desc}`);
    if (isExecute && exists) {
      const ok = await deleteDoc(item.collection, item.id);
      console.log(`    ↳ DELETED: ${ok ? 'SUCCESS' : 'FAILED'}`);
    } else if (!isExecute) {
      console.log(`    ↳ ACTION (DRY RUN): Would delete from /${item.collection}`);
    }
  }

  console.log('\n--- 3. AUDIT LOG STATUS ---');
  console.log(`Preserving all ${initialCounts.audit_logs} audit logs as historical compliance evidence (0 deleted).`);

  if (!isExecute) {
    console.log('\n===============================================================');
    console.log(' RESULT: DRY RUN COMPLETE — ZERO DOCUMENTS MODIFIED OR DELETED.');
    console.log(' To execute deletion, re-run with explicit --execute flag after user approval.');
    console.log('===============================================================');
  } else {
    console.log('\n--- 4. POST-CLEANUP VERIFICATION ---');
    const finalCounts = {
      medicines: await getCollectionCount('medicines'),
      batches: await getCollectionCount('batches'),
      price_submissions: await getCollectionCount('price_submissions'),
      medicine_submissions: await getCollectionCount('medicine_submissions'),
      batch_submissions: await getCollectionCount('batch_submissions'),
      audit_logs: await getCollectionCount('audit_logs')
    };
    console.log('Final Counts:', finalCounts);
  }
}

run().catch(console.error);
