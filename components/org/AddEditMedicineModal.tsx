"use client";

import { useState, type FormEvent } from "react";
import { AlertCircle, Loader2, Pill, Plus, Trash2, X } from "lucide-react";

export type MedicineSchedule = "OTC" | "H" | "H1" | "X";
export type MedicineStatus = "ACTIVE" | "DISCONTINUED" | "ARCHIVED";

export interface MedicineSalt {
  name: string;
  strength: string;
  unit: string;
}

export interface EditableMedicine {
  id: string;
  brandName: string;
  genericName: string;
  manufacturer: string;
  dosageForm: string;
  packSize: string;
  salts: MedicineSalt[];
  schedule: MedicineSchedule;
  rxRequired: boolean;
  hsnCode: string;
  gstPercent: number;
  mrp: number;
  barcode: string | null;
  status: MedicineStatus;
}

interface AddEditMedicineModalProps {
  open: boolean;
  mode: "create" | "edit";
  medicine: EditableMedicine | null;
  onClose: () => void;
  onSaved: (saved: EditableMedicine, mode: "create" | "edit") => void;
}

const DOSAGE_FORM_SUGGESTIONS = [
  "Tablet",
  "Capsule",
  "Syrup",
  "Suspension",
  "Injection",
  "Cream",
  "Ointment",
  "Gel",
  "Drops",
  "Inhaler",
  "Powder",
  "Sachet",
];

const GST_PRESETS = [0, 5, 12, 18, 28];

const SCHEDULE_LABELS: Record<MedicineSchedule, string> = {
  OTC: "OTC (Over the Counter)",
  H: "Schedule H",
  H1: "Schedule H1",
  X: "Schedule X",
};

const EMPTY_SALT: MedicineSalt = { name: "", strength: "", unit: "mg" };

export default function AddEditMedicineModal({
  open,
  mode,
  medicine,
  onClose,
  onSaved,
}: AddEditMedicineModalProps) {
  if (!open) return null;

  return (
    <AddEditMedicineModalContent
      key={`${mode}-${medicine?.id ?? "new"}`}
      mode={mode}
      medicine={medicine}
      onClose={onClose}
      onSaved={onSaved}
    />
  );
}

