#!/usr/bin/env node
/**
 * MedScan Pro — FYP Local QR Module Demo Dataset Seed Script
 *
 * Adds 14 new demo medicines and 17 batches to the existing local Firestore emulator:
 * - Total medicines after seeding: 17 medicines
 * - Total batches after seeding: 20 batches (17 active, 2 recalled, 1 expired)
 *
 * Safety & Invariant Guarantees:
 * - STRICTLY LOCAL EMULATORS ONLY (demo-medscan-local on 127.0.0.1:8085)
 * - Non-destructive: preserves existing users, companies, Panadol, Augmentin, Getryl
 * - Idempotent: safe to run multiple times using merge: true
 * - Synthetic/Demo Disclaimer attached to all demo records
 */

process.env.FIREBASE_AUTH_EMULATOR_HOST = process.env.FIREBASE_AUTH_EMULATOR_HOST || '127.0.0.1:9099';
process.env.FIRESTORE_EMULATOR_HOST = process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8085';
process.env.FIREBASE_STORAGE_EMULATOR_HOST = process.env.FIREBASE_STORAGE_EMULATOR_HOST || '127.0.0.1:9199';
process.env.GCLOUD_PROJECT = 'demo-medscan-local';

if (process.env.GCLOUD_PROJECT !== 'demo-medscan-local') {
  console.error('[CRITICAL] Target project is not demo-medscan-local! Aborting.');
  process.exit(1);
}

import admin from 'firebase-admin';

if (!admin.apps.length) {
  admin.initializeApp({
    projectId: 'demo-medscan-local',
  });
}

const db = admin.firestore();

console.log('===============================================================');
console.log(' MEDSCAN PRO — SEEDING LOCAL QR DEMO DATASET');
console.log(' Target Project : demo-medscan-local');
console.log(' Firestore Host : ' + process.env.FIRESTORE_EMULATOR_HOST);
console.log('===============================================================\n');

