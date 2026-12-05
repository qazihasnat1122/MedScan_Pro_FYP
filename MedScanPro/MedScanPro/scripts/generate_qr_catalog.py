#!/usr/bin/env python3
"""
MedScan Pro — FYP Local QR Code Generator & Test Catalog Builder
Generates scannable QR images (PNG) and an HTML test catalog for local emulator testing.
"""

import os
import json
import qrcode
from PIL import Image, ImageDraw, ImageFont

ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
OUTPUT_DIR = os.path.join(ROOT_DIR, "test-artifacts", "qr_codes")
CATALOG_HTML_PATH = os.path.join(ROOT_DIR, "test-artifacts", "qr_catalog.html")
CATALOG_MD_PATH = os.path.join(ROOT_DIR, "test-artifacts", "QR_CATALOG.md")

os.makedirs(OUTPUT_DIR, exist_ok=True)

# Complete Catalog of Test Scenarios
TEST_ITEMS = [
    # 1. Existing Tested Batches
    {
        "medicine_id": "med_panadol_500",
        "medicine_name": "Panadol 500mg Tablets",
        "brand_name": "Panadol",
        "generic_name": "Paracetamol",
        "strength": "500mg",
        "company_name": "GlaxoSmithKline Pakistan",
        "batch_number": "B-PAN-2026",
        "batch_id": "batch_pan_2026_01",
        "qr_payload": "PAN-2026-QR",
        "expiry_date": "2028-01-15",
        "status": "ACTIVE",
        "category": "Analgesic / Antipyretic",
        "test_type": "Positive Active Verification",
        "expected_state": "MANUFACTURER_SUPPORTED",
        "expected_badge": "Manufacturer-supported verification (Green)",
        "expected_notes": "Reference matched, valid active batch in manufacturer vault.",
    },
    {
        "medicine_id": "med_panadol_500",
        "medicine_name": "Panadol 500mg Tablets",
        "brand_name": "Panadol",
        "generic_name": "Paracetamol",
        "strength": "500mg",
        "company_name": "GlaxoSmithKline Pakistan",
        "batch_number": "B-RECALL-99",
        "batch_id": "batch_pan_recalled",
        "qr_payload": "RECALL-99-QR",
        "expiry_date": "2027-10-01",
        "status": "RECALLED",
        "category": "Analgesic / Antipyretic",
        "test_type": "Critical Safety Test — Recalled Batch",
        "expected_state": "SUSPICIOUS_DETECTED",
        "expected_badge": "Safety Alert / Recalled (Red)",
        "expected_notes": "Safety Alert: Batch status is RECALLED (packaging seal failure).",
    },
    {
        "medicine_id": "med_augmentin_625",
        "medicine_name": "Augmentin 625mg Tablets",
        "brand_name": "Augmentin",
        "generic_name": "Amoxicillin + Clavulanic Acid",
        "strength": "625mg",
        "company_name": "GlaxoSmithKline Pakistan",
        "batch_number": "B-AUG-2026",
        "batch_id": "batch_aug_2026_01",
        "qr_payload": "AUG-2026-QR",
        "expiry_date": "2028-01-20",
        "status": "ACTIVE",
        "category": "Antibiotic",
        "test_type": "Positive Active Verification",
        "expected_state": "MANUFACTURER_SUPPORTED",
        "expected_badge": "Manufacturer-supported verification (Green)",
        "expected_notes": "Reference matched, active antibiotic batch.",
    },
    {
        "medicine_id": "med_getryl_2mg",
        "medicine_name": "Getryl 2mg Tablets",
        "brand_name": "Getryl",
        "generic_name": "Glimepiride",
        "strength": "2mg",
        "company_name": "Getz Pharma Pakistan",
        "batch_number": "B-GET-2026",
        "batch_id": "batch_get_2026_01",
        "qr_payload": "GET-2026-QR",
        "expiry_date": "2028-03-10",
        "status": "ACTIVE",
        "category": "Diabetes",
        "test_type": "Positive Active Verification",
        "expected_state": "MANUFACTURER_SUPPORTED",
        "expected_badge": "Manufacturer-supported verification (Green)",
        "expected_notes": "Reference matched, active oral hypoglycemic batch.",
    },

    # 2. Additional Pain / Analgesics
    {
        "medicine_id": "med_disprin_300",
        "medicine_name": "Disprin 300mg Soluble Tablets",
        "brand_name": "Disprin",
        "generic_name": "Aspirin (Acetylsalicylic Acid)",
        "strength": "300mg",
        "company_name": "Reckitt Benckiser Pakistan",
        "batch_number": "B-DSP-2026",
        "batch_id": "batch_dsp_2026_01",
        "qr_payload": "DSP-2026-QR",
        "expiry_date": "2027-11-30",
        "status": "ACTIVE",
        "category": "Analgesic / Antipyretic",
        "test_type": "Positive Active Verification",
        "expected_state": "MANUFACTURER_SUPPORTED",
        "expected_badge": "Manufacturer-supported verification (Green)",
        "expected_notes": "Fast-dissolving effervescent soluble formulation verified.",
    },
    {
        "medicine_id": "med_brufen_400",
        "medicine_name": "Brufen 400mg Tablets",
        "brand_name": "Brufen",
        "generic_name": "Ibuprofen",
        "strength": "400mg",
        "company_name": "Abbott Laboratories Pakistan",
        "batch_number": "B-BRU-2026",
        "batch_id": "batch_bru_2026_01",
        "qr_payload": "BRU-2026-QR",
        "expiry_date": "2028-05-15",
        "status": "ACTIVE",
        "category": "Pain / Anti-Inflammatory",
        "test_type": "Positive Active Verification",
        "expected_state": "MANUFACTURER_SUPPORTED",
        "expected_badge": "Manufacturer-supported verification (Green)",
        "expected_notes": "Anti-inflammatory NSAID reference verified against local vault.",
    },

    # 3. Antibiotics
    {
        "medicine_id": "med_azomax_500",
        "medicine_name": "Azomax 500mg Capsules",
        "brand_name": "Azomax",
        "generic_name": "Azithromycin",
        "strength": "500mg",
        "company_name": "Getz Pharma Pakistan",
        "batch_number": "B-AZO-2026",
        "batch_id": "batch_azo_2026_01",
        "qr_payload": "AZO-2026-QR",
        "expiry_date": "2027-09-12",
        "status": "ACTIVE",
        "category": "Antibiotic",
        "test_type": "Positive Active Verification",
        "expected_state": "MANUFACTURER_SUPPORTED",
        "expected_badge": "Manufacturer-supported verification (Green)",
        "expected_notes": "Macrolide antibiotic active lot verified.",
    },
    {
        "medicine_id": "med_cipro_500",
        "medicine_name": "Cipro 500mg Tablets",
        "brand_name": "Cipro",
        "generic_name": "Ciprofloxacin",
        "strength": "500mg",
        "company_name": "Bayer Pakistan",
        "batch_number": "B-CIP-2026",
        "batch_id": "batch_cip_2026_01",
        "qr_payload": "CIP-2026-QR",
        "expiry_date": "2028-04-18",
        "status": "ACTIVE",
        "category": "Antibiotic",
        "test_type": "Positive Active Verification",
        "expected_state": "MANUFACTURER_SUPPORTED",
        "expected_badge": "Manufacturer-supported verification (Green)",
        "expected_notes": "Broad-spectrum fluoroquinolone verified.",
    },

    # 4. Diabetes
    {
        "medicine_id": "med_gluce_500",
        "medicine_name": "Glucophage 500mg Tablets",
        "brand_name": "Glucophage",
        "generic_name": "Metformin HCl",
        "strength": "500mg",
        "company_name": "Merck Pakistan",
        "batch_number": "B-GLU-2026",
        "batch_id": "batch_glu_2026_01",
        "qr_payload": "GLU-2026-QR",
        "expiry_date": "2028-06-25",
        "status": "ACTIVE",
        "category": "Diabetes",
        "test_type": "Positive Active Verification",
        "expected_state": "MANUFACTURER_SUPPORTED",
        "expected_badge": "Manufacturer-supported verification (Green)",
        "expected_notes": "Oral biguanide antidiabetic batch verified.",
    },

    # 5. Cardiovascular / Blood Pressure
    {
        "medicine_id": "med_concor_5",
        "medicine_name": "Concor 5mg Tablets",
        "brand_name": "Concor",
        "generic_name": "Bisoprolol Fumarate",
        "strength": "5mg",
        "company_name": "Merck Pakistan",
        "batch_number": "B-CNC-2026",
        "batch_id": "batch_cnc_2026_01",
        "qr_payload": "CNC-2026-QR",
        "expiry_date": "2028-02-14",
        "status": "ACTIVE",
        "category": "Cardiovascular / Blood Pressure",
        "test_type": "Positive Active Verification",
        "expected_state": "MANUFACTURER_SUPPORTED",
        "expected_badge": "Manufacturer-supported verification (Green)",
        "expected_notes": "Cardioselective beta-blocker verified.",
    },
    {
        "medicine_id": "med_norvasc_5",
        "medicine_name": "Norvasc 5mg Tablets",
        "brand_name": "Norvasc",
        "generic_name": "Amlodipine Besylate",
        "strength": "5mg",
        "company_name": "Pfizer Pakistan",
        "batch_number": "B-NOR-2026",
        "batch_id": "batch_nor_2026_01",
        "qr_payload": "NOR-2026-QR",
        "expiry_date": "2028-07-20",
        "status": "ACTIVE",
        "category": "Cardiovascular / Blood Pressure",
        "test_type": "Positive Active Verification",
        "expected_state": "MANUFACTURER_SUPPORTED",
        "expected_badge": "Manufacturer-supported verification (Green)",
        "expected_notes": "Calcium channel blocker for hypertension verified.",
    },
    {
        "medicine_id": "med_cozaar_50",
        "medicine_name": "Cozaar 50mg Tablets",
        "brand_name": "Cozaar",
        "generic_name": "Losartan Potassium",
        "strength": "50mg",
        "company_name": "Organon Pakistan",
        "batch_number": "B-COZ-2026",
        "batch_id": "batch_coz_2026_01",
        "qr_payload": "COZ-2026-QR",
        "expiry_date": "2028-08-30",
        "status": "ACTIVE",
        "category": "Cardiovascular / Blood Pressure",
        "test_type": "Positive Active Verification",
        "expected_state": "MANUFACTURER_SUPPORTED",
        "expected_badge": "Manufacturer-supported verification (Green)",
        "expected_notes": "Angiotensin II receptor antagonist (ARB) verified.",
    },

    # 6. Gastrointestinal & Anti-Ulcer
    {
        "medicine_id": "med_risek_20",
        "medicine_name": "Risek 20mg Capsules",
        "brand_name": "Risek",
        "generic_name": "Omeprazole",
        "strength": "20mg",
        "company_name": "Getz Pharma Pakistan",
        "batch_number": "B-RSK-2026",
        "batch_id": "batch_rsk_2026_01",
        "qr_payload": "RSK-2026-QR",
        "expiry_date": "2028-01-10",
        "status": "ACTIVE",
        "category": "Gastrointestinal",
        "test_type": "Positive Active Verification",
        "expected_state": "MANUFACTURER_SUPPORTED",
        "expected_badge": "Manufacturer-supported verification (Green)",
        "expected_notes": "Proton pump inhibitor (PPI) capsule verified.",
    },
    {
        "medicine_id": "med_risek_20",
        "medicine_name": "Risek 20mg Capsules",
        "brand_name": "Risek",
        "generic_name": "Omeprazole",
        "strength": "20mg",
        "company_name": "Getz Pharma Pakistan",
        "batch_number": "B-RSK-RECALL-88",
        "batch_id": "batch_rsk_recalled",
        "qr_payload": "RSK-RECALL-QR",
        "expiry_date": "2027-06-15",
        "status": "RECALLED",
        "category": "Gastrointestinal",
        "test_type": "Critical Safety Test — Recalled Batch",
        "expected_state": "SUSPICIOUS_DETECTED",
        "expected_badge": "Safety Alert / Recalled (Red)",
        "expected_notes": "Safety Alert: Batch status is RECALLED (dissolution non-conformance).",
    },
    {
        "medicine_id": "med_nexum_40",
        "medicine_name": "Nexum 40mg Capsules",
        "brand_name": "Nexum",
        "generic_name": "Esomeprazole",
        "strength": "40mg",
        "company_name": "Getz Pharma Pakistan",
        "batch_number": "B-NEX-2026",
        "batch_id": "batch_nex_2026_01",
        "qr_payload": "NEX-2026-QR",
        "expiry_date": "2028-09-01",
        "status": "ACTIVE",
        "category": "Gastrointestinal",
        "test_type": "Positive Active Verification",
        "expected_state": "MANUFACTURER_SUPPORTED",
        "expected_badge": "Manufacturer-supported verification (Green)",
        "expected_notes": "Esomeprazole active lot verified.",
    },
    {
        "medicine_id": "med_nexum_40",
        "medicine_name": "Nexum 40mg Capsules",
        "brand_name": "Nexum",
        "generic_name": "Esomeprazole",
        "strength": "40mg",
        "company_name": "Getz Pharma Pakistan",
        "batch_number": "B-NEX-EXP-24",
        "batch_id": "batch_nex_expired",
        "qr_payload": "NEX-EXPIRED-QR",
        "expiry_date": "2024-01-10",
        "status": "EXPIRED",
        "category": "Gastrointestinal",
        "test_type": "Critical Safety Test — Expired Batch",
        "expected_state": "SUSPICIOUS_DETECTED",
        "expected_badge": "Expired Medication Alert (Red)",
        "expected_notes": "Expired Medication: Batch expiry date 2024-01-10 has passed.",
    },
    {
        "medicine_id": "med_motilium_10",
        "medicine_name": "Motilium 10mg Tablets",
        "brand_name": "Motilium",
        "generic_name": "Domperidone",
        "strength": "10mg",
        "company_name": "Johnson & Johnson Pakistan",
        "batch_number": "B-MOT-2026",
        "batch_id": "batch_mot_2026_01",
        "qr_payload": "MOT-2026-QR",
        "expiry_date": "2027-12-15",
        "status": "ACTIVE",
        "category": "Gastrointestinal",
        "test_type": "Positive Active Verification",
        "expected_state": "MANUFACTURER_SUPPORTED",
        "expected_badge": "Manufacturer-supported verification (Green)",
        "expected_notes": "Antiemetic/prokinetic verified against vault.",
    },

    # 7. Respiratory & Allergy
    {
        "medicine_id": "med_zitem_10",
        "medicine_name": "Zyrtec 10mg Tablets",
        "brand_name": "Zyrtec",
        "generic_name": "Cetirizine Dihydrochloride",
        "strength": "10mg",
        "company_name": "GlaxoSmithKline Pakistan",
        "batch_number": "B-ZYR-2026",
        "batch_id": "batch_zyr_2026_01",
        "qr_payload": "ZYR-2026-QR",
        "expiry_date": "2028-11-20",
        "status": "ACTIVE",
        "category": "Respiratory / Allergy",
        "test_type": "Positive Active Verification",
        "expected_state": "MANUFACTURER_SUPPORTED",
        "expected_badge": "Manufacturer-supported verification (Green)",
        "expected_notes": "Second-generation antihistamine verified.",
    },
    {
        "medicine_id": "med_ventolin_4",
        "medicine_name": "Ventolin 4mg Tablets",
        "brand_name": "Ventolin",
        "generic_name": "Salbutamol",
        "strength": "4mg",
        "company_name": "GlaxoSmithKline Pakistan",
        "batch_number": "B-VEN-2026",
        "batch_id": "batch_ven_2026_01",
        "qr_payload": "VEN-2026-QR",
        "expiry_date": "2028-03-30",
        "status": "ACTIVE",
        "category": "Respiratory / Allergy",
        "test_type": "Positive Active Verification",
        "expected_state": "MANUFACTURER_SUPPORTED",
        "expected_badge": "Manufacturer-supported verification (Green)",
        "expected_notes": "Bronchodilator formulation verified.",
    },

    # 8. Statins / Cholesterol
    {
        "medicine_id": "med_lipitor_20",
        "medicine_name": "Lipitor 20mg Tablets",
        "brand_name": "Lipitor",
        "generic_name": "Atorvastatin Calcium",
        "strength": "20mg",
        "company_name": "Pfizer Pakistan",
        "batch_number": "B-LIP-2026",
        "batch_id": "batch_lip_2026_01",
        "qr_payload": "LIP-2026-QR",
        "expiry_date": "2028-10-10",
        "status": "ACTIVE",
        "category": "Cardiovascular / Cholesterol",
        "test_type": "Positive Active Verification",
        "expected_state": "MANUFACTURER_SUPPORTED",
        "expected_badge": "Manufacturer-supported verification (Green)",
        "expected_notes": "Lipid-lowering statin verified against manufacturer vault.",
    },

    # 9. Additional Common Essential Medicines
    {
        "medicine_id": "med_flagyl_400",
        "medicine_name": "Flagyl 400mg Tablets",
        "brand_name": "Flagyl",
        "generic_name": "Metronidazole",
        "strength": "400mg",
        "company_name": "Sanofi-Aventis Pakistan",
        "batch_number": "B-FLG-2026",
        "batch_id": "batch_flg_2026_01",
        "qr_payload": "FLG-2026-QR",
        "expiry_date": "2028-06-15",
        "status": "ACTIVE",
        "category": "Antiprotozoal / Antibacterial",
        "test_type": "Positive Active Verification",
        "expected_state": "MANUFACTURER_SUPPORTED",
        "expected_badge": "Manufacturer-supported verification (Green)",
        "expected_notes": "Metronidazole antiprotozoal formulation verified against local vault.",
    },
    {
        "medicine_id": "med_calpol_500",
        "medicine_name": "Calpol 500mg Tablets",
        "brand_name": "Calpol",
        "generic_name": "Paracetamol",
        "strength": "500mg",
        "company_name": "GlaxoSmithKline Pakistan",
        "batch_number": "B-CAL-2026",
        "batch_id": "batch_cal_2026_01",
        "qr_payload": "CAL-2026-QR",
        "expiry_date": "2028-02-28",
        "status": "ACTIVE",
        "category": "Analgesic / Antipyretic",
        "test_type": "Positive Active Verification",
        "expected_state": "MANUFACTURER_SUPPORTED",
        "expected_badge": "Manufacturer-supported verification (Green)",
        "expected_notes": "Calpol paracetamol active lot verified.",
    },
    {
        "medicine_id": "med_voltral_50",
        "medicine_name": "Voltral 50mg Tablets",
        "brand_name": "Voltral",
        "generic_name": "Diclofenac Sodium",
        "strength": "50mg",
        "company_name": "Novartis Pharma Pakistan",
        "batch_number": "B-VOL-2026",
        "batch_id": "batch_vol_2026_01",
        "qr_payload": "VOL-2026-QR",
        "expiry_date": "2028-04-30",
        "status": "ACTIVE",
        "category": "Pain / Anti-Inflammatory (NSAID)",
        "test_type": "Positive Active Verification",
        "expected_state": "MANUFACTURER_SUPPORTED",
        "expected_badge": "Manufacturer-supported verification (Green)",
        "expected_notes": "Diclofenac sodium potent anti-inflammatory lot verified.",
    },
    {
        "medicine_id": "med_curam_625",
        "medicine_name": "Curam 625mg Tablets",
        "brand_name": "Curam",
        "generic_name": "Amoxicillin + Clavulanic Acid",
        "strength": "625mg",
        "company_name": "Sandoz Pakistan",
        "batch_number": "B-CUR-2026",
        "batch_id": "batch_cur_2026_01",
        "qr_payload": "CUR-2026-QR",
        "expiry_date": "2028-07-15",
        "status": "ACTIVE",
        "category": "Antibiotic (Co-Amoxiclav)",
        "test_type": "Positive Active Verification",
        "expected_state": "MANUFACTURER_SUPPORTED",
        "expected_badge": "Manufacturer-supported verification (Green)",
        "expected_notes": "Co-amoxiclav formulation verified against Sandoz manufacturer vault.",
    },

    # 10. Negative Test (Unregistered Fake QR)
    {
        "medicine_id": "unregistered_fake",
        "medicine_name": "Unknown Fake Product",
        "brand_name": "Unregistered",
        "generic_name": "None",
        "strength": "None",
        "company_name": "Unregistered Vendor",
        "batch_number": "FAKE-LOT-000",
        "batch_id": "batch_unregistered",
        "qr_payload": "UNKNOWN-FAKE-QR-999",
        "expiry_date": "None",
        "status": "UNREGISTERED",
        "category": "Negative Verification Test",
        "test_type": "Negative Test — Unknown Unregistered Identifier",
        "expected_state": "NO_REFERENCE_FOUND",
        "expected_badge": "Unable to verify / No Reference Found (Amber)",
        "expected_notes": "Scanned barcode has no matching trusted reference record.",
    },
]

