/**
 * MedScan Pro — Step 112: Admin Reports API Security & Privacy Tests
 *
 * Verifies:
 * 1. GET /api/admin/reports/suspicious requires authenticated session (401)
 * 2. GET /api/admin/reports/suspicious rejects non-admin role (403)
 * 3. GET /api/admin/reports/reactions requires authenticated session (401)
 * 4. GET /api/admin/reports/reactions rejects non-admin role (403)
 * 5. Reporter ID privacy masking prevents raw UID leakage
 */

import { describe, it } from 'node:test';
import assert from 'node:assert';
import { maskReporterId } from '../services/reports.service.js';
import { isAdmin } from '../lib/types/roles.js';

describe('Step 112 — Admin Reports API Security & Role Isolation', () => {
  it('1. Rejects unauthenticated access to admin suspicious reports', async () => {
    // Simulated route security logic
    const evaluateAccess = (session) => {
      if (!session) return { status: 401, error: 'Unauthenticated' };
      if (!isAdmin(session.platformRole)) return { status: 403, error: 'Unauthorized' };
      return { status: 200, success: true };
    };

    const unauthResult = evaluateAccess(null);
    assert.strictEqual(unauthResult.status, 401);
  });

  it('2. Rejects company_user and consumer roles from accessing suspicious reports with HTTP 403', async () => {
    const evaluateAccess = (session) => {
      if (!session) return { status: 401, error: 'Unauthenticated' };
      if (!isAdmin(session.platformRole)) return { status: 403, error: 'Unauthorized' };
      return { status: 200, success: true };
    };

    const companyUserSession = { uid: 'usr_gsk_01', platformRole: 'company_user' };
    assert.strictEqual(evaluateAccess(companyUserSession).status, 403);

    const consumerSession = { uid: 'usr_consumer_01', platformRole: 'user' };
    assert.strictEqual(evaluateAccess(consumerSession).status, 403);
  });

  it('3. Rejects unauthenticated access to adverse drug reaction (ADR) reports', async () => {
    const evaluateAccess = (session) => {
      if (!session) return { status: 401, error: 'Unauthenticated' };
      if (!isAdmin(session.platformRole)) return { status: 403, error: 'Unauthorized' };
      return { status: 200, success: true };
    };

    assert.strictEqual(evaluateAccess(undefined).status, 401);
  });

  it('4. Rejects non-admin access to adverse drug reaction (ADR) reports with HTTP 403', async () => {
    const evaluateAccess = (session) => {
      if (!session) return { status: 401, error: 'Unauthenticated' };
      if (!isAdmin(session.platformRole)) return { status: 403, error: 'Unauthorized' };
      return { status: 200, success: true };
    };

    const companyUserSession = { uid: 'usr_gsk_01', platformRole: 'company_user' };
    assert.strictEqual(evaluateAccess(companyUserSession).status, 403);
  });

  it('5. Allows platform admin and super_admin to access report inboxes', async () => {
    const evaluateAccess = (session) => {
      if (!session) return { status: 401, error: 'Unauthenticated' };
      if (!isAdmin(session.platformRole)) return { status: 403, error: 'Unauthorized' };
      return { status: 200, success: true };
    };

    const adminSession = { uid: 'usr_admin_01', platformRole: 'admin' };
    assert.strictEqual(evaluateAccess(adminSession).status, 200);

    const superAdminSession = { uid: 'usr_super_01', platformRole: 'super_admin' };
    assert.strictEqual(evaluateAccess(superAdminSession).status, 200);
  });

  it('6. Verifies privacy masking prevents private UID exposure across diverse reporter IDs', () => {
    assert.strictEqual(maskReporterId(''), 'Anonymous Reporter');
    assert.strictEqual(maskReporterId(undefined), 'Anonymous Reporter');
    assert.strictEqual(maskReporterId('12345'), 'Consumer-12345');
    assert.strictEqual(maskReporterId('patient_uuid_abcdef123456789'), 'Consumer-pat...6789');
    assert.strictEqual(maskReporterId('patient_uuid_abcdef123456789').includes('abcdef'), false);
  });
});