const demoMedicines = [
  // Analgesic / Antipyretic
  {
    id: 'med_disprin_300',
    medicineName: 'Disprin 300mg Soluble Tablets',
    genericName: 'Aspirin (Acetylsalicylic Acid)',
    brandName: 'Disprin',
    companyName: 'Reckitt Benckiser Pakistan',
    manufacturerId: 'comp_reckitt_pk',
    strength: '300mg',
    dosageForm: 'Soluble Tablet',
    registrationInfo: 'DEMO-REG-019201',
    packSize: '100 Tablets (10 x 10s Strips)',
    indications: 'Relief of mild to moderate pain, headache, and reduction of fever.',
    storageCondition: 'Store below 25°C in a dry place. Protect from moisture.',
    precautions: 'Do not use in children under 16 due to Reye syndrome risk.',
    description: 'Fast-dissolving effervescent analgesic formulation for pain relief.',
    referencePrice: 2.20,
    status: 'approved',
    isDemoRecord: true,
    createdAt: '2026-01-20T10:00:00.000Z',
    updatedAt: '2026-01-20T10:00:00.000Z',
  },
  {
    id: 'med_brufen_400',
    medicineName: 'Brufen 400mg Tablets',
    genericName: 'Ibuprofen',
    brandName: 'Brufen',
    companyName: 'Abbott Laboratories Pakistan',
    manufacturerId: 'comp_abbott_pk',
    strength: '400mg',
    dosageForm: 'Film-Coated Tablet',
    registrationInfo: 'DEMO-REG-014522',
    packSize: '30 Tablets (3 x 10s Blister Pack)',
    indications: 'Relief of inflammatory pain, arthritis, dental pain, and dysmenorrhea.',
    storageCondition: 'Store below 30°C in a cool and dry place.',
    precautions: 'Use with caution in patients with history of gastrointestinal ulceration.',
    description: 'Non-steroidal anti-inflammatory drug (NSAID) with analgesic and antipyretic properties.',
    referencePrice: 5.50,
    status: 'approved',
    isDemoRecord: true,
    createdAt: '2026-01-20T10:00:00.000Z',
    updatedAt: '2026-01-20T10:00:00.000Z',
  },

  // Antibiotics
  {
    id: 'med_azomax_500',
    medicineName: 'Azomax 500mg Capsules',
    genericName: 'Azithromycin',
    brandName: 'Azomax',
    companyName: 'Getz Pharma Pakistan',
    manufacturerId: 'comp_getz_pharma',
    strength: '500mg',
    dosageForm: 'Capsule',
    registrationInfo: 'DEMO-REG-025611',
    packSize: '6 Capsules (1 x 6s Blister Pack)',
    indications: 'Upper and lower respiratory tract infections, skin and soft tissue infections.',
    storageCondition: 'Store below 30°C protected from light and moisture.',
    precautions: 'Complete full course. Caution in patients with hepatic impairment.',
    description: 'Macrolide antibacterial agent for once-daily dosing.',
    referencePrice: 65.00,
    status: 'approved',
    isDemoRecord: true,
    createdAt: '2026-01-22T11:00:00.000Z',
    updatedAt: '2026-01-22T11:00:00.000Z',
  },
  {
    id: 'med_cipro_500',
    medicineName: 'Cipro 500mg Tablets',
    genericName: 'Ciprofloxacin',
    brandName: 'Cipro',
    companyName: 'Bayer Pakistan',
    manufacturerId: 'comp_bayer_pk',
    strength: '500mg',
    dosageForm: 'Tablet',
    registrationInfo: 'DEMO-REG-021189',
    packSize: '10 Tablets (1 x 10s Blister Pack)',
    indications: 'Urinary tract infections, infectious diarrhea, respiratory tract infections.',
    storageCondition: 'Store below 25°C.',
    precautions: 'Maintain adequate hydration to prevent crystalluria. Avoid excessive sun exposure.',
    description: 'Broad-spectrum fluoroquinolone antibacterial formulation.',
    referencePrice: 32.00,
    status: 'approved',
    isDemoRecord: true,
    createdAt: '2026-01-22T11:00:00.000Z',
    updatedAt: '2026-01-22T11:00:00.000Z',
  },

  // Diabetes
  {
    id: 'med_gluce_500',
    medicineName: 'Glucophage 500mg Tablets',
    genericName: 'Metformin HCl',
    brandName: 'Glucophage',
    companyName: 'Merck Pakistan',
    manufacturerId: 'comp_merck_pk',
    strength: '500mg',
    dosageForm: 'Tablet',
    registrationInfo: 'DEMO-REG-031844',
    packSize: '50 Tablets (5 x 10s Blister Pack)',
    indications: 'Management of type 2 diabetes mellitus as monotherapy or combination therapy.',
    storageCondition: 'Store below 30°C in a dry place.',
    precautions: 'Contraindicated in severe renal impairment. Risk of lactic acidosis.',
    description: 'First-line biguanide antihyperglycemic oral medication.',
    referencePrice: 4.80,
    status: 'approved',
    isDemoRecord: true,
    createdAt: '2026-01-25T14:00:00.000Z',
    updatedAt: '2026-01-25T14:00:00.000Z',
  },

  // Blood Pressure / Cardiovascular
  {
    id: 'med_concor_5',
    medicineName: 'Concor 5mg Tablets',
    genericName: 'Bisoprolol Fumarate',
    brandName: 'Concor',
    companyName: 'Merck Pakistan',
    manufacturerId: 'comp_merck_pk',
    strength: '5mg',
    dosageForm: 'Film-Coated Tablet',
    registrationInfo: 'DEMO-REG-041002',
    packSize: '30 Tablets (3 x 10s Blister Pack)',
    indications: 'Hypertension and chronic stable angina pectoris.',
    storageCondition: 'Store below 30°C.',
    precautions: 'Do not stop abruptly. Contraindicated in cardiogenic shock or severe bradycardia.',
    description: 'Cardioselective beta-1 adrenergic receptor blocker.',
    referencePrice: 18.50,
    status: 'approved',
    isDemoRecord: true,
    createdAt: '2026-01-26T10:00:00.000Z',
    updatedAt: '2026-01-26T10:00:00.000Z',
  },
  {
    id: 'med_norvasc_5',
    medicineName: 'Norvasc 5mg Tablets',
    genericName: 'Amlodipine Besylate',
    brandName: 'Norvasc',
    companyName: 'Pfizer Pakistan',
    manufacturerId: 'comp_pfizer_pk',
    strength: '5mg',
    dosageForm: 'Tablet',
    registrationInfo: 'DEMO-REG-042190',
    packSize: '30 Tablets (3 x 10s Blister Pack)',
    indications: 'Hypertension and coronary artery disease.',
    storageCondition: 'Store below 25°C in original package.',
    precautions: 'Monitor for peripheral edema and dizziness during titration.',
    description: 'Dihydropyridine calcium channel blocker for blood pressure control.',
    referencePrice: 16.00,
    status: 'approved',
    isDemoRecord: true,
    createdAt: '2026-01-26T10:00:00.000Z',
    updatedAt: '2026-01-26T10:00:00.000Z',
  },
  {
    id: 'med_cozaar_50',
    medicineName: 'Cozaar 50mg Tablets',
    genericName: 'Losartan Potassium',
    brandName: 'Cozaar',
    companyName: 'Organon Pakistan',
    manufacturerId: 'comp_organon_pk',
    strength: '50mg',
    dosageForm: 'Tablet',
    registrationInfo: 'DEMO-REG-043381',
    packSize: '28 Tablets (2 x 14s Blister Pack)',
    indications: 'Hypertension, nephropathy in type 2 diabetic patients.',
    storageCondition: 'Store below 30°C.',
    precautions: 'Avoid in pregnancy (teratogenic potential). Monitor potassium levels.',
    description: 'Angiotensin II receptor antagonist (ARB) for cardiovascular therapy.',
    referencePrice: 22.00,
    status: 'approved',
    isDemoRecord: true,
    createdAt: '2026-01-26T10:00:00.000Z',
    updatedAt: '2026-01-26T10:00:00.000Z',
  },

  // Gastrointestinal / Anti-Ulcer
  {
    id: 'med_risek_20',
    medicineName: 'Risek 20mg Capsules',
    genericName: 'Omeprazole',
    brandName: 'Risek',
    companyName: 'Getz Pharma Pakistan',
    manufacturerId: 'comp_getz_pharma',
    strength: '20mg',
    dosageForm: 'Capsule',
    registrationInfo: 'DEMO-REG-051119',
    packSize: '14 Capsules (2 x 7s Alu-Alu Blister)',
    indications: 'Gastroesophageal reflux disease (GERD), gastric and duodenal ulcers.',
    storageCondition: 'Store below 25°C. Protect from light and moisture.',
    precautions: 'Take 30 minutes before breakfast. Prolonged use may affect B12 absorption.',
    description: 'Proton pump inhibitor (PPI) reducing gastric acid secretion.',
    referencePrice: 24.00,
    status: 'approved',
    isDemoRecord: true,
    createdAt: '2026-01-28T09:00:00.000Z',
    updatedAt: '2026-01-28T09:00:00.000Z',
  },
  {
    id: 'med_nexum_40',
    medicineName: 'Nexum 40mg Capsules',
    genericName: 'Esomeprazole',
    brandName: 'Nexum',
    companyName: 'Getz Pharma Pakistan',
    manufacturerId: 'comp_getz_pharma',
    strength: '40mg',
    dosageForm: 'Capsule',
    registrationInfo: 'DEMO-REG-052440',
    packSize: '14 Capsules (2 x 7s Alu-Alu Blister)',
    indications: 'Erosive esophagitis, Zollinger-Ellison syndrome, acid-related dyspepsia.',
    storageCondition: 'Store below 30°C in a dry place.',
    precautions: 'Swallow whole with liquid. Do not chew or crush pellets.',
    description: 'S-enantiomer proton pump inhibitor with high gastric bioavailability.',
    referencePrice: 31.00,
    status: 'approved',
    isDemoRecord: true,
    createdAt: '2026-01-28T09:00:00.000Z',
    updatedAt: '2026-01-28T09:00:00.000Z',
  },
  {
    id: 'med_motilium_10',
    medicineName: 'Motilium 10mg Tablets',
    genericName: 'Domperidone',
    brandName: 'Motilium',
    companyName: 'Johnson & Johnson Pakistan',
    manufacturerId: 'comp_jnj_pk',
    strength: '10mg',
    dosageForm: 'Tablet',
    registrationInfo: 'DEMO-REG-053912',
    packSize: '50 Tablets (5 x 10s Blister Pack)',
    indications: 'Relief of nausea, vomiting, epigastric fullness, and delayed gastric emptying.',
    storageCondition: 'Store below 30°C.',
    precautions: 'Use lowest effective dose for shortest duration. Cardiac risk warning in elderly.',
    description: 'Peripheral dopamine antagonist with prokinetic and antiemetic action.',
    referencePrice: 7.50,
    status: 'approved',
    isDemoRecord: true,
    createdAt: '2026-01-28T09:00:00.000Z',
    updatedAt: '2026-01-28T09:00:00.000Z',
  },

  // Respiratory / Allergy
  {
    id: 'med_zitem_10',
    medicineName: 'Zyrtec 10mg Tablets',
    genericName: 'Cetirizine Dihydrochloride',
    brandName: 'Zyrtec',
    companyName: 'GlaxoSmithKline Pakistan',
    manufacturerId: 'comp_gs_pakistan',
    strength: '10mg',
    dosageForm: 'Tablet',
    registrationInfo: 'DEMO-REG-061033',
    packSize: '20 Tablets (2 x 10s Blister Pack)',
    indications: 'Seasonal and perennial allergic rhinitis, chronic urticaria.',
    storageCondition: 'Store below 25°C.',
    precautions: 'May cause mild drowsiness in sensitive individuals.',
    description: 'Second-generation non-sedating histamine H1 receptor antagonist.',
    referencePrice: 8.00,
    status: 'approved',
    isDemoRecord: true,
    createdAt: '2026-01-30T10:00:00.000Z',
    updatedAt: '2026-01-30T10:00:00.000Z',
  },
  {
    id: 'med_ventolin_4',
    medicineName: 'Ventolin 4mg Tablets',
    genericName: 'Salbutamol',
    brandName: 'Ventolin',
    companyName: 'GlaxoSmithKline Pakistan',
    manufacturerId: 'comp_gs_pakistan',
    strength: '4mg',
    dosageForm: 'Tablet',
    registrationInfo: 'DEMO-REG-062145',
    packSize: '100 Tablets (10 x 10s Blister Pack)',
    indications: 'Relief of bronchospasm in bronchial asthma and COPD.',
    storageCondition: 'Store below 30°C. Protect from light.',
    precautions: 'May cause tremor or tachycardia at higher doses.',
    description: 'Selective beta-2 adrenergic agonist for bronchodilation.',
    referencePrice: 3.00,
    status: 'approved',
    isDemoRecord: true,
    createdAt: '2026-01-30T10:00:00.000Z',
    updatedAt: '2026-01-30T10:00:00.000Z',
  },

  // Statins / Cholesterol
  {
    id: 'med_lipitor_20',
    medicineName: 'Lipitor 20mg Tablets',
    genericName: 'Atorvastatin Calcium',
    brandName: 'Lipitor',
    companyName: 'Pfizer Pakistan',
    manufacturerId: 'comp_pfizer_pk',
    strength: '20mg',
    dosageForm: 'Tablet',
    registrationInfo: 'DEMO-REG-071590',
    packSize: '30 Tablets (3 x 10s Blister Pack)',
    indications: 'Hypercholesterolemia, prevention of cardiovascular events in high-risk patients.',
    storageCondition: 'Store below 25°C.',
    precautions: 'Perform liver function tests periodically. Report unexplained muscle pain.',
    description: 'HMG-CoA reductase inhibitor for lipid management.',
    referencePrice: 38.00,
    status: 'approved',
    isDemoRecord: true,
    createdAt: '2026-02-01T10:00:00.000Z',
    updatedAt: '2026-02-01T10:00:00.000Z',
  },
  {
    id: 'med_flagyl_400',
    medicineName: 'Flagyl 400mg Tablets',
    genericName: 'Metronidazole',
    brandName: 'Flagyl',
    companyName: 'Sanofi-Aventis Pakistan',
    manufacturerId: 'comp_sanofi_pk',
    strength: '400mg',
    dosageForm: 'Tablet',
    registrationInfo: 'DEMO-REG-081190',
    packSize: '20 Tablets (2 x 10s Blister Pack)',
    indications: 'Treatment of anaerobic bacterial infections and protozoal infections (amoebiasis, giardiasis).',
    storageCondition: 'Store below 30°C.',
    precautions: 'Avoid alcohol during and for 48 hours after treatment.',
    description: 'Nitroimidazole antiprotozoal and antibacterial medication.',
    referencePrice: 11.50,
    status: 'approved',
    isDemoRecord: true,
    createdAt: '2026-02-01T10:00:00.000Z',
    updatedAt: '2026-02-01T10:00:00.000Z',
  },
  {
    id: 'med_calpol_500',
    medicineName: 'Calpol 500mg Tablets',
    genericName: 'Paracetamol',
    brandName: 'Calpol',
    companyName: 'GlaxoSmithKline Pakistan',
    manufacturerId: 'comp_gs_pakistan',
    strength: '500mg',
    dosageForm: 'Tablet',
    registrationInfo: 'DEMO-REG-011244',
    packSize: '200 Tablets (20 x 10s Pack)',
    indications: 'Relief of mild to moderate pain and reduction of fever.',
    storageCondition: 'Store below 30°C.',
    precautions: 'Do not exceed maximum daily dose of 4000mg.',
    description: 'Paracetamol pain and fever relief tablet formulation.',
    referencePrice: 3.20,
    status: 'approved',
    isDemoRecord: true,
    createdAt: '2026-02-01T10:00:00.000Z',
    updatedAt: '2026-02-01T10:00:00.000Z',
  },
  {
    id: 'med_voltral_50',
    medicineName: 'Voltral 50mg Tablets',
    genericName: 'Diclofenac Sodium',
    brandName: 'Voltral',
    companyName: 'Novartis Pharma Pakistan',
    manufacturerId: 'comp_novartis_pk',
    strength: '50mg',
    dosageForm: 'Enteric-Coated Tablet',
    registrationInfo: 'DEMO-REG-091218',
    packSize: '20 Tablets (2 x 10s Blister Pack)',
    indications: 'Relief of pain and inflammation in osteoarthritis, rheumatoid arthritis, acute gout.',
    storageCondition: 'Store below 30°C in a dry place.',
    precautions: 'Contraindicated in active peptic ulcer or severe heart failure.',
    description: 'Potent non-steroidal anti-inflammatory drug (NSAID).',
    referencePrice: 14.00,
    status: 'approved',
    isDemoRecord: true,
    createdAt: '2026-02-01T10:00:00.000Z',
    updatedAt: '2026-02-01T10:00:00.000Z',
  },
  {
    id: 'med_curam_625',
    medicineName: 'Curam 625mg Tablets',
    genericName: 'Amoxicillin + Clavulanic Acid',
    brandName: 'Curam',
    companyName: 'Sandoz Pakistan',
    manufacturerId: 'comp_sandoz_pk',
    strength: '625mg',
    dosageForm: 'Film-Coated Tablet',
    registrationInfo: 'DEMO-REG-029810',
    packSize: '14 Tablets (2 x 7s Blister Pack)',
    indications: 'Broad-spectrum treatment of bacterial infections of respiratory tract, ear, skin, urinary tract.',
    storageCondition: 'Store below 25°C in moisture-proof blister.',
    precautions: 'Contraindicated in penicillin allergy.',
    description: 'Co-amoxiclav broad-spectrum antibiotic formulation.',
    referencePrice: 26.00,
    status: 'approved',
    isDemoRecord: true,
    createdAt: '2026-02-01T10:00:00.000Z',
    updatedAt: '2026-02-01T10:00:00.000Z',
  },
];

