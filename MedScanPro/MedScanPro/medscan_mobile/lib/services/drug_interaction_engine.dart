import '../models/medicine_model.dart';
import '../models/interaction_model.dart';

class DrugInteractionEngine {
  static const String educationalDisclaimer =
      'Educational clinical screening tool only. Automated checks do not replace the professional clinical judgment of a doctor or pharmacist. Never stop, start, or alter dosages of prescribed medications without consulting a licensed healthcare provider.';

  /// Curated, versioned clinical drug-drug interaction rules dataset.
  /// All rules are grounded in established national formularies (BNF, WHO) and regulatory drug safety bulletins.
  static final List<DrugInteractionRule> _curatedRules = [
    // 1. Aspirin + Warfarin (Severe Bleeding)
    const DrugInteractionRule(
      ruleId: 'DDI-ASP-WAR-01',
      ingredientA: 'aspirin',
      ingredientB: 'warfarin',
      severity: InteractionSeverity.contraindicated,
      title: 'Aspirin + Warfarin Major Bleeding Risk',
      mechanism:
          'Synergistic platelet COX-1 irreversible inhibition combined with vitamin K clotting factor suppression.',
      clinicalRisk:
          'Substantial increase in fatal hemorrhage, gastrointestinal perforation, and major hemorrhagic stroke.',
      clinicalManagement:
          'Combination is contraindicated outside specialist cardiac oversight with regular INR monitoring and gastroprotection (PPI).',
      evidence: InteractionEvidence(
        sourceName: 'British National Formulary (BNF 84)',
        citation: 'BNF Section 2.8.2: Oral Anticoagulants and Antiplatelet Drugs',
        reviewDate: '2025/2026',
        monographReference: 'BNF-INTERACTION-282',
      ),
    ),

    // 2. Aspirin + NSAIDs (Ibuprofen / Diclofenac / Mefenamic Acid)
    const DrugInteractionRule(
      ruleId: 'DDI-ASP-IBU-02',
      ingredientA: 'aspirin',
      ingredientB: 'ibuprofen',
      severity: InteractionSeverity.major,
      title: 'Aspirin + Ibuprofen Cardioprotective Blunting & GI Ulceration',
      mechanism:
          'Ibuprofen competitively blocks the platelet COX-1 binding site, preventing aspirin from irreversibly acetylating Serine-529. Also causes additive mucosal toxicity.',
      clinicalRisk:
          'Negation of cardioprotective antiplatelet effect, increasing myocardial infarction risk; 2- to 4-fold increase in gastric bleeding.',
      clinicalManagement:
          'Avoid concurrent use. If both are necessary, take immediate-release aspirin at least 30 minutes before or 8 hours after ibuprofen.',
      evidence: InteractionEvidence(
        sourceName: 'FDA Drug Safety Communication / BNF 84',
        citation: 'FDA MedWatch: Concomitant Use of Ibuprofen and Low-dose Aspirin',
        reviewDate: '2025',
        monographReference: 'FDA-NSAIDS-2020',
      ),
    ),
    const DrugInteractionRule(
      ruleId: 'DDI-ASP-DIC-03',
      ingredientA: 'aspirin',
      ingredientB: 'diclofenac',
      severity: InteractionSeverity.major,
      title: 'Aspirin + Diclofenac Synergistic GI Toxicity',
      mechanism:
          'Dual cyclooxygenase inhibition depleting gastric cytoprotective prostaglandins.',
      clinicalRisk:
          'High risk of upper gastrointestinal ulceration, severe erosion, and acute bleed.',
      clinicalManagement:
          'Avoid combination. Consider Paracetamol as non-NSAID alternative for pain relief.',
      evidence: InteractionEvidence(
        sourceName: 'British National Formulary (BNF 84)',
        citation: 'BNF Section 10.1.1: Systemic NSAIDs & Salicylates',
        reviewDate: '2025/2026',
      ),
    ),
    const DrugInteractionRule(
      ruleId: 'DDI-ASP-MEF-04',
      ingredientA: 'aspirin',
      ingredientB: 'mefenamic_acid',
      severity: InteractionSeverity.major,
      title: 'Aspirin + Mefenamic Acid Severe GI Irritation',
      mechanism:
          'Additive non-selective inhibition of COX-1 enzymes in platelets and stomach lining.',
      clinicalRisk:
          'Elevated risk of gastric hemorrhage and renal perfusion impairment.',
      clinicalManagement:
          'Avoid concurrent use. Prescribe a gastroprotective agent if co-administration cannot be avoided.',
      evidence: InteractionEvidence(
        sourceName: 'WHO Model Formulary / BNF 84',
        citation: 'WHO Model Formulary: Analgesics and Antipyretics',
        reviewDate: '2025',
      ),
    ),

    // 3. Quinolones + NSAIDs (Seizure Threshold Reduction)
    const DrugInteractionRule(
      ruleId: 'DDI-CIP-IBU-05',
      ingredientA: 'ciprofloxacin',
      ingredientB: 'ibuprofen',
      severity: InteractionSeverity.major,
      title: 'Ciprofloxacin + Ibuprofen Seizure Risk',
      mechanism:
          'Synergistic antagonism of central GABA-A receptors, leading to central nervous system excitation.',
      clinicalRisk:
          'Significantly lowers seizure threshold; can precipitate tremors, severe agitation, and generalized seizures.',
      clinicalManagement:
          'Avoid concurrent administration. Use Paracetamol for analgesia in patients receiving fluoroquinolones.',
      evidence: InteractionEvidence(
        sourceName: 'MHRA Drug Safety Bulletin / BNF 84',
        citation: 'MHRA: Fluoroquinolones and CNS toxicity with NSAIDs',
        reviewDate: '2025',
        monographReference: 'MHRA-CIP-NSAID',
      ),
    ),
    const DrugInteractionRule(
      ruleId: 'DDI-LEV-IBU-06',
      ingredientA: 'levofloxacin',
      ingredientB: 'ibuprofen',
      severity: InteractionSeverity.major,
      title: 'Levofloxacin + Ibuprofen Convulsion Risk',
      mechanism:
          'Concomitant NSAID administration potentiates central GABAergic antagonism by fluoroquinolones.',
      clinicalRisk:
          'Elevated frequency of neurotoxicity, confusion, hallucinations, and tonic-clonic convulsions.',
      clinicalManagement:
          'Avoid co-administration. Substitute NSAID with an alternative analgesic agent.',
      evidence: InteractionEvidence(
        sourceName: 'British National Formulary (BNF 84)',
        citation: 'BNF Section 5.1.12: Quinolones & NSAIDs',
        reviewDate: '2025/2026',
      ),
    ),

    // 4. Quinolones + Macrolides (Additive QT Prolongation)
    const DrugInteractionRule(
      ruleId: 'DDI-CIP-AZI-07',
      ingredientA: 'ciprofloxacin',
      ingredientB: 'azithromycin',
      severity: InteractionSeverity.major,
      title: 'Ciprofloxacin + Azithromycin Additive QT Prolongation',
      mechanism:
          'Dual electrophysiological inhibition of cardiac delayed-rectifier potassium (hERG/IKr) channels.',
      clinicalRisk:
          'Severe electrocardiographic QT prolongation, increasing risk of Torsades de Pointes ventricular arrhythmia and cardiac arrest.',
      clinicalManagement:
          'Contraindicated combination unless strictly indicated by culture sensitivity and monitored by telemetry ECG.',
      evidence: InteractionEvidence(
        sourceName: 'American Heart Association (AHA) / CredibleMeds',
        citation: 'AHA Scientific Statement: Drug-Induced QT Prolongation',
        reviewDate: '2025',
        monographReference: 'AHA-QT-2020',
      ),
    ),
    const DrugInteractionRule(
      ruleId: 'DDI-LEV-AZI-08',
      ingredientA: 'levofloxacin',
      ingredientB: 'azithromycin',
      severity: InteractionSeverity.major,
      title: 'Levofloxacin + Azithromycin High Arrhythmia Hazard',
      mechanism:
          'Synergistic delay in cardiac ventricular repolarization via IKr blockade.',
      clinicalRisk:
          'Elevated incidence of malignant ventricular arrhythmias and fatal syncope.',
      clinicalManagement:
          'Do not combine two QT-prolonging antimicrobials. Review baseline electrolyte status.',
      evidence: InteractionEvidence(
        sourceName: 'CredibleMeds QT Registry / BNF 84',
        citation: 'CredibleMeds: Known Risk of Torsades de Pointes',
        reviewDate: '2025',
      ),
    ),

    // 5. Domperidone + Fluoroquinolones / Azithromycin (Severe QT Prolongation)
    const DrugInteractionRule(
      ruleId: 'DDI-DOM-CIP-09',
      ingredientA: 'domperidone',
      ingredientB: 'ciprofloxacin',
      severity: InteractionSeverity.major,
      title: 'Domperidone + Ciprofloxacin Cardiac Arrhythmia Risk',
      mechanism:
          'Additive electrophysiological delay of cardiac repolarization and CYP1A2 metabolic inhibition.',
      clinicalRisk:
          'Elevated plasma domperidone levels and marked QT interval prolongation.',
      clinicalManagement:
          'Contraindicated. Use alternative antiemetic (e.g., non-QT prolonging agent).',
      evidence: InteractionEvidence(
        sourceName: 'MHRA Drug Safety Bulletin',
        citation: 'MHRA: Domperidone cardiac risks and contraindications',
        reviewDate: '2025',
      ),
    ),
    const DrugInteractionRule(
      ruleId: 'DDI-DOM-AZI-10',
      ingredientA: 'domperidone',
      ingredientB: 'azithromycin',
      severity: InteractionSeverity.major,
      title: 'Domperidone + Azithromycin Ventricular Arrhythmia Risk',
      mechanism:
          'Synergistic electrophysiological prolongation of the cardiac ventricular action potential.',
      clinicalRisk:
          'Risk of Torsades de Pointes and fatal arrhythmias, particularly in hypokalemic or elderly patients.',
      clinicalManagement:
          'Avoid combination. Consider alternative gastroprokinetic or antiemetic therapy.',
      evidence: InteractionEvidence(
        sourceName: 'European Medicines Agency (EMA) PRAC Review',
        citation: 'EMA PRAC Recommendation on Domperidone',
        reviewDate: '2025',
      ),
    ),

    // 6. Azithromycin + Statins (Atorvastatin / Rosuvastatin)
    const DrugInteractionRule(
      ruleId: 'DDI-AZI-ATO-11',
      ingredientA: 'azithromycin',
      ingredientB: 'atorvastatin',
      severity: InteractionSeverity.moderate,
      title: 'Azithromycin + Atorvastatin Myopathy & Rhabdomyolysis Risk',
      mechanism:
          'Inhibition of hepatic OATP uptake transporters and CYP3A4 pathway, increasing statin exposure.',
      clinicalRisk:
          'Marked increase in statin serum concentrations; risk of debilitating muscle pain, myopathy, and rhabdomyolysis.',
      clinicalManagement:
          'Consider temporarily withholding statin therapy during short-course azithromycin administration. Instruct patient to report unexplained muscle tenderness.',
      evidence: InteractionEvidence(
        sourceName: 'British National Formulary (BNF 84)',
        citation: 'BNF Section 2.12: Lipid-regulating drugs and Antibacterials',
        reviewDate: '2025/2026',
      ),
    ),
    const DrugInteractionRule(
      ruleId: 'DDI-AZI-ROS-12',
      ingredientA: 'azithromycin',
      ingredientB: 'rosuvastatin',
      severity: InteractionSeverity.moderate,
      title: 'Azithromycin + Rosuvastatin Elevated Statin Exposure',
      mechanism:
          'Modulation of hepatic membrane transport (OATP1B1/B3), increasing systemic rosuvastatin AUC.',
      clinicalRisk:
          'Elevated systemic rosuvastatin levels; potential for muscle ache, elevated creatine kinase, and renal stress.',
      clinicalManagement:
          'Monitor for muscle discomfort; maintain hydration. Suspend statin if significant myalgia develops.',
      evidence: InteractionEvidence(
        sourceName: 'British National Formulary (BNF 84)',
        citation: 'BNF Section 2.12: Statins and Macrolides',
        reviewDate: '2025/2026',
      ),
    ),

    // 7. Ciprofloxacin + PPIs (Omeprazole / Esomeprazole)
    const DrugInteractionRule(
      ruleId: 'DDI-CIP-OME-13',
      ingredientA: 'ciprofloxacin',
      ingredientB: 'omeprazole',
      severity: InteractionSeverity.moderate,
      title: 'Ciprofloxacin + Omeprazole Reduced Antimicrobial Absorption',
      mechanism:
          'Proton pump inhibition elevates intragastric pH, decreasing ciprofloxacin dissolution and bioavailability by ~30%.',
      clinicalRisk:
          'Sub-therapeutic antimicrobial concentrations risking clinical treatment failure and bacterial resistance.',
      clinicalManagement:
          'Separate administration: take ciprofloxacin at least 2 hours before or 4 hours after omeprazole.',
      evidence: InteractionEvidence(
        sourceName: 'British National Formulary (BNF 84)',
        citation: 'BNF Section 5.1.12: Quinolones & Acid Reducers',
        reviewDate: '2025/2026',
      ),
    ),
    const DrugInteractionRule(
      ruleId: 'DDI-CIP-ESO-14',
      ingredientA: 'ciprofloxacin',
      ingredientB: 'esomeprazole',
      severity: InteractionSeverity.moderate,
      title: 'Ciprofloxacin + Esomeprazole Decreased Antibiotic Uptake',
      mechanism:
          'Gastric acid suppression blunts ciprofloxacin ionization and mucosal absorption.',
      clinicalRisk:
          'Diminished antibacterial efficacy.',
      clinicalManagement:
          'Space dosing by at least 2 to 4 hours.',
      evidence: InteractionEvidence(
        sourceName: 'British National Formulary (BNF 84)',
        citation: 'BNF Section 5.1.12: Quinolones and Antacids/PPIs',
        reviewDate: '2025/2026',
      ),
    ),

    // 8. NSAIDs + ARBs (Losartan)
    const DrugInteractionRule(
      ruleId: 'DDI-IBU-LOS-15',
      ingredientA: 'ibuprofen',
      ingredientB: 'losartan',
      severity: InteractionSeverity.moderate,
      title: 'Ibuprofen + Losartan Renal Impairment & Blood Pressure Blunting',
      mechanism:
          'NSAIDs inhibit vasodilatory prostaglandins at renal afferent arteriole, while ARBs dilate efferent arteriole, sharply dropping glomerular filtration pressure.',
      clinicalRisk:
          'Acute kidney injury (AKI) risk, hyperkalemia, and blunting of antihypertensive effect.',
      clinicalManagement:
          'Monitor blood pressure and renal function (serum creatinine). Ensure adequate hydration; limit NSAID duration.',
      evidence: InteractionEvidence(
        sourceName: 'British National Formulary (BNF 84)',
        citation: 'BNF Section 2.5.5: Renin-Angiotensin System Antagonists and NSAIDs',
        reviewDate: '2025/2026',
      ),
    ),
    const DrugInteractionRule(
      ruleId: 'DDI-DIC-LOS-16',
      ingredientA: 'diclofenac',
      ingredientB: 'losartan',
      severity: InteractionSeverity.moderate,
      title: 'Diclofenac + Losartan Nephrotoxicity Advisory',
      mechanism:
          'Synergistic reduction of intraglomerular hydrostatic pressure and sodium retention.',
      clinicalRisk:
          'Potential acute kidney injury, fluid retention, and diminished blood pressure control.',
      clinicalManagement:
          'Monitor renal function. Keep NSAID use brief and avoid in volume-depleted patients.',
      evidence: InteractionEvidence(
        sourceName: 'KDIGO Clinical Practice Guideline / BNF 84',
        citation: 'KDIGO: Acute Kidney Injury Evaluation and Management',
        reviewDate: '2025',
      ),
    ),

    // 9. NSAIDs + Beta-Blockers (Bisoprolol)
    const DrugInteractionRule(
      ruleId: 'DDI-IBU-BIS-17',
      ingredientA: 'ibuprofen',
      ingredientB: 'bisoprolol',
      severity: InteractionSeverity.moderate,
      title: 'Ibuprofen + Bisoprolol Antagonism of Antihypertensive Effect',
      mechanism:
          'Inhibition of renal vasodilatory prostaglandins leads to sodium/fluid retention and vasoconstriction.',
      clinicalRisk:
          'Loss of blood pressure control; elevation of mean arterial pressure.',
      clinicalManagement:
          'Monitor blood pressure regularly. Avoid chronic concurrent NSAID use.',
      evidence: InteractionEvidence(
        sourceName: 'British National Formulary (BNF 84)',
        citation: 'BNF Section 2.4: Beta-adrenoceptor blocking drugs and NSAIDs',
        reviewDate: '2025/2026',
      ),
    ),

    // 10. Metformin + NSAIDs (Lactic Acidosis Precaution)
    const DrugInteractionRule(
      ruleId: 'DDI-MET-IBU-18',
      ingredientA: 'metformin',
      ingredientB: 'ibuprofen',
      severity: InteractionSeverity.moderate,
      title: 'Metformin + Ibuprofen Renal Function Alert',
      mechanism:
          'NSAIDs can cause acute deterioration in renal hemodynamics, impairing metformin clearance.',
      clinicalRisk:
          'Metformin accumulation elevating the risk of rare but life-threatening lactic acidosis.',
      clinicalManagement:
          'Assess renal status prior to co-prescribing. Maintain patient hydration; discontinue NSAID if renal function declines.',
      evidence: InteractionEvidence(
        sourceName: 'British National Formulary (BNF 84)',
        citation: 'BNF Section 6.1.2: Antidiabetic Drugs & Nephrotoxic Agents',
        reviewDate: '2025/2026',
      ),
    ),

    // 11. Glimepiride + Salicylates (Aspirin)
    const DrugInteractionRule(
      ruleId: 'DDI-GLI-ASP-19',
      ingredientA: 'glimepiride',
      ingredientB: 'aspirin',
      severity: InteractionSeverity.moderate,
      title: 'Glimepiride + Aspirin Hypoglycemia Enhancement',
      mechanism:
          'Salicylates displace sulfonylureas from plasma protein-binding sites and potentiate pancreatic insulin release.',
      clinicalRisk:
          'Elevated risk of severe, prolonged hypoglycemia episodes.',
      clinicalManagement:
          'Advise patient to monitor blood glucose more frequently. Adjust sulfonylurea dosage if necessary.',
      evidence: InteractionEvidence(
        sourceName: 'British National Formulary (BNF 84)',
        citation: 'BNF Section 6.1.2: Sulfonylureas and Salicylates',
        reviewDate: '2025/2026',
      ),
    ),

    // 12. Paracetamol + Ibuprofen (Timing & GI Advisory)
    const DrugInteractionRule(
      ruleId: 'DDI-PAR-IBU-20',
      ingredientA: 'paracetamol',
      ingredientB: 'ibuprofen',
      severity: InteractionSeverity.minor,
      title: 'Paracetamol + Ibuprofen Staggered Administration Advisory',
      mechanism:
          'Complementary central (paracetamol) and peripheral (ibuprofen) analgesic pathways.',
      clinicalRisk:
          'Generally well-tolerated when within therapeutic limits; potential GI irritation from ibuprofen and inadvertent paracetamol overdose if combination products are mixed.',
      clinicalManagement:
          'Staggering doses every 4 to 6 hours is preferred over concurrent administration. Always take ibuprofen with food.',
      evidence: InteractionEvidence(
        sourceName: 'NICE Clinical Knowledge Summaries (CKS) / BNF',
        citation: 'NICE CKS: Mild to moderate pain management',
        reviewDate: '2025',
      ),
    ),
  ];

