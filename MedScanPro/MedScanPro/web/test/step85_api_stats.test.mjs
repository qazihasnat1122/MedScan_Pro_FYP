import { describe, it } from 'node:test';
import assert from 'node:assert';
import { GET } from '../app/api/public/stats/route.ts';

describe('Step 85: Public Stats API Route Verification', () => {
  it('GET /api/public/stats returns accurately computed metrics', async () => {
    const res = await GET();
    assert.strictEqual(res.status, 200);

    const data = await res.json();
    assert.strictEqual(data.success, true);
    assert.ok(data.stats, 'Response must include stats object');

    // 1. Medicines
    assert.strictEqual(data.stats.totalMedicines, 100, 'Total medicines must be 100');
    assert.strictEqual(data.stats.verifiedRegistryMedicines, 21, 'Verified registry demo medicines must be 21');
    assert.strictEqual(data.stats.referenceFormularyMedicines, 79, 'Reference formulary medicines must be 79');
    assert.strictEqual(data.stats.approvedMedicines, 100, 'approvedMedicines backwards compatibility must be 100');

    // 2. Batches
    assert.strictEqual(data.stats.totalBatches, 24, 'Total batches must be 24');
    assert.strictEqual(data.stats.activeBatches, 22, 'Active batches must be 22');
    assert.strictEqual(data.stats.recalledBatches, 2, 'Recalled batches must be 2');

    // 3. Serialized Identifiers
    assert.strictEqual(data.stats.totalIdentifiers, 50, 'Total serialized identifiers must be 50');

    // 4. Alerts
    assert.strictEqual(data.stats.activeAlerts, 3, 'Active alerts from canonical /alerts must be 3');
  });
});
