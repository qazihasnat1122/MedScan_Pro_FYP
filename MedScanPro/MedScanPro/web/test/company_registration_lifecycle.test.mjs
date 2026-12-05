import { describe, it } from 'node:test';
import assert from 'node:assert';
import {
  CompanyRegistrationSchema,
  CompanySelfRegistrationSchema,
  CompanyStatusUpdateSchema,
} from '../lib/validation/company.js';
import { isAdmin, isSuperAdmin, canManageCompany } from '../lib/types/roles.js';

describe('Company Self-Registration Lifecycle & Security Invariants', () => {
  const validRegistrationPayload = {
    companyName: 'Bayer Pakistan (Pvt) Ltd',
    registrationNumber: 'ML-0089-PK',
    contactEmail: 'regulatory@bayer.pk',
    password: 'SecurePassword123!',
    confirmPassword: 'SecurePassword123!',
    address: 'Plot 45, Korangi Industrial Area, Karachi',
  };

  it('1. Valid company registration payload passes schema validation', () => {
    const result = CompanySelfRegistrationSchema.safeParse(validRegistrationPayload);
    assert.strictEqual(result.success, true);
    if (result.success) {
      assert.strictEqual(result.data.companyName, 'Bayer Pakistan (Pvt) Ltd');
      assert.strictEqual(result.data.registrationNumber, 'ML-0089-PK');
      assert.strictEqual(result.data.contactEmail, 'regulatory@bayer.pk');
    }
  });

  it('2. Password mismatch fails schema validation with specific field error', () => {
    const invalid = {
      ...validRegistrationPayload,
      confirmPassword: 'DifferentPassword123!',
    };
    const result = CompanySelfRegistrationSchema.safeParse(invalid);
    assert.strictEqual(result.success, false);
    if (!result.success) {
      const matchErr = result.error.errors.find((e) => e.path.includes('confirmPassword'));
      assert.ok(matchErr, 'Should have confirmPassword mismatch error');
      assert.strictEqual(matchErr.message, 'Passwords do not match');
    }
  });

  it('3. Password shorter than 8 characters is strictly rejected', () => {
    const invalid = {
      ...validRegistrationPayload,
      password: 'short',
      confirmPassword: 'short',
    };
    const result = CompanySelfRegistrationSchema.safeParse(invalid);
    assert.strictEqual(result.success, false);
    if (!result.success) {
      const pwdErr = result.error.errors.find((e) => e.path.includes('password'));
      assert.ok(pwdErr, 'Should flag password length requirement');
    }
  });

  it('4. Invalid or malformed corporate email is rejected', () => {
    const invalid = {
      ...validRegistrationPayload,
      contactEmail: 'not-an-email-at-all',
    };
    const result = CompanySelfRegistrationSchema.safeParse(invalid);
    assert.strictEqual(result.success, false);
  });

  it('5. Invalid license characters are rejected', () => {
    const invalid = {
      ...validRegistrationPayload,
      registrationNumber: 'ML<script>alert(1)</script>',
    };
    const result = CompanySelfRegistrationSchema.safeParse(invalid);
    assert.strictEqual(result.success, false);
  });

  it('6. Client-supplied status="approved" is stripped or ignored (anti-tamper invariant)', () => {
    const malicious = {
      ...validRegistrationPayload,
      status: 'approved',
      platformRole: 'admin',
    };
    const result = CompanySelfRegistrationSchema.safeParse(malicious);
    assert.strictEqual(result.success, true);
    if (result.success) {
      // The schema does not include status or platformRole, preventing client override
      assert.strictEqual(result.data.status, undefined);
      assert.strictEqual(result.data.platformRole, undefined);
    }
  });

  it('7. Admin approval state machine permits pending -> approved / rejected / suspended', () => {
    assert.strictEqual(
      CompanyStatusUpdateSchema.safeParse({ status: 'approved' }).success,
      true
    );
    assert.strictEqual(
      CompanyStatusUpdateSchema.safeParse({
        status: 'rejected',
        reason: 'Invalid DRAP manufacturing license documentation',
      }).success,
      true
    );
    assert.strictEqual(
      CompanyStatusUpdateSchema.safeParse({
        status: 'suspended',
        reason: 'Temporary regulatory audit pause',
      }).success,
      true
    );
    // Arbitrary statuses are blocked
    assert.strictEqual(
      CompanyStatusUpdateSchema.safeParse({ status: 'vip_bypass' }).success,
      false
    );
  });

  it('8. Cross-role boundary: company user cannot execute admin actions', () => {
    assert.strictEqual(isAdmin('company_user'), false);
    assert.strictEqual(isSuperAdmin('company_user'), false);
    assert.strictEqual(canManageCompany('company_owner'), true);
    assert.strictEqual(canManageCompany('regulatory_officer'), false);
  });
});