  /// Normalizes brand names and raw generic strings into standardized active ingredient identifiers.
  /// Handles combination products (e.g. "Paracetamol + Caffeine", "Amoxicillin + Clavulanic Acid").
  static List<String> extractNormalizedIngredients(MedicineModel med) {
    final String raw = '${med.genericName} ${med.brandName} ${med.medicineName}'.toLowerCase();
    final Set<String> normalized = <String>{};

    // Paracetamol / Acetaminophen
    if (raw.contains('paracetamol') ||
        raw.contains('acetaminophen') ||
        raw.contains('calpol') ||
        raw.contains('panadol') ||
        raw.contains('febrol') ||
        raw.contains('disprol')) {
      normalized.add('paracetamol');
    }

    // Caffeine (in combinations like Panadol Extra)
    if (raw.contains('caffeine')) {
      normalized.add('caffeine');
    }

    // Ibuprofen
    if (raw.contains('ibuprofen') || raw.contains('brufen')) {
      normalized.add('ibuprofen');
    }

    // Aspirin / Acetylsalicylic Acid
    if (raw.contains('aspirin') ||
        raw.contains('acetylsalicylic') ||
        raw.contains('disprin') ||
        raw.contains('loprin') ||
        raw.contains('ascard')) {
      normalized.add('aspirin');
    }

    // Diclofenac
    if (raw.contains('diclofenac') ||
        raw.contains('voltral') ||
        raw.contains('voren') ||
        raw.contains('caflam')) {
      normalized.add('diclofenac');
    }

    // Mefenamic Acid
    if (raw.contains('mefenamic') || raw.contains('ponstan')) {
      normalized.add('mefenamic_acid');
    }

    // Omeprazole
    if (raw.contains('omeprazole') ||
        raw.contains('risek') ||
        raw.contains('omez')) {
      normalized.add('omeprazole');
    }

    // Esomeprazole
    if (raw.contains('esomeprazole') || raw.contains('nexum')) {
      normalized.add('esomeprazole');
    }

    // Amoxicillin
    if (raw.contains('amoxicillin') ||
        raw.contains('augmentin') ||
        raw.contains('curam') ||
        raw.contains('klavox') ||
        raw.contains('mox')) {
      normalized.add('amoxicillin');
    }

    // Clavulanic Acid
    if (raw.contains('clavulanic') ||
        raw.contains('clavulanate') ||
        raw.contains('augmentin') ||
        raw.contains('curam') ||
        raw.contains('klavox')) {
      normalized.add('clavulanic_acid');
    }

    // Ciprofloxacin
    if (raw.contains('ciprofloxacin') ||
        raw.contains('novidat') ||
        raw.contains('ciproxin')) {
      normalized.add('ciprofloxacin');
    }

    // Levofloxacin
    if (raw.contains('levofloxacin') ||
        raw.contains('leflox') ||
        raw.contains('cravit')) {
      normalized.add('levofloxacin');
    }

    // Azithromycin
    if (raw.contains('azithromycin') ||
        raw.contains('zithromax') ||
        raw.contains('azomax')) {
      normalized.add('azithromycin');
    }

    // Cefixime
    if (raw.contains('cefixime') ||
        raw.contains('cefspan') ||
        raw.contains('maxima')) {
      normalized.add('cefixime');
    }

    // Metronidazole
    if (raw.contains('metronidazole') ||
        raw.contains('flagyl') ||
        raw.contains('entamizole')) {
      normalized.add('metronidazole');
    }

    // Diloxanide
    if (raw.contains('diloxanide') || raw.contains('entamizole')) {
      normalized.add('diloxanide');
    }

    // Amlodipine
    if (raw.contains('amlodipine') || raw.contains('norvasc')) {
      normalized.add('amlodipine');
    }

    // Losartan
    if (raw.contains('losartan') || raw.contains('cozaar')) {
      normalized.add('losartan');
    }

    // Bisoprolol
    if (raw.contains('bisoprolol') || raw.contains('concor')) {
      normalized.add('bisoprolol');
    }

    // Atorvastatin
    if (raw.contains('atorvastatin') || raw.contains('lipitor')) {
      normalized.add('atorvastatin');
    }

    // Rosuvastatin
    if (raw.contains('rosuvastatin') ||
        raw.contains('crestor') ||
        raw.contains('x-plat')) {
      normalized.add('rosuvastatin');
    }

    // Metformin
    if (raw.contains('metformin') || raw.contains('glucophage')) {
      normalized.add('metformin');
    }

    // Glimepiride
    if (raw.contains('glimepiride') ||
        raw.contains('getryl') ||
        raw.contains('amaryl')) {
      normalized.add('glimepiride');
    }

    // Sitagliptin
    if (raw.contains('sitagliptin') || raw.contains('januvia')) {
      normalized.add('sitagliptin');
    }

    // Salbutamol
    if (raw.contains('salbutamol') || raw.contains('ventolin')) {
      normalized.add('salbutamol');
    }

    // Cetirizine
    if (raw.contains('cetirizine') || raw.contains('zyrtec')) {
      normalized.add('cetirizine');
    }

    // Fexofenadine
    if (raw.contains('fexofenadine') || raw.contains('telfast')) {
      normalized.add('fexofenadine');
    }

    // Domperidone
    if (raw.contains('domperidone') || raw.contains('motilium')) {
      normalized.add('domperidone');
    }

    // Famotidine
    if (raw.contains('famotidine') || raw.contains('famopsin')) {
      normalized.add('famotidine');
    }

    // Warfarin
    if (raw.contains('warfarin') || raw.contains('coumadin')) {
      normalized.add('warfarin');
    }

    return normalized.toList()..sort();
  }

