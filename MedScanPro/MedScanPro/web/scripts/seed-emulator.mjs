#!/usr/bin/env node
/**
 * MedScan Pro — FYP Local Emulator Synthetic Data Seed Script
 *
 * Populates Firebase Local Emulators (Auth + Firestore) with:
 * - 5 Multi-Role Users (Super Admin, Central Admin, Company Owner, Compliance Officer, Consumer)
 * - 3 Pharmaceutical Companies (GSK Pakistan, Getz Pharma, CureMax Labs)
 * - Company Memberships with RBAC scoping
 * - 3 Verified Medicines (Panadol 500mg, Augmentin 625mg, Getryl 2mg)
 * - 1 Pending Medicine Submission (for interactive Admin review demo)
 * - 3 Batches (Active Panadol, Active Augmentin, Recalled Panadol)
 * - 1 Pending Batch Submission & 1 Recall Request
 * - Public Safety Alerts (Mobile-compatible critical & info alerts)
 * - Compliance Audit Logs
 *
 * Fully idempotent: safe to run multiple times without duplication or error.
 */

// Set emulator environment variables if not already provided
process.env.FIREBASE_AUTH_EMULATOR_HOST = process.env.FIREBASE_AUTH_EMULATOR_HOST || '127.0.0.1:9099';
process.env.FIRESTORE_EMULATOR_HOST = process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8085';
process.env.FIREBASE_STORAGE_EMULATOR_HOST = process.env.FIREBASE_STORAGE_EMULATOR_HOST || '127.0.0.1:9199';
process.env.GCLOUD_PROJECT = process.env.GCLOUD_PROJECT || 'demo-medscan-local';

import admin from 'firebase-admin';

if (!admin.apps.length) {
  admin.initializeApp({
    projectId: process.env.GCLOUD_PROJECT,
  });
}

const auth = admin.auth();
const db = admin.firestore();

console.log('===============================================================');
console.log(' MEDSCAN PRO — LOCAL EMULATOR SEEDING UTILITY');
console.log(` Target Project : ${process.env.GCLOUD_PROJECT}`);
console.log(` Auth Host      : ${process.env.FIREBASE_AUTH_EMULATOR_HOST}`);
console.log(` Firestore Host : ${process.env.FIRESTORE_EMULATOR_HOST}`);
console.log('===============================================================\n');

async function seedUser({ uid, email, password, displayName, platformRole, companyId, companyRole }) {
  let userRecord;
  try {
    userRecord = await auth.getUserByEmail(email);
    console.log(`[AUTH] User '${email}' exists (uid: ${userRecord.uid}). Updating credentials...`);
    await auth.updateUser(userRecord.uid, {
      password,
      displayName,
    });
  } catch (err) {
    if (err.code === 'auth/user-not-found') {
      console.log(`[AUTH] Creating fresh user '${email}' (uid: ${uid})...`);
      userRecord = await auth.createUser({
        uid,
        email,
        password,
        displayName,
        emailVerified: true,
      });
    } else {
      throw err;
    }
  }

  const effectiveUid = userRecord.uid;
  const claims = {
    platformRole,
    ...(companyId ? { companyId } : {}),
    ...(companyRole ? { companyRole } : {}),
  };
  await auth.setCustomUserClaims(effectiveUid, claims);

  const nowIso = new Date().toISOString();
  await db.collection('users').doc(effectiveUid).set(
    {
      uid: effectiveUid,
      email,
      displayName,
      platformRole,
      ...(companyId ? { companyId } : {}),
      ...(companyRole ? { companyRole } : {}),
      updatedAt: nowIso,
      createdAt: nowIso,
    },
    { merge: true }
  );

  console.log(`  -> User '${email}' configured with role [${platformRole}]${companyRole ? ` and company [${companyId} / ${companyRole}]` : ''}`);
  return effectiveUid;
}

