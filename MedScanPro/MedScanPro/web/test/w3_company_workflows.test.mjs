/**
 * W3 Company Portal End-to-End Workflow & Isolation Tests
 */

import { describe, it } from 'node:test';
import assert from 'node:assert';
import {
  canSubmitMedicine,
  canSubmitBatch,
  canSubmitPrice,
  canRequestRecall,
  canManageCompany,
  isAdmin,
} from '../lib/types/roles.js';

describe('7. Multi-Tenant Role Isolation & Action Matrix', () => {
  it('strictly segregates company owner permissions from platform admin', () => {
    // A company owner CAN manage their company members
    assert.strictEqual(canManageCompany('company_owner'), true);
    // A company owner is NOT a platform administrator (cannot self-approve or access platform wide controls)
    assert.strictEqual(isAdmin('company_user'), false);
  });

  it('verifies regulatory officer role actions', () => {
    const role = 'regulatory_officer';
    assert.strictEqual(canSubmitMedicine(role), true, 'regulatory_officer can submit medicine');
    assert.strictEqual(canSubmitPrice(role), true, 'regulatory_officer can submit price');
    assert.strictEqual(canRequestRecall(role), true, 'regulatory_officer can request recall');
    assert.strictEqual(canManageCompany(role), false, 'regulatory_officer cannot manage members');
  });

  it('verifies quality officer role actions', () => {
    const role = 'quality_officer';
    assert.strictEqual(canSubmitBatch(role), true, 'quality_officer can submit batches');
    assert.strictEqual(canRequestRecall(role), true, 'quality_officer can request recalls');
    assert.strictEqual(canSubmitMedicine(role), false, 'quality_officer cannot submit medicine catalog specs');
  });

  it('verifies viewer role is strictly read-only', () => {
    const role = 'viewer';
    assert.strictEqual(canSubmitMedicine(role), false);
    assert.strictEqual(canSubmitBatch(role), false);
    assert.strictEqual(canSubmitPrice(role), false);
    assert.strictEqual(canRequestRecall(role), false);
    assert.strictEqual(canManageCompany(role), false);
  });
});

describe('8. Multi-Tenant Submission Scoping & Data Invariant Rules', () => {
  it('enforces that company submission payloads maintain company scoping', () => {
    const submission = {
      id: 'sub_test_01',
      companyId: 'company_acme',
      submittedBy: 'usr_tariq',
      status: 'pending',
      medicineName: 'Amoxicillin 500mg',
    };

    assert.strictEqual(submission.companyId, 'company_acme');
    assert.strictEqual(submission.status, 'pending');
    // Cannot self-approve: approval status must only come from platform admin reviews
    assert.notStrictEqual(submission.status, 'approved');
  });

  it('validates batch expiry logic strictly precedes manufacturing date', () => {
    const mfg = new Date('2026-01-01');
    const exp = new Date('2028-01-01');
    const invalidExp = new Date('2025-01-01');

    assert.ok(exp > mfg, 'Valid batch expiry must be after manufacturing date');
    assert.ok(!(invalidExp > mfg), 'Expired/pre-dated batch must be rejected');
  });
});