const demoBatches = [
  // Link for existing Getryl
  {
    id: 'batch_get_2026_01',
    batchNumber: 'B-GET-2026',
    medicineId: 'med_getryl_2mg',
    manufacturerId: 'comp_getz_pharma',
    identifiers: ['B-GET-2026', 'GET-2026-QR'],
    manufacturingDate: '2026-01-25T00:00:00.000Z',
    expiryDate: '2028-03-10T00:00:00.000Z',
    status: 'active',
    isDemoRecord: true,
    createdAt: '2026-01-25T14:30:00.000Z',
    updatedAt: '2026-01-25T14:30:00.000Z',
  },

  // Disprin
  {
    id: 'batch_dsp_2026_01',
    batchNumber: 'B-DSP-2026',
    medicineId: 'med_disprin_300',
    manufacturerId: 'comp_reckitt_pk',
    identifiers: ['B-DSP-2026', 'DSP-2026-QR'],
    manufacturingDate: '2026-01-10T00:00:00.000Z',
    expiryDate: '2027-11-30T00:00:00.000Z',
    status: 'active',
    isDemoRecord: true,
    createdAt: '2026-01-20T11:00:00.000Z',
    updatedAt: '2026-01-20T11:00:00.000Z',
  },

  // Brufen
  {
    id: 'batch_bru_2026_01',
    batchNumber: 'B-BRU-2026',
    medicineId: 'med_brufen_400',
    manufacturerId: 'comp_abbott_pk',
    identifiers: ['B-BRU-2026', 'BRU-2026-QR'],
    manufacturingDate: '2026-01-15T00:00:00.000Z',
    expiryDate: '2028-05-15T00:00:00.000Z',
    status: 'active',
    isDemoRecord: true,
    createdAt: '2026-01-20T11:00:00.000Z',
    updatedAt: '2026-01-20T11:00:00.000Z',
  },

  // Azomax
  {
    id: 'batch_azo_2026_01',
    batchNumber: 'B-AZO-2026',
    medicineId: 'med_azomax_500',
    manufacturerId: 'comp_getz_pharma',
    identifiers: ['B-AZO-2026', 'AZO-2026-QR'],
    manufacturingDate: '2026-01-20T00:00:00.000Z',
    expiryDate: '2027-09-12T00:00:00.000Z',
    status: 'active',
    isDemoRecord: true,
    createdAt: '2026-01-22T12:00:00.000Z',
    updatedAt: '2026-01-22T12:00:00.000Z',
  },

  // Cipro
  {
    id: 'batch_cip_2026_01',
    batchNumber: 'B-CIP-2026',
    medicineId: 'med_cipro_500',
    manufacturerId: 'comp_bayer_pk',
    identifiers: ['B-CIP-2026', 'CIP-2026-QR'],
    manufacturingDate: '2026-01-18T00:00:00.000Z',
    expiryDate: '2028-04-18T00:00:00.000Z',
    status: 'active',
    isDemoRecord: true,
    createdAt: '2026-01-22T12:00:00.000Z',
    updatedAt: '2026-01-22T12:00:00.000Z',
  },

  // Glucophage
  {
    id: 'batch_glu_2026_01',
    batchNumber: 'B-GLU-2026',
    medicineId: 'med_gluce_500',
    manufacturerId: 'comp_merck_pk',
    identifiers: ['B-GLU-2026', 'GLU-2026-QR'],
    manufacturingDate: '2026-01-22T00:00:00.000Z',
    expiryDate: '2028-06-25T00:00:00.000Z',
    status: 'active',
    isDemoRecord: true,
    createdAt: '2026-01-25T15:00:00.000Z',
    updatedAt: '2026-01-25T15:00:00.000Z',
  },

  // Concor
  {
    id: 'batch_cnc_2026_01',
    batchNumber: 'B-CNC-2026',
    medicineId: 'med_concor_5',
    manufacturerId: 'comp_merck_pk',
    identifiers: ['B-CNC-2026', 'CNC-2026-QR'],
    manufacturingDate: '2026-01-24T00:00:00.000Z',
    expiryDate: '2028-02-14T00:00:00.000Z',
    status: 'active',
    isDemoRecord: true,
    createdAt: '2026-01-26T11:00:00.000Z',
    updatedAt: '2026-01-26T11:00:00.000Z',
  },

  // Norvasc
  {
    id: 'batch_nor_2026_01',
    batchNumber: 'B-NOR-2026',
    medicineId: 'med_norvasc_5',
    manufacturerId: 'comp_pfizer_pk',
    identifiers: ['B-NOR-2026', 'NOR-2026-QR'],
    manufacturingDate: '2026-01-20T00:00:00.000Z',
    expiryDate: '2028-07-20T00:00:00.000Z',
    status: 'active',
    isDemoRecord: true,
    createdAt: '2026-01-26T11:00:00.000Z',
    updatedAt: '2026-01-26T11:00:00.000Z',
  },

  // Cozaar
  {
    id: 'batch_coz_2026_01',
    batchNumber: 'B-COZ-2026',
    medicineId: 'med_cozaar_50',
    manufacturerId: 'comp_organon_pk',
    identifiers: ['B-COZ-2026', 'COZ-2026-QR'],
    manufacturingDate: '2026-01-26T00:00:00.000Z',
    expiryDate: '2028-08-30T00:00:00.000Z',
    status: 'active',
    isDemoRecord: true,
    createdAt: '2026-01-26T11:00:00.000Z',
    updatedAt: '2026-01-26T11:00:00.000Z',
  },

  // Risek Active
  {
    id: 'batch_rsk_2026_01',
    batchNumber: 'B-RSK-2026',
    medicineId: 'med_risek_20',
    manufacturerId: 'comp_getz_pharma',
    identifiers: ['B-RSK-2026', 'RSK-2026-QR'],
    manufacturingDate: '2026-01-10T00:00:00.000Z',
    expiryDate: '2028-01-10T00:00:00.000Z',
    status: 'active',
    isDemoRecord: true,
    createdAt: '2026-01-28T10:00:00.000Z',
    updatedAt: '2026-01-28T10:00:00.000Z',
  },

  // Risek Recalled (Safety Test)
  {
    id: 'batch_rsk_recalled',
    batchNumber: 'B-RSK-RECALL-88',
    medicineId: 'med_risek_20',
    manufacturerId: 'comp_getz_pharma',
    identifiers: ['B-RSK-RECALL-88', 'RSK-RECALL-QR'],
    manufacturingDate: '2025-06-15T00:00:00.000Z',
    expiryDate: '2027-06-15T00:00:00.000Z',
    status: 'recalled',
    isDemoRecord: true,
    createdAt: '2025-06-20T08:00:00.000Z',
    updatedAt: '2026-02-12T10:00:00.000Z',
  },

  // Nexum Active
  {
    id: 'batch_nex_2026_01',
    batchNumber: 'B-NEX-2026',
    medicineId: 'med_nexum_40',
    manufacturerId: 'comp_getz_pharma',
    identifiers: ['B-NEX-2026', 'NEX-2026-QR'],
    manufacturingDate: '2026-01-15T00:00:00.000Z',
    expiryDate: '2028-09-01T00:00:00.000Z',
    status: 'active',
    isDemoRecord: true,
    createdAt: '2026-01-28T10:00:00.000Z',
    updatedAt: '2026-01-28T10:00:00.000Z',
  },

  // Nexum Expired (Safety Test)
  {
    id: 'batch_nex_expired',
    batchNumber: 'B-NEX-EXP-24',
    medicineId: 'med_nexum_40',
    manufacturerId: 'comp_getz_pharma',
    identifiers: ['B-NEX-EXP-24', 'NEX-EXPIRED-QR'],
    manufacturingDate: '2022-01-10T00:00:00.000Z',
    expiryDate: '2024-01-10T00:00:00.000Z', // PAST DATE
    status: 'active', // Status marked active in vault, but expired by date
    isDemoRecord: true,
    createdAt: '2022-01-15T08:00:00.000Z',
    updatedAt: '2024-01-15T08:00:00.000Z',
  },

  // Motilium
  {
    id: 'batch_mot_2026_01',
    batchNumber: 'B-MOT-2026',
    medicineId: 'med_motilium_10',
    manufacturerId: 'comp_jnj_pk',
    identifiers: ['B-MOT-2026', 'MOT-2026-QR'],
    manufacturingDate: '2026-01-12T00:00:00.000Z',
    expiryDate: '2027-12-15T00:00:00.000Z',
    status: 'active',
    isDemoRecord: true,
    createdAt: '2026-01-28T10:00:00.000Z',
    updatedAt: '2026-01-28T10:00:00.000Z',
  },

  // Zyrtec
  {
    id: 'batch_zyr_2026_01',
    batchNumber: 'B-ZYR-2026',
    medicineId: 'med_zitem_10',
    manufacturerId: 'comp_gs_pakistan',
    identifiers: ['B-ZYR-2026', 'ZYR-2026-QR'],
    manufacturingDate: '2026-01-20T00:00:00.000Z',
    expiryDate: '2028-11-20T00:00:00.000Z',
    status: 'active',
    isDemoRecord: true,
    createdAt: '2026-01-30T11:00:00.000Z',
    updatedAt: '2026-01-30T11:00:00.000Z',
  },

  // Ventolin
  {
    id: 'batch_ven_2026_01',
    batchNumber: 'B-VEN-2026',
    medicineId: 'med_ventolin_4',
    manufacturerId: 'comp_gs_pakistan',
    identifiers: ['B-VEN-2026', 'VEN-2026-QR'],
    manufacturingDate: '2026-01-25T00:00:00.000Z',
    expiryDate: '2028-03-30T00:00:00.000Z',
    status: 'active',
    isDemoRecord: true,
    createdAt: '2026-01-30T11:00:00.000Z',
    updatedAt: '2026-01-30T11:00:00.000Z',
  },

  // Lipitor
  {
    id: 'batch_lip_2026_01',
    batchNumber: 'B-LIP-2026',
    medicineId: 'med_lipitor_20',
    manufacturerId: 'comp_pfizer_pk',
    identifiers: ['B-LIP-2026', 'LIP-2026-QR'],
    manufacturingDate: '2026-01-28T00:00:00.000Z',
    expiryDate: '2028-10-10T00:00:00.000Z',
    status: 'active',
    isDemoRecord: true,
    createdAt: '2026-02-01T11:00:00.000Z',
    updatedAt: '2026-02-01T11:00:00.000Z',
  },

  // Flagyl
  {
    id: 'batch_flg_2026_01',
    batchNumber: 'B-FLG-2026',
    medicineId: 'med_flagyl_400',
    manufacturerId: 'comp_sanofi_pk',
    identifiers: ['B-FLG-2026', 'FLG-2026-QR'],
    manufacturingDate: '2026-01-15T00:00:00.000Z',
    expiryDate: '2028-06-15T00:00:00.000Z',
    status: 'active',
    isDemoRecord: true,
    createdAt: '2026-02-01T11:00:00.000Z',
    updatedAt: '2026-02-01T11:00:00.000Z',
  },

  // Calpol
  {
    id: 'batch_cal_2026_01',
    batchNumber: 'B-CAL-2026',
    medicineId: 'med_calpol_500',
    manufacturerId: 'comp_gs_pakistan',
    identifiers: ['B-CAL-2026', 'CAL-2026-QR'],
    manufacturingDate: '2026-01-20T00:00:00.000Z',
    expiryDate: '2028-02-28T00:00:00.000Z',
    status: 'active',
    isDemoRecord: true,
    createdAt: '2026-02-01T11:00:00.000Z',
    updatedAt: '2026-02-01T11:00:00.000Z',
  },

  // Voltral
  {
    id: 'batch_vol_2026_01',
    batchNumber: 'B-VOL-2026',
    medicineId: 'med_voltral_50',
    manufacturerId: 'comp_novartis_pk',
    identifiers: ['B-VOL-2026', 'VOL-2026-QR'],
    manufacturingDate: '2026-01-18T00:00:00.000Z',
    expiryDate: '2028-04-30T00:00:00.000Z',
    status: 'active',
    isDemoRecord: true,
    createdAt: '2026-02-01T11:00:00.000Z',
    updatedAt: '2026-02-01T11:00:00.000Z',
  },

  // Curam
  {
    id: 'batch_cur_2026_01',
    batchNumber: 'B-CUR-2026',
    medicineId: 'med_curam_625',
    manufacturerId: 'comp_sandoz_pk',
    identifiers: ['B-CUR-2026', 'CUR-2026-QR'],
    manufacturingDate: '2026-01-22T00:00:00.000Z',
    expiryDate: '2028-07-15T00:00:00.000Z',
    status: 'active',
    isDemoRecord: true,
    createdAt: '2026-02-01T11:00:00.000Z',
    updatedAt: '2026-02-01T11:00:00.000Z',
  },
];

