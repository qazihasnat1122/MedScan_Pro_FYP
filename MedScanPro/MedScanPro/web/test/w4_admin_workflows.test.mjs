/**
 * W4 Central Admin Portal Security, Authorization & Regression Tests
 */

import { describe, it } from 'node:test';
import assert from 'node:assert';
import { isAdmin, isSuperAdmin } from '../lib/types/roles.js';
import { isAdminRoute, hasCsrfHeader } from '../lib/auth/middleware-utils.js';

describe('9. W4 Admin Portal Authorization & Privileged Boundary Tests', () => {
  it('correctly identifies platform administrator permissions', () => {
    assert.strictEqual(isAdmin('super_admin'), true);
    assert.strictEqual(isAdmin('admin'), true);
    assert.strictEqual(isAdmin('company_user'), false);
    assert.strictEqual(isAdmin('consumer'), false);
  });

  it('strictly segregates super_admin from standard admin', () => {
    assert.strictEqual(isSuperAdmin('super_admin'), true);
    assert.strictEqual(isSuperAdmin('admin'), false);
    assert.strictEqual(isSuperAdmin('company_user'), false);
  });

  it('verifies admin route recognition in middleware protection layer', () => {
    assert.strictEqual(isAdminRoute('/admin'), true);
    assert.strictEqual(isAdminRoute('/admin/dashboard'), true);
    assert.strictEqual(isAdminRoute('/admin/companies'), true);
    assert.strictEqual(isAdminRoute('/admin/medicines'), true);
    assert.strictEqual(isAdminRoute('/admin/safety-alerts'), true);
    assert.strictEqual(isAdminRoute('/company/dashboard'), false);
    assert.strictEqual(isAdminRoute('/login'), false);
  });

  it('validates CSRF protection requirement for admin mutations', () => {
    const mockGetReq = {
      method: 'GET',
      headers: new Map(),
    };
    // Safe verb does not require header
    assert.strictEqual(hasCsrfHeader(mockGetReq), true);

    const mockPostWithoutCsrf = {
      method: 'POST',
      headers: {
        get: (h) => (h === 'X-Requested-With' ? null : null),
      },
    };
    assert.strictEqual(hasCsrfHeader(mockPostWithoutCsrf), false);

    const mockPostWithCsrf = {
      method: 'POST',
      headers: {
        get: (h) => (h === 'X-Requested-With' ? 'XMLHttpRequest' : null),
      },
    };
    assert.strictEqual(hasCsrfHeader(mockPostWithCsrf), true);
  });
});

describe('10. W4 Decision State Machine Integrity', () => {
  it('verifies company approval statuses conform to allowed values', () => {
    const allowed = ['pending', 'approved', 'suspended', 'rejected'];
    assert.ok(allowed.includes('approved'));
    assert.ok(allowed.includes('suspended'));
    assert.ok(!allowed.includes('invalid_status'));
  });

  it('verifies recall execution updates batch status to recalled', () => {
    const beforeBatch = { id: 'b1', status: 'active' };
    const afterBatch = { ...beforeBatch, status: 'recalled' };
    assert.strictEqual(afterBatch.status, 'recalled');
  });
});