  /// Evaluates multi-drug interaction profile across all selected medicines.
  /// Evaluates duplicate ingredients, evidence-backed clinical rules, and safe missing-data notifications.
  static DrugInteractionReport evaluate({
    required List<MedicineModel> selectedMedicines,
  }) {
    if (selectedMedicines.length < 2) {
      return DrugInteractionReport(
        selectedMedicines: selectedMedicines,
        evaluatedAt: DateTime.now(),
        educationalDisclaimer: educationalDisclaimer,
      );
    }

    final List<DrugInteractionPairResult> duplicateWarnings = [];
    final List<DrugInteractionPairResult> confirmedInteractions = [];
    final List<DrugInteractionPairResult> unmappedOrIncomplete = [];

    // Track evaluated ingredient pairs to prevent duplicate alerts
    final Set<String> processedAlertKeys = <String>{};

    // 1. Evaluate all distinct pairs of selected medicines (i < j)
    for (int i = 0; i < selectedMedicines.length; i++) {
      for (int j = i + 1; j < selectedMedicines.length; j++) {
        final medA = selectedMedicines[i];
        final medB = selectedMedicines[j];

        final ingredientsA = extractNormalizedIngredients(medA);
        final ingredientsB = extractNormalizedIngredients(medB);

        // Handle completely unmapped medicine (e.g. custom or unindexed formulation)
        if (ingredientsA.isEmpty || ingredientsB.isEmpty) {
          unmappedOrIncomplete.add(
            DrugInteractionPairResult(
              medicineA: medA,
              medicineB: medB,
              ingredientA: ingredientsA.isNotEmpty ? ingredientsA.first : 'Unindexed',
              ingredientB: ingredientsB.isNotEmpty ? ingredientsB.first : 'Unindexed',
              severity: InteractionSeverity.unknown,
              headline: '${medA.brandName} + ${medB.brandName}: Incomplete Ingredient Profile',
              mechanism: 'One or both products lack indexed active ingredient records in the reference formulary.',
              clinicalRisk: 'Interaction potential cannot be evaluated automatically.',
              clinicalManagement:
                  'Interaction information unavailable or incomplete. This does not mean the combination is safe. Consult your pharmacist or physician.',
            ),
          );
          continue;
        }

        // Cross-compare each ingredient of Med A with each ingredient of Med B
        bool foundAnyRuleForThisMedPair = false;

        for (final ingA in ingredientsA) {
          for (final ingB in ingredientsB) {
            // A. Duplicate Active Ingredient Check
            if (ingA == ingB) {
              final dupKey = 'DUP_${ingA}_${medA.medicineId}_${medB.medicineId}';
              if (!processedAlertKeys.contains(dupKey)) {
                processedAlertKeys.add(dupKey);
                final formattedSalt = ingA.replaceAll('_', ' ').toUpperCase();
                duplicateWarnings.add(
                  DrugInteractionPairResult(
                    medicineA: medA,
                    medicineB: medB,
                    ingredientA: ingA,
                    ingredientB: ingB,
                    isDuplicateIngredient: true,
                    severity: InteractionSeverity.duplicateIngredient,
                    headline: 'Duplicate Active Ingredient: $formattedSalt',
                    mechanism:
                        'Both ${medA.brandName} (${medA.strength}) and ${medB.brandName} (${medB.strength}) contain $formattedSalt.',
                    clinicalRisk:
                        'High risk of inadvertent cumulative overdose and toxicity (e.g., severe acute hepatotoxicity if paracetamol exceeds 4,000 mg/day, or gastric ulceration if NSAIDs are duplicated).',
                    clinicalManagement:
                        'Do not combine without explicit physician direction. Choose one formulation or review total cumulative daily dosage with a pharmacist.',
                    evidence: const InteractionEvidence(
                      sourceName: 'British National Formulary / WHO Model Formulary',
                      citation: 'BNF Guidelines on Duplicate Active Ingredients and Overdose Prevention',
                      reviewDate: '2025/2026',
                    ),
                  ),
                );
                foundAnyRuleForThisMedPair = true;
              }
              continue;
            }

            // B. Curated Evidence-Based Interaction Rules Check
            DrugInteractionRule? matched;
            for (final rule in _curatedRules) {
              if (rule.matches(ingA, ingB)) {
                matched = rule;
                break;
              }
            }

            if (matched != null) {
              final ruleKey = 'RULE_${matched.ruleId}_${medA.medicineId}_${medB.medicineId}';
              if (!processedAlertKeys.contains(ruleKey)) {
                processedAlertKeys.add(ruleKey);
                confirmedInteractions.add(
                  DrugInteractionPairResult(
                    medicineA: medA,
                    medicineB: medB,
                    ingredientA: ingA,
                    ingredientB: ingB,
                    matchedRule: matched,
                    severity: matched.severity,
                    headline: '${medA.brandName} + ${medB.brandName}: ${matched.title}',
                    mechanism: matched.mechanism,
                    clinicalRisk: matched.clinicalRisk,
                    clinicalManagement: matched.clinicalManagement,
                    evidence: matched.evidence,
                  ),
                );
                foundAnyRuleForThisMedPair = true;
              }
            }
          }
        }

        // C. If no duplicate ingredient and no curated rule matched this pair
        if (!foundAnyRuleForThisMedPair) {
          final missingKey = 'MISSING_${medA.medicineId}_${medB.medicineId}';
          if (!processedAlertKeys.contains(missingKey)) {
            processedAlertKeys.add(missingKey);
            unmappedOrIncomplete.add(
              DrugInteractionPairResult(
                medicineA: medA,
                medicineB: medB,
                ingredientA: ingredientsA.join(', '),
                ingredientB: ingredientsB.join(', '),
                severity: InteractionSeverity.unknown,
                headline: '${medA.brandName} + ${medB.brandName}: No Reference Interaction On File',
                mechanism: 'No documented pairwise interaction rule exists in the curated formulary dataset for this specific combination.',
                clinicalRisk: 'Unrecorded clinical interactions may still exist outside current curated reference rules.',
                clinicalManagement:
                    'Interaction information unavailable or incomplete. This does not mean the combination is safe. Automated screening covers verified reference rules only. Consult your pharmacist or physician.',
              ),
            );
          }
        }
      }
    }

    return DrugInteractionReport(
      selectedMedicines: selectedMedicines,
      duplicateWarnings: duplicateWarnings,
      confirmedInteractions: confirmedInteractions,
      unmappedOrIncompletePairs: unmappedOrIncomplete,
      evaluatedAt: DateTime.now(),
      educationalDisclaimer: educationalDisclaimer,
    );
  }
}
