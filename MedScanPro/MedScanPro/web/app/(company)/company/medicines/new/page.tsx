'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';

export default function NewMedicineSubmissionPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submittedData, setSubmittedData] = useState<any | null>(null);
  const [targetCompanyId, setTargetCompanyId] = useState('comp_gs_pakistan');

  const [formData, setFormData] = useState({
    medicineName: '',
    genericName: '',
    brandName: '',
    companyName: 'GlaxoSmithKline Pakistan',
    strength: '',
    dosageForm: 'Tablet',
    registrationInfo: '',
    packSize: '',
    indications: '',
    storageCondition: 'Store below 25°C in a dry place protected from sunlight',
    precautions: '',
    description: '',
    referencePrice: '',
  });

  useEffect(() => {
    // Read session to resolve authorized company context
    fetch('/api/auth/session')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user?.companyId) {
          setTargetCompanyId(data.user.companyId);
        }
      })
      .catch(() => {});

    fetch('/api/companies')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.company?.companyName) {
          setFormData((prev) => ({
            ...prev,
            companyName: data.company.companyName,
          }));
        } else if (data?.company?.name) {
          setFormData((prev) => ({
            ...prev,
            companyName: data.company.name,
          }));
        }
      })
      .catch(() => {});
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const updated = { ...prev };
        delete updated[name];
        return updated;
      });
    }
  };

  const validateStep = (currentStep: number): boolean => {
    const errors: Record<string, string> = {};

    if (currentStep === 1) {
      if (!formData.medicineName.trim()) {
        errors.medicineName = 'Medicine formulation name is required.';
      }
      if (!formData.genericName.trim()) {
        errors.genericName = 'Generic name (INN) is required.';
      }
      if (!formData.brandName.trim()) {
        errors.brandName = 'Commercial brand name is required.';
      }
      if (!formData.registrationInfo.trim()) {
        errors.registrationInfo = 'DRAP or regulatory registration number is required.';
      }
    } else if (currentStep === 2) {
      if (!formData.strength.trim()) {
        errors.strength = 'Strength / potency specification is required (e.g. 500mg).';
      }
      if (!formData.packSize.trim()) {
        errors.packSize = 'Packaging configuration is required (e.g. 20 Tablets / Blister).';
      }
      if (!formData.indications.trim()) {
        errors.indications = 'Primary therapeutic indications are required.';
      }
    } else if (currentStep === 3) {
      const price = parseFloat(formData.referencePrice);
      if (isNaN(price) || price <= 0) {
        errors.referencePrice = 'Maximum Retail Price must be a positive number greater than 0.';
      }
      if (!formData.storageCondition.trim()) {
        errors.storageCondition = 'Storage conditions are required.';
      }
      if (!formData.precautions.trim()) {
        errors.precautions = 'Contraindications and safety warnings are required.';
      }
      if (!formData.description.trim()) {
        errors.description = 'Product composition and description are required.';
      }
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNext = () => {
    setError(null);
    if (validateStep(step)) {
      setStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    setError(null);
    setFieldErrors({});
    setStep((prev) => Math.max(1, prev - 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep(1) || !validateStep(2) || !validateStep(3)) {
      setError('Please review all previous steps for missing information.');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch('/api/medicines/submissions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest', // CSRF protection header
        },
        body: JSON.stringify({
          companyId: targetCompanyId,
          ...formData,
          referencePrice: parseFloat(formData.referencePrice) || 0,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit medicine formulation.');
      }

      setSubmittedData({
        id: data.submission?.id || 'SUB-' + Date.now().toString().slice(-6),
        medicineName: formData.medicineName,
        status: data.submission?.status || 'pending',
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setSubmittedData(null);
    setStep(1);
    setFormData({
      medicineName: '',
      genericName: '',
      brandName: '',
      companyName: formData.companyName,
      strength: '',
      dosageForm: 'Tablet',
      registrationInfo: '',
      packSize: '',
      indications: '',
      storageCondition: 'Store below 25°C in a dry place protected from sunlight',
      precautions: '',
      description: '',
      referencePrice: '',
    });
  };

  // SUCCESS CONFIRMATION VIEW
  if (submittedData) {
    return (
      <div className="max-w-2xl mx-auto space-y-6 pt-6 font-sans">
        <div className="bg-white rounded-2xl p-8 border border-slate-200/90 shadow-xs text-center space-y-6">
          <div className="h-16 w-16 bg-emerald-100 text-emerald-600 rounded-full mx-auto flex items-center justify-center text-3xl font-black shadow-xs">
            ✓
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-teal-700 bg-teal-50 px-3 py-1 rounded-full border border-teal-200">
              Submitted for Review
            </span>
            <h2 className="text-2xl font-black text-slate-900 mt-3">
              Medicine Formulation Successfully Submitted
            </h2>
            <p className="text-sm text-slate-500 mt-2 max-w-md mx-auto leading-relaxed">
              Your formulation has been staged for administrative verification. Once approved, you can register production batches for consumer scanning.
            </p>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-left text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-500">Submission ID:</span>
              <span className="font-mono font-bold text-slate-900">{submittedData.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Medicine Name:</span>
              <span className="font-bold text-slate-900">{submittedData.medicineName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Current Status:</span>
              <Badge variant="warning" className="text-[10px]">
                {submittedData.status.toUpperCase()}
              </Badge>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link href="/company/medicines">
              <Button variant="primary" className="bg-[#14B8A6] hover:bg-[#0d9488] font-bold">
                View in Medicine Catalog
              </Button>
            </Link>
            <Button variant="secondary" onClick={resetForm} className="font-bold">
              + Submit Another Medicine
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const stepsList = [
    { num: 1, label: 'Basic Info', desc: 'Brand & Generic' },
    { num: 2, label: 'Formulation', desc: 'Dosage & Strength' },
    { num: 3, label: 'Price & Safety', desc: 'Pricing & Warnings' },
    { num: 4, label: 'Review & Submit', desc: 'Final Confirmation' },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-6 font-sans">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Submit New Medicine
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Stage a new pharmaceutical formulation for DRAP catalog verification.
          </p>
        </div>
        <Link href="/company/medicines">
          <Button variant="secondary" size="sm">
            ← Back to Catalog
          </Button>
        </Link>
      </div>

      {/* Step Progress Indicator */}
      <div className="bg-white rounded-2xl p-4 sm:p-6 border border-slate-200/90 shadow-xs">
        <div className="grid grid-cols-4 gap-2">
          {stepsList.map((s) => {
            const isCompleted = step > s.num;
            const isCurrent = step === s.num;

            return (
              <div
                key={s.num}
                className={`flex flex-col items-center text-center p-2 rounded-xl transition ${
                  isCurrent
                    ? 'bg-teal-50 border border-teal-200'
                    : isCompleted
                    ? 'bg-slate-50'
                    : 'opacity-50'
                }`}
              >
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black mb-1.5 transition ${
                    isCurrent
                      ? 'bg-[#14B8A6] text-white shadow-xs'
                      : isCompleted
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {isCompleted ? '✓' : s.num}
                </div>
                <span className={`text-xs font-bold ${isCurrent ? 'text-teal-900' : 'text-slate-700'}`}>
                  {s.label}
                </span>
                <span className="hidden sm:inline text-[10px] text-slate-400 mt-0.5">
                  {s.desc}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Error Alert Banner */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-3">
          <svg className="w-5 h-5 text-rose-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="font-semibold">{error}</span>
        </div>
      )}

      {/* Form Card */}
      <Card>
        <form onSubmit={step === 4 ? handleSubmit : (e) => { e.preventDefault(); handleNext(); }}>
          {/* STEP 1: BASIC INFORMATION */}
          {step === 1 && (
            <div className="space-y-5 animate-in fade-in duration-150">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-base font-bold text-slate-900">Step 1: Basic Information</h3>
                <p className="text-xs text-slate-500">Provide official identity and registration identifiers.</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Full Medicine Name <span className="text-rose-500">*</span>
                </label>
                <Input
                  name="medicineName"
                  placeholder="e.g. Amoxicillin 500mg Capsules"
                  value={formData.medicineName}
                  onChange={handleChange}
                  error={fieldErrors.medicineName}
                  className="rounded-xl"
                />
                <p className="text-[11px] text-slate-400 mt-1">Full commercial product name including strength and form.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Generic Name (INN) <span className="text-rose-500">*</span>
                  </label>
                  <Input
                    name="genericName"
                    placeholder="e.g. Amoxicillin Trihydrate"
                    value={formData.genericName}
                    onChange={handleChange}
                    error={fieldErrors.genericName}
                    className="rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Brand Name <span className="text-rose-500">*</span>
                  </label>
                  <Input
                    name="brandName"
                    placeholder="e.g. Amoxil"
                    value={formData.brandName}
                    onChange={handleChange}
                    error={fieldErrors.brandName}
                    className="rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  DRAP Registration Number <span className="text-rose-500">*</span>
                </label>
                <Input
                  name="registrationInfo"
                  placeholder="e.g. DRAP-REG-004812"
                  value={formData.registrationInfo}
                  onChange={handleChange}
                  error={fieldErrors.registrationInfo}
                  className="rounded-xl"
                />
                <p className="text-[11px] text-slate-400 mt-1">Official license number issued by the drug regulatory authority.</p>
              </div>
            </div>
          )}

          {/* STEP 2: MEDICINE DETAILS */}
          {step === 2 && (
            <div className="space-y-5 animate-in fade-in duration-150">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-base font-bold text-slate-900">Step 2: Formulation & Packaging</h3>
                <p className="text-xs text-slate-500">Specify strength, dosage configuration, and clinical indications.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Dosage Form <span className="text-rose-500">*</span>
                  </label>
                  <select
                    name="dosageForm"
                    value={formData.dosageForm}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-[#14B8A6]"
                  >
                    <option value="Tablet">Tablet</option>
                    <option value="Capsule">Capsule</option>
                    <option value="Syrup">Syrup</option>
                    <option value="Suspension">Suspension</option>
                    <option value="Injection">Injection</option>
                    <option value="Ointment">Ointment</option>
                    <option value="Inhaler">Inhaler</option>
                    <option value="Drops">Eye/Ear Drops</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Strength / Potency <span className="text-rose-500">*</span>
                  </label>
                  <Input
                    name="strength"
                    placeholder="e.g. 500mg, 250mg/5ml"
                    value={formData.strength}
                    onChange={handleChange}
                    error={fieldErrors.strength}
                    className="rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Pack Size Configuration <span className="text-rose-500">*</span>
                </label>
                <Input
                  name="packSize"
                  placeholder="e.g. 20 Capsules (2 x 10 Blister Pack)"
                  value={formData.packSize}
                  onChange={handleChange}
                  error={fieldErrors.packSize}
                  className="rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Therapeutic Indications <span className="text-rose-500">*</span>
                </label>
                <textarea
                  name="indications"
                  rows={3}
                  placeholder="e.g. Treatment of respiratory tract infections, otitis media, and skin infections."
                  value={formData.indications}
                  onChange={handleChange}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-medium text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-[#14B8A6] ${
                    fieldErrors.indications ? 'border-rose-400' : 'border-slate-200'
                  }`}
                />
                {fieldErrors.indications && (
                  <p className="text-[11px] text-rose-600 mt-1">{fieldErrors.indications}</p>
                )}
              </div>
            </div>
          )}

          {/* STEP 3: PRICE & PACKAGING */}
          {step === 3 && (
            <div className="space-y-5 animate-in fade-in duration-150">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-base font-bold text-slate-900">Step 3: Pricing & Safety Information</h3>
                <p className="text-xs text-slate-500">Provide price ceiling, storage instructions, and clinical precautions.</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Maximum Retail Price (PKR) <span className="text-rose-500">*</span>
                </label>
                <Input
                  name="referencePrice"
                  type="number"
                  step="0.01"
                  placeholder="e.g. 350.00"
                  value={formData.referencePrice}
                  onChange={handleChange}
                  error={fieldErrors.referencePrice}
                  className="rounded-xl"
                />
                <p className="text-[11px] text-slate-400 mt-1">Official proposed consumer ceiling price.</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Storage Conditions <span className="text-rose-500">*</span>
                </label>
                <Input
                  name="storageCondition"
                  placeholder="e.g. Store below 25°C in a dry place protected from sunlight"
                  value={formData.storageCondition}
                  onChange={handleChange}
                  error={fieldErrors.storageCondition}
                  className="rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Safety Precautions & Warnings <span className="text-rose-500">*</span>
                </label>
                <textarea
                  name="precautions"
                  rows={3}
                  placeholder="e.g. Contraindicated in patients with hypersensitivity to penicillin. Keep out of reach of children."
                  value={formData.precautions}
                  onChange={handleChange}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-medium text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-[#14B8A6] ${
                    fieldErrors.precautions ? 'border-rose-400' : 'border-slate-200'
                  }`}
                />
                {fieldErrors.precautions && (
                  <p className="text-[11px] text-rose-600 mt-1">{fieldErrors.precautions}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Product Description & Composition <span className="text-rose-500">*</span>
                </label>
                <textarea
                  name="description"
                  rows={3}
                  placeholder="e.g. Each capsule contains Amoxicillin Trihydrate BP equivalent to Amoxicillin 500mg."
                  value={formData.description}
                  onChange={handleChange}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-medium text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-[#14B8A6] ${
                    fieldErrors.description ? 'border-rose-400' : 'border-slate-200'
                  }`}
                />
                {fieldErrors.description && (
                  <p className="text-[11px] text-rose-600 mt-1">{fieldErrors.description}</p>
                )}
              </div>
            </div>
          )}

          {/* STEP 4: REVIEW & SUBMIT */}
          {step === 4 && (
            <div className="space-y-5 animate-in fade-in duration-150">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-base font-bold text-slate-900">Step 4: Review Formulation Details</h3>
                <p className="text-xs text-slate-500">Verify all information before submitting to the regulatory review queue.</p>
              </div>

              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <span className="text-slate-400 font-semibold block uppercase text-[10px]">Medicine Name</span>
                    <span className="font-bold text-slate-900 text-sm">{formData.medicineName}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-semibold block uppercase text-[10px]">Brand & Generic</span>
                    <span className="font-bold text-slate-900">{formData.brandName} ({formData.genericName})</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-semibold block uppercase text-[10px]">Dosage & Strength</span>
                    <span className="font-bold text-slate-900">{formData.dosageForm} — {formData.strength}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-semibold block uppercase text-[10px]">Registration Info</span>
                    <span className="font-bold text-slate-900">{formData.registrationInfo}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-semibold block uppercase text-[10px]">Pack Size</span>
                    <span className="font-bold text-slate-900">{formData.packSize}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-semibold block uppercase text-[10px]">Maximum Retail Price</span>
                    <span className="font-bold text-teal-700 text-sm">Rs. {Number(formData.referencePrice || 0).toFixed(2)}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200">
                  <span className="text-slate-400 font-semibold block uppercase text-[10px] mb-1">Indications</span>
                  <p className="text-slate-700">{formData.indications}</p>
                </div>

                <div className="pt-2 border-t border-slate-200">
                  <span className="text-slate-400 font-semibold block uppercase text-[10px] mb-1">Storage Condition</span>
                  <p className="text-slate-700">{formData.storageCondition}</p>
                </div>

                <div className="pt-2 border-t border-slate-200">
                  <span className="text-slate-400 font-semibold block uppercase text-[10px] mb-1">Safety Warnings</span>
                  <p className="text-slate-700">{formData.precautions}</p>
                </div>
              </div>

              <div className="p-4 bg-teal-50 border border-teal-200 rounded-xl text-teal-950 text-xs">
                <span className="font-bold block mb-0.5">Ready for Regulatory Review</span>
                Once submitted, this formulation will be sent to the DRAP Admin queue. You will receive real-time notifications on approval or rejection.
              </div>
            </div>
          )}

          {/* Form Actions (Back / Next / Submit) */}
          <div className="mt-8 pt-4 border-t border-slate-100 flex items-center justify-between">
            {step > 1 ? (
              <Button type="button" variant="secondary" onClick={handleBack} disabled={submitting}>
                ← Back
              </Button>
            ) : (
              <Link href="/company/medicines">
                <Button type="button" variant="outline">
                  Cancel
                </Button>
              </Link>
            )}

            {step < 4 ? (
              <Button type="button" variant="primary" onClick={handleNext} className="bg-[#14B8A6] hover:bg-[#0d9488]">
                Next Step →
              </Button>
            ) : (
              <Button
                type="submit"
                variant="primary"
                disabled={submitting}
                className="bg-[#14B8A6] hover:bg-[#0d9488] font-bold shadow-xs"
              >
                {submitting ? 'Submitting Formulation...' : 'Confirm & Submit Medicine'}
              </Button>
            )}
          </div>
        </form>
      </Card>
    </div>
  );
}
