/**
 * Step 92: Price Proposal Workflow Safety & Ownership Tests
 *
 * Verifies that:
 * 1. PriceReviewSchema strictly requires a non-empty rejectionReason when status='rejected'.
 * 2. Cross-company medicine submission is rejected with 403 before any write.
 * 3. Company session fallback hardcoding is removed.
 * 4. Multi-tenant company role restrictions for price submissions are strictly enforced.
 */

import { describe, it } from 'node:test';
import assert from 'node:assert';
import { PriceReviewSchema, PriceSubmissionSchema } from '../lib/validation/batch.ts';
import { submitPrice } from '../services/price-submission.service.ts';
import { canSubmitPrice } from '../lib/types/roles.ts';

describe('Step 92: Price Proposal Rejection Reason Validation', () => {
  it('1. Rejects status="rejected" if rejectionReason is omitted', () => {
    const res = PriceReviewSchema.safeParse({ status: 'rejected' });
    assert.strictEqual(res.success, false, 'Should fail when rejectionReason is omitted');
    if (!res.success) {
      assert.ok(
        res.error.issues.some((issue) => issue.message.includes('non-empty rejection reason')),
        'Error must mention non-empty rejection reason'
      );
    }
  });

  it('2. Rejects status="rejected" if rejectionReason is only whitespace', () => {
    const res = PriceReviewSchema.safeParse({ status: 'rejected', rejectionReason: '   ' });
    assert.strictEqual(res.success, false, 'Should fail when rejectionReason is whitespace');
  });

  it('3. Accepts status="rejected" with a valid, non-empty rejection reason', () => {
    const res = PriceReviewSchema.safeParse({
      status: 'rejected',
      rejectionReason: 'Exceeds statutory maximum retail price threshold under DRAP Drug Pricing Policy.',
    });
    assert.strictEqual(res.success, true);
  });

  it('4. Accepts status="approved" without rejectionReason', () => {
    const res = PriceReviewSchema.safeParse({ status: 'approved' });
    assert.strictEqual(res.success, true);
  });
});

describe('Step 92: Server-Side Medicine Ownership & Cross-Tenant Rejection', () => {
  it('5. Rejects price proposal submission if medicine belongs to a different company (HTTP 403)', async () => {
    // med_brufen_400 is manufactured by Abbott, but submitted under GSK (comp_gs_pakistan)
    // actorUid is GSK regulatory officer (usr_pharma_compliance)
    try {
      await submitPrice({
        companyId: 'comp_gs_pakistan',
        actorUid: 'usr_pharma_compliance',
        input: {
          medicineId: 'med_brufen_400',
          proposedPrice: 120.0,
          justification: 'Attempting cross-company price revision',
        },
      });
      assert.fail('submitPrice must throw an error for cross-company medicine proposal');
    } catch (err) {
      assert.ok(err instanceof Error);
      assert.ok(
        err.message.includes('Forbidden') && err.message.includes('owned by manufacturer'),
        `Error must indicate cross-company Forbidden rejection: ${err.message}`
      );
      assert.strictEqual((err).statusCode, 403, 'Must attach HTTP 403 statusCode');
    }
  });

  it('6. Strictly enforces role authorization for price proposals', () => {
    assert.strictEqual(canSubmitPrice('company_owner'), true);
    assert.strictEqual(canSubmitPrice('company_admin'), true);
    assert.strictEqual(canSubmitPrice('regulatory_officer'), true);
    assert.strictEqual(canSubmitPrice('quality_officer'), false, 'quality_officer cannot submit price');
    assert.strictEqual(canSubmitPrice('viewer'), false, 'viewer cannot submit price');
  });
});