def generate_qr_image(payload, filename, label_text):
    qr = qrcode.QRCode(
        version=1,
        error_correction=qrcode.constants.ERROR_CORRECT_M,
        box_size=10,
        border=4,
    )
    qr.add_data(payload)
    qr.make(fit=True)
    img = qr.make_image(fill_color="black", back_color="white").convert("RGB")

    # Add human readable label at the bottom
    w, h = img.size
    new_h = h + 45
    card = Image.new("RGB", (w, new_h), "white")
    card.paste(img, (0, 0))

    draw = ImageDraw.Draw(card)
    # Simple line border
    draw.rectangle([0, 0, w - 1, new_h - 1], outline="#E2E8F0", width=1)
    
    # Text centered
    text_bbox = draw.textbbox((0, 0), label_text)
    text_w = text_bbox[2] - text_bbox[0]
    draw.text(((w - text_w) / 2, h + 12), label_text, fill="#0F172A")

    out_path = os.path.join(OUTPUT_DIR, filename)
    card.save(out_path, "PNG")
    return out_path

def main():
    print("===============================================================")
    print(" MEDSCAN PRO — GENERATING DEMO QR CODE IMAGES & CATALOG")
    print(f" Output Directory: {OUTPUT_DIR}")
    print("===============================================================\n")

    for item in TEST_ITEMS:
        filename = f"{item['qr_payload'].lower().replace('-', '_')}.png"
        label = f"{item['qr_payload']} ({item['batch_number']})"
        path = generate_qr_image(item['qr_payload'], filename, label)
        item['image_filename'] = filename
        item['image_path'] = path
        print(f"  + Generated QR: {item['qr_payload']} -> {filename}")

    # Generate HTML Catalog
    html_cards = []
    for item in TEST_ITEMS:
        status_color = "#10B981" if item["status"] == "ACTIVE" else ("#EF4444" if item["status"] in ["RECALLED", "EXPIRED"] else "#F59E0B")
        badge_bg = "#ECFDF5" if item["status"] == "ACTIVE" else ("#FEF2F2" if item["status"] in ["RECALLED", "EXPIRED"] else "#FFFBEB")
        badge_border = "#A7F3D0" if item["status"] == "ACTIVE" else ("#FECACA" if item["status"] in ["RECALLED", "EXPIRED"] else "#FDE68A")

        # Format MM/YYYY alongside ISO for packaging realism
        exp_parts = item['expiry_date'].split('-')
        exp_display = f"{exp_parts[1]}/{exp_parts[0]} ({item['expiry_date']})" if len(exp_parts) == 3 else item['expiry_date']

        card = f"""
        <div class="qr-card" data-status="{item['status'].lower()}">
            <div class="card-header">
                <span class="badge" style="background: {badge_bg}; color: {status_color}; border-color: {badge_border};">
                    {item['status']}
                </span>
                <span class="category-tag">{item['category']}</span>
            </div>
            
            <h3 class="med-name">{item['medicine_name']}</h3>
            <p class="generic-sub">{item['generic_name']} • {item['strength']}</p>
            <p class="company-sub">{item['company_name']}</p>
            
            <div class="qr-preview-box">
                <img src="./qr_codes/{item['image_filename']}" alt="{item['qr_payload']}" class="qr-img" />
            </div>

            <div class="meta-grid">
                <div class="meta-row">
                    <span class="meta-label">QR Payload:</span>
                    <span class="meta-val code-val">{item['qr_payload']}</span>
                </div>
                <div class="meta-row">
                    <span class="meta-label">Batch No:</span>
                    <span class="meta-val font-bold">{item['batch_number']}</span>
                </div>
                <div class="meta-row">
                    <span class="meta-label">Expiry Date:</span>
                    <span class="meta-val font-bold">{exp_display}</span>
                </div>
                <div class="meta-row">
                    <span class="meta-label">Expected Result:</span>
                    <span class="meta-val expected-badge" style="color: {status_color};">{item['expected_badge']}</span>
                </div>
            </div>

            <div class="notes-box">
                <small><strong>Verification Rule:</strong> {item['expected_notes']}</small>
            </div>
        </div>
        """
        html_cards.append(card)

    html_content = f"""<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>MedScan Pro — Local QR Verification Demonstration Catalog</title>
    <style>
        :root {{
            --primary: #14B8A6;
            --primary-dark: #0F766E;
            --navy: #0F172A;
            --slate: #475569;
            --light-bg: #F8FAFC;
            --border: #E2E8F0;
        }}
        * {{ box-sizing: border-box; margin: 0; padding: 0; }}
        body {{
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            background: var(--light-bg);
            color: var(--navy);
            padding: 30px 20px;
        }}
        .container {{
            max-width: 1200px;
            margin: 0 auto;
        }}
        header {{
            background: white;
            padding: 24px 30px;
            border-radius: 16px;
            border: 1px solid var(--border);
            margin-bottom: 24px;
            box-shadow: 0 4px 6px -1px rgba(0,0,0,0.03);
        }}
        .brand-pill {{
            display: inline-block;
            font-size: 11px;
            font-weight: 800;
            letter-spacing: 0.8px;
            color: var(--primary);
            text-transform: uppercase;
            margin-bottom: 6px;
        }}
        h1 {{
            font-size: 26px;
            font-weight: 900;
            letter-spacing: -0.5px;
            color: var(--navy);
            margin-bottom: 8px;
        }}
        .subtitle {{
            font-size: 14px;
            color: var(--slate);
            line-height: 1.5;
        }}
        .instructions-banner {{
            background: #EFF6FF;
            border: 1px solid #BFDBFE;
            border-radius: 12px;
            padding: 14px 18px;
            margin-top: 16px;
            font-size: 13px;
            color: #1E40AF;
            line-height: 1.5;
        }}
        .filter-bar {{
            display: flex;
            gap: 10px;
            margin-bottom: 24px;
            flex-wrap: wrap;
        }}
        .filter-btn {{
            background: white;
            border: 1px solid var(--border);
            padding: 8px 16px;
            border-radius: 10px;
            font-size: 13px;
            font-weight: 600;
            color: var(--slate);
            cursor: pointer;
            transition: all 0.2s;
        }}
        .filter-btn.active {{
            background: var(--primary);
            color: white;
            border-color: var(--primary);
        }}
        .grid {{
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
            gap: 20px;
        }}
        .qr-card {{
            background: white;
            border: 1px solid var(--border);
            border-radius: 16px;
            padding: 20px;
            display: flex;
            flex-direction: column;
            transition: transform 0.2s, box-shadow 0.2s;
            box-shadow: 0 2px 4px rgba(0,0,0,0.02);
        }}
        .qr-card:hover {{
            transform: translateY(-2px);
            box-shadow: 0 10px 15px -3px rgba(0,0,0,0.06);
        }}
        .card-header {{
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 12px;
        }}
        .badge {{
            font-size: 11px;
            font-weight: 800;
            padding: 3px 9px;
            border-radius: 6px;
            border: 1px solid;
            letter-spacing: 0.5px;
        }}
        .category-tag {{
            font-size: 11px;
            color: var(--slate);
            font-weight: 600;
        }}
        .med-name {{
            font-size: 18px;
            font-weight: 800;
            color: var(--navy);
            margin-bottom: 4px;
        }}
        .generic-sub {{
            font-size: 13px;
            color: #0F766E;
            font-weight: 600;
            margin-bottom: 2px;
        }}
        .company-sub {{
            font-size: 12px;
            color: var(--slate);
            margin-bottom: 16px;
        }}
        .qr-preview-box {{
            background: #F8FAFC;
            border: 1px solid #F1F5F9;
            border-radius: 12px;
            padding: 16px;
            text-align: center;
            margin-bottom: 16px;
        }}
        .qr-img {{
            max-width: 200px;
            height: auto;
            border-radius: 8px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.08);
            background: white;
        }}
        .meta-grid {{
            display: flex;
            flex-direction: column;
            gap: 6px;
            margin-bottom: 14px;
            font-size: 12.5px;
        }}
        .meta-row {{
            display: flex;
            justify-content: space-between;
            border-bottom: 1px dashed #F1F5F9;
            padding-bottom: 4px;
        }}
        .meta-label {{
            color: var(--slate);
            font-weight: 500;
        }}
        .meta-val {{
            color: var(--navy);
            font-weight: 600;
        }}
        .code-val {{
            font-family: monospace;
            background: #F1F5F9;
            padding: 1px 6px;
            border-radius: 4px;
            font-size: 12px;
        }}
        .notes-box {{
            background: #F8FAFC;
            border-left: 3px solid var(--primary);
            padding: 8px 12px;
            border-radius: 0 8px 8px 0;
            margin-top: auto;
            font-size: 11.5px;
            color: #334155;
            line-height: 1.4;
        }}
    </style>
</head>
<body>
    <div class="container">
        <header>
            <div class="brand-pill">MedScan Pro FYP • Local Demonstration Test Suite</div>
            <h1>Pharmaceutical QR Verification Catalog</h1>
            <p class="subtitle">
                Comprehensive scannable test codes targeting the local Firebase Emulator (<code>demo-medscan-local</code>).
                Open this page in full-screen on your computer and scan directly with your Infinix X6528 physical smartphone.
            </p>
            <div class="instructions-banner">
                <strong>How to Demo:</strong>
                1. Ensure mobile app is running with <code>--dart-define=FIREBASE_EMULATOR_HOST=192.168.100.8</code>.<br>
                2. Navigate to <strong>Smart Scanner</strong> on mobile and aim camera at any QR card below.<br>
                3. The app instantly locks the barcode string and verifies the medicine and batch against the local Firestore vault.
            </div>
        </header>

        <div class="filter-bar">
            <button class="filter-btn active" onclick="filterCards('all')">All Scenarios ({len(TEST_ITEMS)})</button>
            <button class="filter-btn" onclick="filterCards('active')">Valid Active Batches</button>
            <button class="filter-btn" onclick="filterCards('recalled')">Recalled Batches (Safety Warning)</button>
            <button class="filter-btn" onclick="filterCards('expired')">Expired Batches (Safety Warning)</button>
            <button class="filter-btn" onclick="filterCards('unregistered')">Unknown / Fake QR (Unable to Verify)</button>
        </div>

        <div class="grid" id="cardGrid">
            {"".join(html_cards)}
        </div>
    </div>

    <script>
        function filterCards(status) {{
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            event.target.classList.add('active');

            const cards = document.querySelectorAll('.qr-card');
            cards.forEach(card => {{
                if (status === 'all' || card.dataset.status === status) {{
                    card.style.display = 'flex';
                }} else {{
                    card.style.display = 'none';
                }}
            }});
        }}
    </script>
</body>
</html>
"""

    with open(CATALOG_HTML_PATH, "w", encoding="utf-8") as f:
        f.write(html_content)

    print(f"\n[SUCCESS] Generated Interactive HTML Catalog: {CATALOG_HTML_PATH}")

    # Generate Markdown Catalog
    md_lines = [
        "# MedScan Pro — Local QR Verification Test Catalog",
        "",
        "This catalog maps every demonstration medicine and batch to its scannable QR payload and expected mobile verification behavior.",
        "",
        "| Medicine | Generic / Strength | Batch No | Status | QR Payload | Expected Verification Result | QR File |",
        "| :--- | :--- | :--- | :--- | :--- | :--- | :--- |",
    ]
    for item in TEST_ITEMS:
        md_lines.append(
            f"| **{item['medicine_name']}** | {item['generic_name']} ({item['strength']}) | `{item['batch_number']}` | **{item['status']}** | `{item['qr_payload']}` | {item['expected_badge']} | [{item['image_filename']}](./qr_codes/{item['image_filename']}) |"
        )

    with open(CATALOG_MD_PATH, "w", encoding="utf-8") as f:
        f.write("\n".join(md_lines))

    print(f"[SUCCESS] Generated Markdown Catalog: {CATALOG_MD_PATH}")

if __name__ == "__main__":
    main()