async function runSeed() {
  try {
    console.log('--- 1. SEEDING AUTH USERS & USER PROFILES ---');
    const superAdminUid = await seedUser({
      uid: 'usr_superadmin',
      email: 'superadmin@medscan.local',
      password: 'AdminPassword123!',
      displayName: 'System Super Admin',
      platformRole: 'super_admin',
    });

    const adminUid = await seedUser({
      uid: 'usr_admin',
      email: 'admin@medscan.local',
      password: 'AdminPassword123!',
      displayName: 'DRAP Central Admin',
      platformRole: 'admin',
    });

    const ownerUid = await seedUser({
      uid: 'usr_pharma_owner',
      email: 'owner@pharma.local',
      password: 'CompanyPassword123!',
      displayName: 'GSK Managing Director',
      platformRole: 'company_user',
      companyId: 'comp_gs_pakistan',
      companyRole: 'company_owner',
    });

    const complianceUid = await seedUser({
      uid: 'usr_pharma_compliance',
      email: 'compliance@pharma.local',
      password: 'CompanyPassword123!',
      displayName: 'GSK Regulatory Officer',
      platformRole: 'company_user',
      companyId: 'comp_gs_pakistan',
      companyRole: 'regulatory_officer',
    });

    const consumerUid = await seedUser({
      uid: 'usr_consumer',
      email: 'consumer@medscan.local',
      password: 'ConsumerPassword123!',
      displayName: 'Ahmad Consumer',
      platformRole: 'consumer',
    });

    console.log('\n--- 2. SEEDING PHARMACEUTICAL COMPANIES ---');
    const companies = [
      {
        id: 'comp_gs_pakistan',
        companyName: 'GlaxoSmithKline Pakistan',
        registrationNumber: 'ML-0021-PK',
        address: '35 Dockyard Road, West Wharf, Karachi',
        contactEmail: 'info.pk@gsk.com',
        contactPhone: '+92-21-111-475-725',
        website: 'https://pk.gsk.com',
        status: 'approved',
        ownerId: ownerUid,
        createdAt: '2026-01-10T08:00:00.000Z',
        updatedAt: '2026-01-10T08:00:00.000Z',
        approvedAt: '2026-01-12T10:00:00.000Z',
        approvedBy: adminUid,
      },
      {
        id: 'comp_getz_pharma',
        companyName: 'Getz Pharma Pakistan',
        registrationNumber: 'ML-0084-PK',
        address: 'Plot 29-30/27, Korangi Industrial Area, Karachi',
        contactEmail: 'corporate@getzpharma.com',
        contactPhone: '+92-21-386-263-71',
        website: 'https://getzpharma.com',
        status: 'approved',
        ownerId: adminUid,
        createdAt: '2026-01-15T09:00:00.000Z',
        updatedAt: '2026-01-15T09:00:00.000Z',
        approvedAt: '2026-01-16T11:00:00.000Z',
        approvedBy: adminUid,
      },
      {
        id: 'comp_pending_cure',
        companyName: 'CureMax Laboratories',
        registrationNumber: 'ML-0999-PK',
        address: 'Industrial Estate, Hayatabad, Peshawar',
        contactEmail: 'admin@curemax.pk',
        contactPhone: '+92-91-589-0123',
        website: 'https://curemax.pk',
        status: 'pending',
        ownerId: ownerUid,
        createdAt: '2026-02-01T12:00:00.000Z',
        updatedAt: '2026-02-01T12:00:00.000Z',
      },
    ];

    for (const comp of companies) {
      await db.collection('companies').doc(comp.id).set(comp, { merge: true });
      console.log(`  -> Company '${comp.companyName}' (${comp.id}) seeded with status [${comp.status}].`);
    }

    console.log('\n--- 3. SEEDING COMPANY MEMBERSHIPS ---');
    const members = [
      {
        companyId: 'comp_gs_pakistan',
        uid: ownerUid,
        data: {
          uid: ownerUid,
          companyId: 'comp_gs_pakistan',
          companyRole: 'company_owner',
          joinedAt: '2026-01-10T08:00:00.000Z',
        },
      },
      {
        companyId: 'comp_gs_pakistan',
        uid: complianceUid,
        data: {
          uid: complianceUid,
          companyId: 'comp_gs_pakistan',
          companyRole: 'regulatory_officer',
          invitedBy: ownerUid,
          joinedAt: '2026-01-11T09:00:00.000Z',
        },
      },
    ];

    for (const m of members) {
      await db.collection('companies').doc(m.companyId).collection('members').doc(m.uid).set(m.data, { merge: true });
      console.log(`  -> Member '${m.uid}' assigned role [${m.data.companyRole}] in '${m.companyId}'.`);
    }

    console.log('\n--- 4. SEEDING VERIFIED MEDICINES ---');
    const medicines = [
      {
        id: 'med_panadol_500',
        medicineName: 'Panadol 500mg Tablets',
        genericName: 'Paracetamol',
        brandName: 'Panadol',
        companyName: 'GlaxoSmithKline Pakistan',
        manufacturerId: 'comp_gs_pakistan',
        strength: '500mg',
        dosageForm: 'Tablet',
        registrationInfo: '012345',
        packSize: '200 Tablets (20 x 10s Blister Pack)',
        indications: 'Relief of mild to moderate pain, headache, and reduction of fever.',
        storageCondition: 'Store below 30°C in a dry place protected from direct sunlight.',
        precautions: 'Do not exceed 4000mg in 24 hours. Hepatotoxicity risk with high dose.',
        description: 'Fast-acting analgesic and antipyretic for everyday pain and fever relief.',
        referencePrice: 3.50,
        status: 'approved',
        createdAt: '2026-01-20T10:00:00.000Z',
        updatedAt: '2026-01-20T10:00:00.000Z',
      },
      {
        id: 'med_augmentin_625',
        medicineName: 'Augmentin 625mg Tablets',
        genericName: 'Amoxicillin + Clavulanic Acid',
        brandName: 'Augmentin',
        companyName: 'GlaxoSmithKline Pakistan',
        manufacturerId: 'comp_gs_pakistan',
        strength: '625mg',
        dosageForm: 'Tablet',
        registrationInfo: '023456',
        packSize: '14 Tablets (2 x 7s Blister Pack)',
        indications: 'Treatment of respiratory tract, urinary tract, skin, and soft tissue infections.',
        storageCondition: 'Store below 25°C, protect from moisture and light.',
        precautions: 'Contraindicated in patients with history of penicillin hypersensitivity or jaundice.',
        description: 'Broad-spectrum antibacterial combination for susceptible bacterial infections.',
        referencePrice: 28.50,
        status: 'approved',
        createdAt: '2026-01-22T11:00:00.000Z',
        updatedAt: '2026-01-22T11:00:00.000Z',
      },
      {
        id: 'med_getryl_2mg',
        medicineName: 'Getryl 2mg Tablets',
        genericName: 'Glimepiride',
        brandName: 'Getryl',
        companyName: 'Getz Pharma Pakistan',
        manufacturerId: 'comp_getz_pharma',
        strength: '2mg',
        dosageForm: 'Tablet',
        registrationInfo: '034567',
        packSize: '30 Tablets',
        indications: 'Adjunct to diet and exercise to improve glycemic control in adults with type 2 diabetes.',
        storageCondition: 'Store below 30°C in a dry place.',
        precautions: 'Risk of hypoglycemia. Regular blood glucose monitoring recommended.',
        description: 'Sulfonylurea oral hypoglycemic agent for effective glycemic control.',
        referencePrice: 12.00,
        status: 'approved',
        createdAt: '2026-01-25T14:00:00.000Z',
        updatedAt: '2026-01-25T14:00:00.000Z',
      },
    ];

    for (const med of medicines) {
      await db.collection('medicines').doc(med.id).set(med, { merge: true });
      console.log(`  -> Medicine '${med.medicineName}' (${med.id}) seeded.`);
    }

    console.log('\n--- 5. SEEDING MEDICINE SUBMISSIONS (FOR ADMIN REVIEW DEMO) ---');
    const medicineSubmissions = [
      {
        id: 'sub_panadol_extra',
        medicineName: 'Panadol Extra 500mg/65mg Tablets',
        genericName: 'Paracetamol + Caffeine',
        brandName: 'Panadol Extra',
        companyName: 'GlaxoSmithKline Pakistan',
        companyId: 'comp_gs_pakistan',
        manufacturerId: 'comp_gs_pakistan',
        strength: '500mg / 65mg',
        dosageForm: 'Tablet',
        registrationInfo: '018999',
        packSize: '100 Tablets',
        indications: 'Extra strong pain relief for migraine, backache, and toothache.',
        storageCondition: 'Store below 30°C',
        precautions: 'Contains caffeine. Avoid excessive tea/coffee intake.',
        description: 'Paracetamol enhanced with caffeine for targeted pain management.',
        referencePrice: 5.50,
        submittedBy: complianceUid,
        status: 'pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ];

    for (const sub of medicineSubmissions) {
      await db.collection('medicine_submissions').doc(sub.id).set(sub, { merge: true });
      console.log(`  -> Medicine Submission '${sub.medicineName}' seeded with status [${sub.status}].`);
    }

    console.log('\n--- 6. SEEDING PRODUCTION & RECALLED BATCHES ---');
    const batches = [
      {
        id: 'batch_pan_2026_01',
        batchNumber: 'B-PAN-2026',
        medicineId: 'med_panadol_500',
        manufacturerId: 'comp_gs_pakistan',
        identifiers: ['B-PAN-2026', '012345', 'PAN-2026-QR'],
        manufacturingDate: '2026-01-15T00:00:00.000Z',
        expiryDate: '2028-01-15T00:00:00.000Z',
        status: 'active',
        createdAt: '2026-01-20T10:30:00.000Z',
        updatedAt: '2026-01-20T10:30:00.000Z',
      },
      {
        id: 'batch_pan_recalled',
        batchNumber: 'B-RECALL-99',
        medicineId: 'med_panadol_500',
        manufacturerId: 'comp_gs_pakistan',
        identifiers: ['B-RECALL-99', 'RECALL-99-QR'],
        manufacturingDate: '2025-10-01T00:00:00.000Z',
        expiryDate: '2027-10-01T00:00:00.000Z',
        status: 'recalled',
        createdAt: '2025-10-05T08:00:00.000Z',
        updatedAt: '2026-02-10T14:00:00.000Z',
      },
      {
        id: 'batch_aug_2026_01',
        batchNumber: 'B-AUG-2026',
        medicineId: 'med_augmentin_625',
        manufacturerId: 'comp_gs_pakistan',
        identifiers: ['B-AUG-2026', '023456', 'AUG-2026-QR'],
        manufacturingDate: '2026-01-20T00:00:00.000Z',
        expiryDate: '2028-01-20T00:00:00.000Z',
        status: 'active',
        createdAt: '2026-01-22T12:00:00.000Z',
        updatedAt: '2026-01-22T12:00:00.000Z',
      },
    ];

    for (const b of batches) {
      await db.collection('batches').doc(b.id).set(b, { merge: true });
      console.log(`  -> Batch '${b.batchNumber}' (${b.id}) seeded with status [${b.status}].`);
    }

    console.log('\n--- 7. SEEDING RECALL REQUESTS ---');
    const recallRequests = [
      {
        id: 'recall_req_pan_99',
        batchId: 'batch_pan_recalled',
        medicineId: 'med_panadol_500',
        companyId: 'comp_gs_pakistan',
        requestedBy: complianceUid,
        reason: 'Packaging seal failure detected during post-market surveillance. Suspected contamination risk.',
        status: 'executed',
        executedBy: adminUid,
        executedAt: '2026-02-10T14:00:00.000Z',
        createdAt: '2026-02-09T09:00:00.000Z',
        updatedAt: '2026-02-10T14:00:00.000Z',
      },
    ];

    for (const r of recallRequests) {
      await db.collection('recall_requests').doc(r.id).set(r, { merge: true });
      console.log(`  -> Recall Request '${r.id}' seeded with status [${r.status}].`);
    }

    console.log('\n--- 8. SEEDING PUBLIC SAFETY ALERTS ---');
    const alerts = [
      {
        id: 'alert_pan_recall_99',
        title: 'Urgent Recall: Panadol 500mg Batch B-RECALL-99',
        message: 'DRAP and GlaxoSmithKline have issued a nationwide recall for Panadol 500mg batch B-RECALL-99 due to suspected packaging seal defect. Return to pharmacy immediately.',
        level: 'CRITICAL',
        relatedMedicineId: 'med_panadol_500',
        relatedBatchId: 'batch_pan_recalled',
        createdAt: new Date().toISOString(),
        createdBy: adminUid,
      },
      {
        id: 'alert_general_drap',
        title: 'DRAP Verification Advisory: Verify Medicine Barcodes',
        message: 'Always use MedScan Pro mobile app to verify 2D DataMatrix and barcodes on pharmaceutical cartons before consumption.',
        level: 'INFO',
        createdAt: new Date().toISOString(),
        createdBy: adminUid,
      },
    ];

    for (const a of alerts) {
      await db.collection('alerts').doc(a.id).set(a, { merge: true });
      console.log(`  -> Safety Alert '${a.title}' (${a.id}) seeded with level [${a.level}].`);
    }

    console.log('\n--- 9. SEEDING AUDIT LOGS ---');
    const auditLogs = [
      {
        id: 'log_seed_init',
        action: 'SYSTEM_SEED_INITIALIZED',
        actorUid: superAdminUid,
        actorRole: 'super_admin',
        targetCollection: 'system',
        targetId: 'seed',
        timestamp: new Date().toISOString(),
        metadata: {
          environment: 'local_emulator',
          project: process.env.GCLOUD_PROJECT,
        },
      },
    ];

    for (const log of auditLogs) {
      await db.collection('audit_logs').doc(log.id).set(log, { merge: true });
      console.log(`  -> Audit Log '${log.action}' recorded.`);
    }

    console.log('\n===============================================================');
    console.log(' SEEDING COMPLETED SUCCESSFULLY — 100% IDEMPOTENT & READY');
    console.log('===============================================================');
    process.exit(0);
  } catch (err) {
    console.error('\n[SEED ERROR] Failed to seed emulator:', err);
    process.exit(1);
  }
}

runSeed();