function AddEditMedicineModalContent({
  mode,
  medicine,
  onClose,
  onSaved,
}: Omit<AddEditMedicineModalProps, "open">) {
  const isEdit = mode === "edit" && Boolean(medicine);
  const [brandName, setBrandName] = useState(isEdit ? medicine!.brandName : "");
  const [genericName, setGenericName] = useState(
    isEdit ? medicine!.genericName : ""
  );
  const [manufacturer, setManufacturer] = useState(
    isEdit ? medicine!.manufacturer : ""
  );
  const [dosageForm, setDosageForm] = useState(
    isEdit ? medicine!.dosageForm : "Tablet"
  );
  const [packSize, setPackSize] = useState(isEdit ? medicine!.packSize : "");
  const [schedule, setSchedule] = useState<MedicineSchedule>(
    isEdit ? medicine!.schedule : "OTC"
  );
  const [rxRequired, setRxRequired] = useState(
    isEdit ? medicine!.rxRequired : false
  );
  const [rxManuallySet, setRxManuallySet] = useState(isEdit);
  const [hsnCode, setHsnCode] = useState(isEdit ? medicine!.hsnCode : "3004");
  const [gstPercent, setGstPercent] = useState(
    isEdit ? String(medicine!.gstPercent) : "12"
  );
  const [mrp, setMrp] = useState(isEdit ? String(medicine!.mrp) : "");
  const [barcode, setBarcode] = useState(isEdit ? medicine!.barcode ?? "" : "");
  const [status, setStatus] = useState<MedicineStatus>(
    isEdit ? medicine!.status : "ACTIVE"
  );
  const [salts, setSalts] = useState<MedicineSalt[]>(
    isEdit ? medicine!.salts.map((s) => ({ ...s })) : []
  );

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleScheduleChange = (next: MedicineSchedule) => {
    setSchedule(next);
    if (!rxManuallySet) {
      setRxRequired(next !== "OTC");
    }
  };

  const addSaltRow = () => {
    if (salts.length >= 20) return;
    setSalts((prev) => [...prev, { ...EMPTY_SALT }]);
  };

  const updateSaltRow = (
    index: number,
    field: keyof MedicineSalt,
    value: string
  ) => {
    setSalts((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row))
    );
  };

  const removeSaltRow = (index: number) => {
    setSalts((prev) => prev.filter((_, i) => i !== index));
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (!brandName.trim()) next.brandName = "Brand name is required.";
    if (!genericName.trim()) next.genericName = "Generic name is required.";
    if (!manufacturer.trim()) next.manufacturer = "Manufacturer is required.";
    if (!dosageForm.trim()) next.dosageForm = "Dosage form is required.";
    if (!packSize.trim()) next.packSize = "Pack size is required.";
    if (hsnCode.trim().length < 4) {
      next.hsnCode = "HSN code must be at least 4 characters.";
    }
    const parsedGst = Number(gstPercent);
    if (gstPercent.trim() === "" || !Number.isFinite(parsedGst) || parsedGst < 0 || parsedGst > 100) {
      next.gstPercent = "GST % must be between 0 and 100.";
    }
    const parsedMrp = Number(mrp);
    if (mrp.trim() === "" || !Number.isFinite(parsedMrp) || parsedMrp < 0) {
      next.mrp = "Enter a valid non-negative MRP.";
    }

    const partialSalt = salts.some((s) => {
      const filled = [s.name.trim(), s.strength.trim(), s.unit.trim()].filter(
        Boolean
      ).length;
      return filled > 0 && filled < 3;
    });
    if (partialSalt) {
      next.salts = "Complete name, strength, and unit for every salt row.";
    }

    setFieldErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!validate()) return;

    const cleanSalts = salts
      .map((s) => ({
        name: s.name.trim(),
        strength: s.strength.trim(),
        unit: s.unit.trim(),
      }))
      .filter((s) => s.name && s.strength && s.unit);

    const basePayload = {
      brandName: brandName.trim(),
      genericName: genericName.trim(),
      manufacturer: manufacturer.trim(),
      dosageForm: dosageForm.trim(),
      packSize: packSize.trim(),
      salts: cleanSalts,
      schedule,
      rxRequired,
      hsnCode: hsnCode.trim().toUpperCase(),
      gstPercent: Number(gstPercent),
      mrp: Number(mrp),
      barcode: barcode.trim(),
    };

    setSubmitting(true);
    try {
      const url =
        mode === "edit" && medicine
          ? `/api/org/medicines/${encodeURIComponent(medicine.id)}`
          : "/api/org/medicines";
      const method = mode === "edit" ? "PATCH" : "POST";
      const payload =
        mode === "edit" ? basePayload : { ...basePayload, status };

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (json.details && typeof json.details === "object") {
          const mapped: Record<string, string> = {};
          for (const [k, v] of Object.entries(
            json.details as Record<string, string[] | undefined>
          )) {
            if (Array.isArray(v) && v[0]) mapped[k] = v[0];
          }
          setFieldErrors(mapped);
        }
        throw new Error(json.error || "Failed to save medicine.");
      }

      if (json.medicine) {
        onSaved(json.medicine as EditableMedicine, mode);
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save medicine.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B224B]/55 p-4 backdrop-blur-xs">
      <div className="flex max-h-[92vh] w-full max-w-[700px] flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#1D6BFF]">
              <Pill size={20} />
            </span>
            <div>
              <h2 className="text-lg font-extrabold text-[#0B224B]">
                {mode === "edit" ? "Edit Medicine" : "Add New Medicine"}
              </h2>
              <p className="text-xs text-slate-500">
                {mode === "edit"
                  ? "Update details for this medicine in your organisation catalog."
                  : "Add a medicine available to your organisation for search and billing."}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-1 flex-col overflow-hidden"
        >
          <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#0B224B]">
                  Brand Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  placeholder="e.g. Dolo 650"
                  className="w-full rounded-xl border border-slate-200 bg-[#F4F7FC]/70 px-3.5 py-2.5 text-sm text-[#0B224B] outline-none transition focus:border-[#1D6BFF] focus:bg-white focus:ring-2 focus:ring-[#1D6BFF]/15"
                />
                {fieldErrors.brandName && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {fieldErrors.brandName}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#0B224B]">
                  Generic Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={genericName}
                  onChange={(e) => setGenericName(e.target.value)}
                  placeholder="e.g. Paracetamol 650mg"
                  className="w-full rounded-xl border border-slate-200 bg-[#F4F7FC]/70 px-3.5 py-2.5 text-sm text-[#0B224B] outline-none transition focus:border-[#1D6BFF] focus:bg-white focus:ring-2 focus:ring-[#1D6BFF]/15"
                />
                {fieldErrors.genericName && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {fieldErrors.genericName}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#0B224B]">
                  Manufacturer <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={manufacturer}
                  onChange={(e) => setManufacturer(e.target.value)}
                  placeholder="e.g. Micro Labs Ltd"
                  className="w-full rounded-xl border border-slate-200 bg-[#F4F7FC]/70 px-3.5 py-2.5 text-sm text-[#0B224B] outline-none transition focus:border-[#1D6BFF] focus:bg-white focus:ring-2 focus:ring-[#1D6BFF]/15"
                />
                {fieldErrors.manufacturer && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {fieldErrors.manufacturer}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#0B224B]">
                  Dosage Form <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  list="dosage-form-suggestions"
                  value={dosageForm}
                  onChange={(e) => setDosageForm(e.target.value)}
                  placeholder="e.g. Tablet, Syrup"
                  className="w-full rounded-xl border border-slate-200 bg-[#F4F7FC]/70 px-3.5 py-2.5 text-sm text-[#0B224B] outline-none transition focus:border-[#1D6BFF] focus:bg-white focus:ring-2 focus:ring-[#1D6BFF]/15"
                />
                <datalist id="dosage-form-suggestions">
                  {DOSAGE_FORM_SUGGESTIONS.map((item) => (
                    <option key={item} value={item} />
                  ))}
                </datalist>
                {fieldErrors.dosageForm && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {fieldErrors.dosageForm}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#0B224B]">
                  Pack Size <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={packSize}
                  onChange={(e) => setPackSize(e.target.value)}
                  placeholder="e.g. Strip of 15 Tablets"
                  className="w-full rounded-xl border border-slate-200 bg-[#F4F7FC]/70 px-3.5 py-2.5 text-sm text-[#0B224B] outline-none transition focus:border-[#1D6BFF] focus:bg-white focus:ring-2 focus:ring-[#1D6BFF]/15"
                />
                {fieldErrors.packSize && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {fieldErrors.packSize}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#0B224B]">
                  Barcode (Optional)
                </label>
                <input
                  type="text"
                  value={barcode}
                  onChange={(e) => setBarcode(e.target.value)}
                  placeholder="e.g. 8901234567890"
                  className="w-full rounded-xl border border-slate-200 bg-[#F4F7FC]/70 px-3.5 py-2.5 font-mono text-sm text-[#0B224B] outline-none transition focus:border-[#1D6BFF] focus:bg-white focus:ring-2 focus:ring-[#1D6BFF]/15"
                />
                {fieldErrors.barcode && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {fieldErrors.barcode}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#0B224B]">
                  Schedule <span className="text-red-500">*</span>
                </label>
                <select
                  value={schedule}
                  onChange={(e) =>
                    handleScheduleChange(e.target.value as MedicineSchedule)
                  }
                  className="w-full rounded-xl border border-slate-200 bg-[#F4F7FC]/70 px-3.5 py-2.5 text-sm text-[#0B224B] outline-none transition focus:border-[#1D6BFF] focus:bg-white focus:ring-2 focus:ring-[#1D6BFF]/15"
                >
                  {(Object.keys(SCHEDULE_LABELS) as MedicineSchedule[]).map(
                    (key) => (
                      <option key={key} value={key}>
                        {SCHEDULE_LABELS[key]}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div className="flex items-end pb-1">
                <label className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-[#F4F7FC]/70 px-3.5 py-2.5">
                  <div>
                    <span className="block text-xs font-bold text-[#0B224B]">
                      Prescription Required (Rx)
                    </span>
                    <span className="block text-[11px] text-slate-500">
                      Auto-set for Schedule H, H1 &amp; X
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={rxRequired}
                    onChange={(e) => {
                      setRxRequired(e.target.checked);
                      setRxManuallySet(true);
                    }}
                    className="h-4 w-4 accent-[#1D6BFF] cursor-pointer"
                  />
                </label>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#0B224B]">
                  HSN Code <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={hsnCode}
                  onChange={(e) => setHsnCode(e.target.value.toUpperCase())}
                  placeholder="e.g. 3004"
                  className="w-full rounded-xl border border-slate-200 bg-[#F4F7FC]/70 px-3.5 py-2.5 font-mono text-sm uppercase text-[#0B224B] outline-none transition focus:border-[#1D6BFF] focus:bg-white focus:ring-2 focus:ring-[#1D6BFF]/15"
                />
                {fieldErrors.hsnCode && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {fieldErrors.hsnCode}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#0B224B]">
                  MRP (₹, GST inclusive) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={mrp}
                  onChange={(e) => setMrp(e.target.value)}
                  placeholder="e.g. 32.50"
                  className="w-full rounded-xl border border-slate-200 bg-[#F4F7FC]/70 px-3.5 py-2.5 text-sm text-[#0B224B] outline-none transition focus:border-[#1D6BFF] focus:bg-white focus:ring-2 focus:ring-[#1D6BFF]/15"
                />
                {fieldErrors.mrp && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {fieldErrors.mrp}
                  </p>
                )}
              </div>

              <div className={mode === "create" ? "sm:col-span-1" : "sm:col-span-2"}>
                <label className="mb-1.5 block text-xs font-bold text-[#0B224B]">
                  GST (%) <span className="text-red-500">*</span>
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="100"
                    value={gstPercent}
                    onChange={(e) => setGstPercent(e.target.value)}
                    placeholder="12"
                    className="w-24 rounded-xl border border-slate-200 bg-[#F4F7FC]/70 px-3 py-2 text-sm text-[#0B224B] outline-none transition focus:border-[#1D6BFF] focus:bg-white focus:ring-2 focus:ring-[#1D6BFF]/15"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {GST_PRESETS.map((rate) => {
                      const selected = Number(gstPercent) === rate;
                      return (
                        <button
                          key={rate}
                          type="button"
                          onClick={() => setGstPercent(String(rate))}
                          className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                            selected
                              ? "bg-[#1D6BFF] text-white"
                              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                          }`}
                        >
                          {rate}%
                        </button>
                      );
                    })}
                  </div>
                </div>
                {fieldErrors.gstPercent && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {fieldErrors.gstPercent}
                  </p>
                )}
              </div>

              {mode === "create" && (
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-[#0B224B]">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) =>
                      setStatus(e.target.value as MedicineStatus)
                    }
                    className="w-full rounded-xl border border-slate-200 bg-[#F4F7FC]/70 px-3.5 py-2.5 text-sm text-[#0B224B] outline-none transition focus:border-[#1D6BFF] focus:bg-white focus:ring-2 focus:ring-[#1D6BFF]/15"
                  >
                    <option value="ACTIVE">Active</option>
                    <option value="DISCONTINUED">Discontinued</option>
                    <option value="ARCHIVED">Archived</option>
                  </select>
                </div>
              )}
            </div>

            {/* Salt composition */}
            <div className="rounded-2xl border border-slate-200/80 bg-[#F4F7FC]/60 p-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#0B224B]">
                    Salt Composition (Optional)
                  </h3>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    Helps match generic alternatives accurately.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addSaltRow}
                  disabled={salts.length >= 20}
                  className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-white px-2.5 py-1.5 text-xs font-bold text-[#1D6BFF] hover:bg-blue-50 disabled:opacity-50 cursor-pointer"
                >
                  <Plus size={13} />
                  Add Salt
                </button>
              </div>

              {salts.length > 0 && (
                <div className="mt-3 space-y-2">
                  {salts.map((salt, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-12 items-center gap-2"
                    >
                      <input
                        type="text"
                        value={salt.name}
                        onChange={(e) =>
                          updateSaltRow(idx, "name", e.target.value)
                        }
                        placeholder="Salt name (e.g. Paracetamol)"
                        className="col-span-6 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-[#0B224B] outline-none focus:border-[#1D6BFF] focus:ring-2 focus:ring-[#1D6BFF]/15"
                      />
                      <input
                        type="text"
                        value={salt.strength}
                        onChange={(e) =>
                          updateSaltRow(idx, "strength", e.target.value)
                        }
                        placeholder="650"
                        className="col-span-3 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-[#0B224B] outline-none focus:border-[#1D6BFF] focus:ring-2 focus:ring-[#1D6BFF]/15"
                      />
                      <input
                        type="text"
                        value={salt.unit}
                        onChange={(e) =>
                          updateSaltRow(idx, "unit", e.target.value)
                        }
                        placeholder="mg"
                        className="col-span-2 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-[#0B224B] outline-none focus:border-[#1D6BFF] focus:ring-2 focus:ring-[#1D6BFF]/15"
                      />
                      <button
                        type="button"
                        onClick={() => removeSaltRow(idx)}
                        aria-label="Remove salt row"
                        className="col-span-1 flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {fieldErrors.salts && (
                <p className="mt-2 text-xs font-medium text-red-600">
                  {fieldErrors.salts}
                </p>
              )}
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                <AlertCircle size={15} className="mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 bg-slate-50/60 px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-[#1D6BFF] px-5 py-2 text-sm font-bold text-white shadow-sm hover:bg-[#0B52B5] disabled:opacity-60 cursor-pointer"
            >
              {submitting && <Loader2 size={15} className="animate-spin" />}
              {mode === "edit" ? "Save Changes" : "Add Medicine"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
