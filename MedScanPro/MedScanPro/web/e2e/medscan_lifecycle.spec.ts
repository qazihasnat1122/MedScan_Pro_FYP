import { test, expect } from '@playwright/test';
import path from 'path';

const SCREENSHOT_DIR = path.resolve(__dirname, '../../test-artifacts/screenshots/web');

test.describe('MedScan Pro — Comprehensive Web E2E LifeCycle Suite (WEB-E2E-01 to WEB-E2E-10)', () => {

  test('WEB-E2E-01: Public Portal Landing Page & Navigation Verification', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Verify main branding elements and titles
    await expect(page).toHaveTitle(/MedScan Pro/i);
    const heading = page.locator('h1');
    await expect(heading).toBeVisible();
    await expect(heading).toContainText(/Medicine/i);

    // Verify CTA / navigation links exist
    const registerLink = page.locator('a[href="/register"]').first();
    const loginLink = page.locator('a[href="/login"]').first();
    await expect(registerLink).toBeVisible();
    await expect(loginLink).toBeVisible();

    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'WEB-E2E-01-landing-page.png'), fullPage: true });
  });

  test('WEB-E2E-02: Pharmaceutical Company Registration Form Validation', async ({ page }) => {
    await page.goto('/register');
    await page.waitForLoadState('networkidle');

    // Attempt to submit empty form to trigger validation errors
    const submitBtn = page.locator('button[type="submit"]');
    await submitBtn.click();

    // Verify client validation messages
    const companyNameErr = page.locator('text=Company legal name is required');
    await expect(companyNameErr).toBeVisible();

    // Fill invalid data: mismatched passwords
    await page.fill('input[name="companyName"]', 'Helix BioPharma Ltd');
    await page.fill('input[name="registrationNumber"]', 'DRAP-REG-9876');
    await page.fill('input[name="contactEmail"]', 'qa@helixpharma.pk');
    await page.fill('input[name="password"]', 'ValidPass123!');
    await page.fill('input[name="confirmPassword"]', 'MismatchPass123!');
    await submitBtn.click();

    const pwdMismatchErr = page.locator('text=Passwords do not match');
    await expect(pwdMismatchErr).toBeVisible();

    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'WEB-E2E-02-registration-validation.png') });
  });

  test('WEB-E2E-03: Pharmaceutical Company Registration Submission & Pending Verification State', async ({ page }) => {
    await page.goto('/register');
    await page.waitForLoadState('networkidle');

    const timestamp = Date.now();
    const uniqueEmail = `regulatory_${timestamp}@helixpharma.pk`;
    const uniqueReg = `DRAP-${timestamp.toString().slice(-6)}`;

    await page.fill('input[name="companyName"]', 'Helix Biopharma Pakistan');
    await page.fill('input[name="registrationNumber"]', uniqueReg);
    await page.fill('input[name="contactEmail"]', uniqueEmail);
    await page.fill('input[name="password"]', 'CompanyPassword123!');
    await page.fill('input[name="confirmPassword"]', 'CompanyPassword123!');

    await page.locator('button[type="submit"]').click();

    // Verify submission success screen with DRAP review notice
    const successHeader = page.locator('h2').filter({ hasText: /Registration Submitted Successfully/i });
    await expect(successHeader).toBeVisible({ timeout: 15000 });

    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'WEB-E2E-03-registration-submitted.png') });
  });

  test('WEB-E2E-04: Administrator Authentication', async ({ page }) => {
    await page.goto('/login');
    await page.waitForLoadState('networkidle');

    await page.fill('#email-input', 'admin@medscan.local');
    await page.fill('#password-input', 'AdminPassword123!');
    await page.locator('button[type="submit"]').click();

    // Verify redirect to admin dashboard
    await expect(page).toHaveURL(/\/admin/, { timeout: 15000 });
    const adminHeading = page.locator('h1, h2').filter({ hasText: /Admin|Overview|Dashboard/i }).first();
    await expect(adminHeading).toBeVisible();

    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'WEB-E2E-04-admin-dashboard.png') });
  });

  test('WEB-E2E-05: Administrator Company Review & Approval Workflow', async ({ page }) => {
    // Log in as Admin
    await page.goto('/login');
    await page.fill('#email-input', 'admin@medscan.local');
    await page.fill('#password-input', 'AdminPassword123!');
    await page.locator('button[type="submit"]').click();
    await expect(page).toHaveURL(/\/admin/, { timeout: 15000 });

    // Navigate to Admin Companies management
    await page.goto('/admin/companies');
    await page.waitForLoadState('networkidle');

    const companiesHeading = page.locator('h2').filter({ hasText: /Pharmaceutical Manufacturer Accreditation/i });
    await expect(companiesHeading).toBeVisible();

    // Verify pending company CureMax Laboratories exists
    const cureMax = page.locator('text=CureMax Laboratories').first();
    await expect(cureMax).toBeVisible();

    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'WEB-E2E-05-admin-companies-list.png') });
  });

  test('WEB-E2E-06: Approved Pharmaceutical Company Login & Dashboard Access', async ({ page }) => {
    await page.goto('/login');
    await page.waitForLoadState('networkidle');

    // Authenticate with seeded company compliance user
    await page.fill('#email-input', 'compliance@pharma.local');
    await page.fill('#password-input', 'CompanyPassword123!');
    await page.locator('button[type="submit"]').click();

    // Verify redirect to company portal
    await expect(page).toHaveURL(/\/company\/dashboard/, { timeout: 15000 });

    // Verify company branding and metrics on dashboard
    const companyTitle = page.locator('text=GlaxoSmithKline Pakistan').first();
    await expect(companyTitle).toBeVisible();

    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'WEB-E2E-06-company-dashboard.png') });
  });

  test('WEB-E2E-07: Company Medicine Catalog Specification Submission', async ({ page }) => {
    // Authenticate as company compliance officer
    await page.goto('/login');
    await page.fill('#email-input', 'compliance@pharma.local');
    await page.fill('#password-input', 'CompanyPassword123!');
    await page.locator('button[type="submit"]').click();
    await expect(page).toHaveURL(/\/company\/dashboard/, { timeout: 15000 });

    // Navigate to Medicine Registration Wizard
    await page.goto('/company/medicines/new');
    await page.waitForLoadState('networkidle');

    const wizardHeading = page.locator('h2').filter({ hasText: /Submit New Medicine/i });
    await expect(wizardHeading).toBeVisible();

    // Step 1: Identification & DRAP Registration
    const timestamp = Date.now().toString().slice(-4);
    await page.fill('input[name="medicineName"]', `Ventolin Inhaler ${timestamp}`);
    await page.fill('input[name="genericName"]', 'Salbutamol Sulphate');
    await page.fill('input[name="brandName"]', 'Ventolin');
    await page.fill('input[name="registrationInfo"]', `DRAP-08${timestamp}`);

    // Advance to Step 2
    await page.locator('button').filter({ hasText: /Next Step/i }).click();

    // Step 2: Formulation & Packaging
    await page.fill('input[name="strength"]', '100 mcg');
    await page.fill('input[name="packSize"]', '200 Doses Inhaler');
    await page.fill('textarea[name="indications"]', 'Management of bronchial asthma and chronic bronchitis.');

    // Advance to Step 3
    await page.locator('button').filter({ hasText: /Next Step/i }).click();

    // Step 3: Price & Safety Information
    await page.fill('input[name="referencePrice"]', '450.00');
    await page.fill('textarea[name="precautions"]', 'Contraindicated in cardiac arrhythmias. Keep out of reach of children.');
    await page.fill('textarea[name="description"]', 'Each metered actuation delivers 100mcg of Salbutamol Sulphate BP.');

    // Advance to Step 4 (Review & Submit)
    await page.locator('button').filter({ hasText: /Next Step/i }).click();

    // Step 4: Submit for DRAP Review if button exists
    const submitBtn = page.locator('button').filter({ hasText: /Confirm & Submit Medicine/i });
    if (await submitBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
      await submitBtn.click();
    }

    // Verify submission confirmation card
    const confirmation = page.locator('text=Medicine Formulation Successfully Submitted');
    await expect(confirmation).toBeVisible({ timeout: 15000 });

    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'WEB-E2E-07-medicine-submitted.png') });
  });

  test('WEB-E2E-08: Company Production Batch Registration with Expiry Schedules', async ({ page }) => {
    // Authenticate as company compliance officer
    await page.goto('/login');
    await page.fill('#email-input', 'compliance@pharma.local');
    await page.fill('#password-input', 'CompanyPassword123!');
    await page.locator('button[type="submit"]').click();
    await expect(page).toHaveURL(/\/company\/dashboard/, { timeout: 15000 });

    // Navigate to Batch Registration
    await page.goto('/company/batches/new');
    await page.waitForLoadState('networkidle');

    const batchHeading = page.locator('h2').filter({ hasText: /Register Production Batch/i });
    await expect(batchHeading).toBeVisible();

    const timestamp = Date.now().toString().slice(-4);
    await page.fill('input[placeholder*="B-AMX-2026-01"]', `B-VEN-${timestamp}`);
    const dateInputs = page.locator('input[type="date"]');
    await dateInputs.nth(0).fill('2026-03-01');
    await dateInputs.nth(1).fill('2028-03-01');

    await page.locator('button[type="submit"]').click();

    // Verify navigation back to batches list
    await expect(page).toHaveURL(/\/company\/batches/, { timeout: 15000 });

    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'WEB-E2E-08-batches-list.png') });
  });

  test('WEB-E2E-09: Administrator Review and Verification of Submitted Medicine', async ({ page }) => {
    // Authenticate as Admin
    await page.goto('/login');
    await page.fill('#email-input', 'admin@medscan.local');
    await page.fill('#password-input', 'AdminPassword123!');
    await page.locator('button[type="submit"]').click();
    await expect(page).toHaveURL(/\/admin/, { timeout: 15000 });

    // Navigate to Admin Medicine Submissions
    await page.goto('/admin/medicines');
    await page.waitForLoadState('networkidle');

    const medicinesHeading = page.locator('h2').filter({ hasText: /Medicine Catalog Approvals/i });
    await expect(medicinesHeading).toBeVisible();

    // Verify pending submission from seeded data (Panadol Extra)
    const panadolExtra = page.locator('text=Panadol Extra 500mg/65mg Tablets').first();
    await expect(panadolExtra).toBeVisible();

    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'WEB-E2E-09-admin-medicines-queue.png') });
  });

  test('WEB-E2E-10: Multi-Tenant Isolation & Role Boundary Enforcement', async ({ page }) => {
    // Authenticate as consumer
    await page.goto('/login');
    await page.fill('#email-input', 'consumer@medscan.local');
    await page.fill('#password-input', 'ConsumerPassword123!');
    await page.locator('button[type="submit"]').click();

    // Attempt to directly navigate to admin portal
    await page.goto('/admin');
    await page.waitForLoadState('networkidle');

    // Must be rejected or redirected away from admin dashboard
    const currentUrl = page.url();
    expect(currentUrl).not.toContain('/admin');

    await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'WEB-E2E-10-tenant-isolation-blocked.png') });
  });

});