async function seedQrDemoDataset() {
  try {
    console.log(`[SEED] Seeding ${demoMedicines.length} demo medicines...`);
    for (const med of demoMedicines) {
      await db.collection('medicines').doc(med.id).set(med, { merge: true });
      console.log(`  + [Medicine] ${med.brandName} (${med.id})`);
    }

    console.log(`\n[SEED] Seeding ${demoBatches.length} demo batches with unique QR identifiers...`);
    for (const batch of demoBatches) {
      await db.collection('batches').doc(batch.id).set(batch, { merge: true });
      console.log(`  + [Batch] ${batch.batchNumber} (${batch.id}) -> QR: ${batch.identifiers.join(', ')}`);
    }

    // Safety Alert for Risek Recalled Batch
    const risekAlert = {
      id: 'alert_rsk_recall_88',
      title: 'Safety Recall: Risek 20mg Batch B-RSK-RECALL-88',
      message: 'Notice: Risek 20mg batch B-RSK-RECALL-88 has been recalled due to dissolution profile non-conformance. Return to issuing pharmacy.',
      level: 'CRITICAL',
      relatedMedicineId: 'med_risek_20',
      relatedBatchId: 'batch_rsk_recalled',
      createdAt: '2026-02-12T10:00:00.000Z',
      createdBy: 'usr_admin',
    };
    await db.collection('alerts').doc(risekAlert.id).set(risekAlert, { merge: true });
    console.log(`\n[SEED] Seeded Safety Alert for Risek Recall (${risekAlert.id})`);

    console.log('\n===============================================================');
    console.log(' LOCAL QR DEMO DATASET SEEDED SUCCESSFULLY');
    console.log('===============================================================');
    process.exit(0);
  } catch (err) {
    console.error('[SEED ERROR]', err);
    process.exit(1);
  }
}

seedQrDemoDataset();
