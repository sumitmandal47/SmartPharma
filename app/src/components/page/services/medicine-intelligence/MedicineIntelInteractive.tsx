"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Beaker,
  Building2,
  CheckCircle2,
  Clock,
  FileText,
  FlaskConical,
  Info,
  MapPin,
  Phone,
  Pill,
  Repeat,
  Search,
  ShieldCheck,
  Sparkles,
  Store,
} from "lucide-react";

interface SaltIngredient {
  name: string;
  strength: string;
  role: string;
  classType: string;
  storage: string;
}

interface AlternativeBrand {
  name: string;
  manufacturer: string;
  pack: string;
  priceTag: string;
  match: string;
}

interface MedicineProfile {
  id: string;
  name: string;
  category: string;
  manufacturer: string;
  formula: string;
  dosageForm: string;
  schedule: string;
  packaging: string;
  storage: string;
  indications: string;
  interactions: string;
  regulatory: string;
  salts: SaltIngredient[];
  alternatives: AlternativeBrand[];
}

const MEDICINE_DB: MedicineProfile[] = [
  {
    id: "augmentin-625",
    name: "Augmentin 625 Duo Tablet",
    category: "Antibiotic (Penicillin Combination)",
    manufacturer: "GlaxoSmithKline Pharma",
    formula: "Amoxycillin 500mg + Clavulanic Acid 125mg",
    dosageForm: "Film-Coated Tablet",
    schedule: "Schedule H · Rx Only",
    packaging: "Strip of 10 Tablets",
    storage: "Store below 25°C in a dry place, away from moisture",
    indications:
      "Bacterial infections of the respiratory tract, sinuses, urinary tract, skin, and dental tissues (clinician-directed use only).",
    interactions:
      "Always advise patients to review concurrent blood thinners, methotrexate, or penicillin allergy history with their physician.",
    regulatory: "Prescription mandatory · Log prescribing doctor in Schedule H register.",
    salts: [
      {
        name: "Amoxycillin Trihydrate",
        strength: "500 mg",
        role: "Broad-spectrum beta-lactam antibiotic",
        classType: "Aminopenicillin",
        storage: "Dry, <25°C",
      },
      {
        name: "Potassium Clavulanate",
        strength: "125 mg",
        role: "Beta-lactamase inhibitor protecting amoxycillin",
        classType: "Enzyme Inhibitor",
        storage: "Moisture sensitive",
      },
    ],
    alternatives: [
      {
        name: "Moxikind-CV 625",
        manufacturer: "Mankind Pharma",
        pack: "10 Tabs / Strip",
        priceTag: "Same Formula",
        match: "100% Salt Match",
      },
      {
        name: "Clavam 625 Tablet",
        manufacturer: "Alkem Laboratories",
        pack: "10 Tabs / Strip",
        priceTag: "Wide Stock",
        match: "100% Salt Match",
      },
      {
        name: "Amoxyclav 625",
        manufacturer: "Cipla Ltd.",
        pack: "10 Tabs / Strip",
        priceTag: "Trusted Brand",
        match: "100% Salt Match",
      },
    ],
  },
  {
    id: "pan-d",
    name: "Pan-D Capsule PR",
    category: "Gastrointestinal (PPI + Prokinetic)",
    manufacturer: "Alkem Laboratories",
    formula: "Pantoprazole 40mg + Domperidone 30mg",
    dosageForm: "Prolonged-Release Capsule",
    schedule: "Schedule H · Rx Only",
    packaging: "Strip of 15 Capsules",
    storage: "Store below 30°C away from direct sunlight",
    indications:
      "Acid reflux, GERD, gastritis, and associated nausea or bloating as prescribed by a healthcare professional.",
    interactions:
      "Review co-administration with antifungals, certain antivirals, or QT-prolonging drugs via pharmacist checklist.",
    regulatory: "Prescription required · Track batch & expiry before dispensing.",
    salts: [
      {
        name: "Pantoprazole Sodium",
        strength: "40 mg",
        role: "Reduces stomach acid secretion",
        classType: "Proton Pump Inhibitor",
        storage: "Protect from light",
      },
      {
        name: "Domperidone",
        strength: "30 mg",
        role: "Improves gastric motility & relieves nausea",
        classType: "Dopamine Antagonist",
        storage: "Cool, dry place",
      },
    ],
    alternatives: [
      {
        name: "Pantocid DSR",
        manufacturer: "Sun Pharma",
        pack: "15 Caps / Strip",
        priceTag: "Same Formula",
        match: "100% Salt Match",
      },
      {
        name: "Pantodac DSR",
        manufacturer: "Zydus Healthcare",
        pack: "15 Caps / Strip",
        priceTag: "High Demand",
        match: "100% Salt Match",
      },
      {
        name: "Pantop-D SR",
        manufacturer: "Aristo Pharma",
        pack: "10 Caps / Strip",
        priceTag: "Value Pack",
        match: "100% Salt Match",
      },
    ],
  },
  {
    id: "dolo-650",
    name: "Dolo 650mg Tablet",
    category: "Analgesic & Antipyretic",
    manufacturer: "Micro Labs Ltd.",
    formula: "Paracetamol IP 650mg",
    dosageForm: "Uncoated Tablet",
    schedule: "OTC / Non-Rx",
    packaging: "Strip of 15 Tablets",
    storage: "Store below 30°C in a cool, dry shelf",
    indications:
      "Temporary relief of fever, headache, body aches, toothache, and mild-to-moderate discomfort.",
    interactions:
      "Remind customers not to combine with other paracetamol-containing cold/flu products to avoid exceeding safe daily limits.",
    regulatory: "Standard GST 12% slab · FIFO batch rotation enabled.",
    salts: [
      {
        name: "Paracetamol (Acetaminophen)",
        strength: "650 mg",
        role: "Fever reduction & pain relief",
        classType: "Analgesic / Antipyretic",
        storage: "Room temp <30°C",
      },
    ],
    alternatives: [
      {
        name: "Calpol 650+",
        manufacturer: "GSK Pharmaceuticals",
        pack: "15 Tabs / Strip",
        priceTag: "Trusted Brand",
        match: "100% Salt Match",
      },
      {
        name: "Crocin 650 Advance",
        manufacturer: "Haleon India",
        pack: "15 Tabs / Strip",
        priceTag: "Optizorb",
        match: "100% Salt Match",
      },
      {
        name: "P-650 Tablet",
        manufacturer: "Apex Laboratories",
        pack: "10 Tabs / Strip",
        priceTag: "Fast Mover",
        match: "100% Salt Match",
      },
    ],
  },
  {
    id: "montair-lc",
    name: "Montair LC Tablet",
    category: "Anti-Allergic & Respiratory",
    manufacturer: "Cipla Ltd.",
    formula: "Montelukast 10mg + Levocetirizine 5mg",
    dosageForm: "Film-Coated Tablet",
    schedule: "Schedule H · Rx Only",
    packaging: "Strip of 15 Tablets",
    storage: "Store below 25°C, protect from light & moisture",
    indications:
      "Allergic rhinitis symptoms, seasonal sneezing, watery eyes, and airway sensitivity as advised by a doctor.",
    interactions:
      "Advise caution regarding mild drowsiness when driving or operating machinery.",
    regulatory: "Rx recommended · Record doctor reference as per store policy.",
    salts: [
      {
        name: "Montelukast Sodium",
        strength: "10 mg",
        role: "Blocks leukotriene-driven airway inflammation",
        classType: "Leukotriene Receptor Antagonist",
        storage: "Light sensitive",
      },
      {
        name: "Levocetirizine Dihydrochloride",
        strength: "5 mg",
        role: "Relieves histamine-driven allergy symptoms",
        classType: "Antihistamine (2nd Gen)",
        storage: "Dry shelf <25°C",
      },
    ],
    alternatives: [
      {
        name: "Montek LC",
        manufacturer: "Sun Pharma",
        pack: "10 Tabs / Strip",
        priceTag: "Same Formula",
        match: "100% Salt Match",
      },
      {
        name: "Monticope Tablet",
        manufacturer: "Mankind Pharma",
        pack: "10 Tabs / Strip",
        priceTag: "High Margin",
        match: "100% Salt Match",
      },
      {
        name: "Levosiz-M",
        manufacturer: "Systopic Labs",
        pack: "10 Tabs / Strip",
        priceTag: "Value Option",
        match: "100% Salt Match",
      },
    ],
  },
];

type DetailTab = "indications" | "packaging" | "interactions" | "regulatory";

const MANUFACTURERS = [
  { name: "Cipla Ltd.", focus: "Respiratory, Anti-Infectives, Cardiac", skus: "1,400+ SKUs" },
  { name: "Sun Pharma", focus: "Neuro, Gastro, Chronic Care", skus: "2,100+ SKUs" },
  { name: "Alkem Laboratories", focus: "Gastro, Antibiotics, Pain Relief", skus: "1,150+ SKUs" },
  { name: "GSK Pharmaceuticals", focus: "Vaccines, Dermatology, Analgesics", skus: "680+ SKUs" },
  { name: "Mankind Pharma", focus: "Acute Care, OTC, Cardiac", skus: "1,320+ SKUs" },
  { name: "Micro Labs Ltd.", focus: "Ophthalmology, Antipyretics, Diabetes", skus: "890+ SKUs" },
];

type StockistType = "All" | "Authorized Stockist" | "Wholesale Dealer" | "Retail & Wholesale";

interface Supplier {
  id: string;
  name: string;
  type: Exclude<StockistType, "All">;
  distance: string;
  status: string;
  address: string;
  phone: string;
  hours: string;
  stockNote: string;
  x: number;
  y: number;
}

const SUPPLIERS: Supplier[] = [
  {
    id: "surya",
    name: "Surya Pharma Agency",
    type: "Authorized Stockist",
    distance: "0.9 km",
    status: "Open Now",
    address: "Lane 3, Old Market Chowk",
    phone: "+91 94120 66218",
    hours: "8:30 AM – 9:30 PM",
    stockNote: "Ready bulk stock · 400+ boxes",
    x: 20,
    y: 26,
  },
  {
    id: "metro",
    name: "Metro Pharma Distributors",
    type: "Authorized Stockist",
    distance: "1.8 km",
    status: "Open Now",
    address: "Plot 28, Commercial Arcade, MG Road",
    phone: "+91 98114 78230",
    hours: "9:00 AM – 9:00 PM",
    stockNote: "Same-day van dispatch",
    x: 42,
    y: 52,
  },
  {
    id: "sharma",
    name: "Sharma Medical Store",
    type: "Retail & Wholesale",
    distance: "2.5 km",
    status: "Open Now",
    address: "Shop 14, Station Road, Civil Lines",
    phone: "+91 98201 44510",
    hours: "8:00 AM – 10:30 PM",
    stockNote: "In stock · 140+ strips",
    x: 72,
    y: 34,
  },
  {
    id: "healthcare",
    name: "HealthCare Plus Depot",
    type: "Wholesale Dealer",
    distance: "3.2 km",
    status: "Open Now",
    address: "Unit 7, Pharma Hub, Ring Road",
    phone: "+91 97650 31902",
    hours: "9:30 AM – 8:30 PM",
    stockNote: "Scheme slabs active",
    x: 30,
    y: 76,
  },
  {
    id: "lifeline",
    name: "Lifeline Medicos Hub",
    type: "Retail & Wholesale",
    distance: "4.1 km",
    status: "24×7 Open",
    address: "Corner Plaza, Hospital Square",
    phone: "+91 98992 10455",
    hours: "Open 24 Hours",
    stockNote: "Emergency supply ready",
    x: 78,
    y: 70,
  },
];

export default function MedicineIntelInteractive() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<MedicineProfile>(MEDICINE_DB[0]);
  const [activeTab, setActiveTab] = useState<DetailTab>("indications");
  const [supplierFilter, setSupplierFilter] = useState<StockistType>("All");
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier>(SUPPLIERS[0]);

  const suggestions = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return [];
    return MEDICINE_DB.filter(
      (m) =>
        m.name.toLowerCase().includes(trimmed) ||
        m.formula.toLowerCase().includes(trimmed) ||
        m.manufacturer.toLowerCase().includes(trimmed)
    );
  }, [query]);

  const filteredSuppliers = useMemo(() => {
    if (supplierFilter === "All") return SUPPLIERS;
    return SUPPLIERS.filter((s) => s.type === supplierFilter);
  }, [supplierFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (suggestions.length > 0) {
      setSelected(suggestions[0]);
      setQuery(suggestions[0].name);
    }
  };

  return (
    <>
      {/* 2. Medicine Search */}
      <section
        id="medicine-search"
        className="border-b border-[#DCE8F8] bg-white py-16 sm:py-20"
      >
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[780px] text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E4F8EE] px-3.5 py-1 text-[12.5px] font-bold text-[#0F5F35]">
              <Search size={14} /> Medicine Search
            </span>
            <h2 className="mt-3 text-[1.9rem] font-extrabold tracking-[-0.025em] text-[#0A2453] sm:text-[2.35rem]">
              Search by Brand, Salt Composition or Company
            </h2>
            <p className="mt-2.5 text-[15px] text-[#455A79]">
              Try selecting or typing a sample medicine below — every section updates live with its formula, salt breakdown, alternatives, and details sheet.
            </p>

            {/* Search Form */}
            <div className="relative mx-auto mt-7 max-w-[640px]">
              <form
                onSubmit={handleSearchSubmit}
                className="flex items-center overflow-hidden rounded-2xl border border-[#BFE0D0] bg-white p-1.5 shadow-[0_14px_34px_-16px_rgba(19,166,94,0.28)] focus-within:border-[#13A65E] focus-within:ring-3 focus-within:ring-[#13A65E]/15"
              >
                <Search size={19} className="ml-3.5 shrink-0 text-[#13A65E]" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Try Augmentin, Pantoprazole, Dolo, or Cipla..."
                  aria-label="Search medicine intelligence database"
                  className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-[15px] font-medium text-[#0A2453] outline-none placeholder:text-[#7A8EA9]"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#13A65E] px-6 py-2.5 text-[14px] font-bold text-white transition hover:bg-[#0E874B] cursor-pointer"
                >
                  Search
                </button>
              </form>

              <AnimatePresence>
                {suggestions.length > 0 &&
                  query.trim().toLowerCase() !== selected.name.toLowerCase() && (
                    <motion.ul
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 4 }}
                      className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-[#DCE8F8] bg-white py-1.5 text-left shadow-xl"
                    >
                      {suggestions.map((med) => (
                        <li key={med.id}>
                          <button
                            type="button"
                            onClick={() => {
                              setSelected(med);
                              setQuery(med.name);
                            }}
                            className="flex w-full items-center justify-between px-4 py-2.5 text-sm transition hover:bg-[#ECFBF3] cursor-pointer"
                          >
                            <span>
                              <span className="font-extrabold text-[#0A2453]">
                                {med.name}
                              </span>
                              <span className="ml-2 text-xs font-medium text-[#526582]">
                                {med.formula}
                              </span>
                            </span>
                            <span className="text-xs font-bold text-[#13A65E]">
                              {med.manufacturer}
                            </span>
                          </button>
                        </li>
                      ))}
                    </motion.ul>
                  )}
              </AnimatePresence>
            </div>

            {/* Quick Select Pills */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              {MEDICINE_DB.map((med) => {
                const isActive = selected.id === med.id;
                return (
                  <button
                    key={med.id}
                    type="button"
                    onClick={() => {
                      setSelected(med);
                      setQuery(med.name);
                    }}
                    className={`rounded-full px-4 py-1.5 text-[12.5px] font-bold transition cursor-pointer ${
                      isActive
                        ? "bg-[#0A2453] text-white"
                        : "border border-[#DCE8F8] bg-[#F8FBFF] text-[#1E3354] hover:border-[#13A65E] hover:text-[#0F5F35]"
                    }`}
                  >
                    {med.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Medicine Composition & Formulas */}
          <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-[1.05fr_0.95fr]">
            <AnimatePresence mode="wait">
              <motion.div
                key={selected.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
                className="rounded-3xl border border-[#CFE7DB] bg-gradient-to-br from-[#F1FCF6] via-white to-[#F2F7FF] p-7 sm:p-8"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#DCE8F8] pb-5">
                  <div className="flex items-center gap-3.5">
                    <span className="flex h-13 w-13 items-center justify-center rounded-2xl bg-[#13A65E] text-white shadow-sm">
                      <Pill size={25} />
                    </span>
                    <div>
                      <p className="text-[11.5px] font-extrabold uppercase tracking-[0.07em] text-[#0F5F35]">
                        Medicine Composition &amp; Formulas
                      </p>
                      <h3 className="text-[1.45rem] font-extrabold text-[#0A2453]">
                        {selected.name}
                      </h3>
                    </div>
                  </div>
                  <span className="rounded-full bg-white px-3 py-1 text-[11.5px] font-bold text-[#1565D8] ring-1 ring-[#CFE2FA]">
                    {selected.schedule}
                  </span>
                </div>

                <dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {[
                    { label: "Active Formula", value: selected.formula },
                    { label: "Therapeutic Category", value: selected.category },
                    { label: "Manufacturer", value: selected.manufacturer },
                    { label: "Dosage Form", value: selected.dosageForm },
                  ].map((spec) => (
                    <div
                      key={spec.label}
                      className="rounded-2xl border border-[#E3EEFB] bg-white p-4"
                    >
                      <dt className="text-[11px] font-extrabold uppercase tracking-[0.06em] text-[#526582]">
                        {spec.label}
                      </dt>
                      <dd className="mt-1 text-[14px] font-extrabold text-[#0A2453]">
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </motion.div>
            </AnimatePresence>

            {/* 4. Salt / Ingredient Information */}
            <div className="flex flex-col rounded-3xl border border-[#DCE8F8] bg-white p-7 sm:p-8">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EEF5FF] text-[#1565D8]">
                  <FlaskConical size={21} />
                </span>
                <div>
                  <p className="text-[11.5px] font-extrabold uppercase tracking-[0.07em] text-[#1565D8]">
                    Salt / Ingredient Information
                  </p>
                  <h3 className="text-[1.3rem] font-extrabold text-[#0A2453]">
                    Molecule Breakdown
                  </h3>
                </div>
              </div>

              <div className="mt-5 space-y-3.5">
                {selected.salts.map((salt) => (
                  <div
                    key={salt.name}
                    className="rounded-2xl border border-[#E3EEFB] bg-[#F8FBFF] p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="flex items-center gap-2 text-[14.5px] font-extrabold text-[#0A2453]">
                        <Beaker size={15} className="text-[#13A65E]" />
                        {salt.name}
                      </p>
                      <span className="rounded-full bg-[#D9F6E6] px-2.5 py-0.5 text-[11.5px] font-extrabold text-[#0F5F35]">
                        {salt.strength}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[13px] font-medium text-[#455A79]">
                      {salt.role}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-3 text-[11.5px] font-semibold text-[#526582]">
                      <span>Class: {salt.classType}</span>
                      <span>• Storage: {salt.storage}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Medicine Alternatives */}
      <section className="bg-[#F4FAF7] py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1 text-[12.5px] font-bold text-[#0F5F35] ring-1 ring-[#C6EED8]">
                <Repeat size={14} /> Medicine Alternatives
              </span>
              <h2 className="mt-3 text-[1.85rem] font-extrabold tracking-[-0.025em] text-[#0A2453] sm:text-[2.3rem]">
                Verified Substitutes for {selected.name}
              </h2>
            </div>
            <p className="max-w-[390px] text-[14px] text-[#455A79]">
              Never lose a walk-in prescription when a brand is out of stock — surface identical salt-strength options instantaneously.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {selected.alternatives.map((alt) => (
              <div
                key={alt.name}
                className="flex flex-col justify-between rounded-3xl border border-[#CBE7DB] bg-white p-6 shadow-[0_14px_34px_-24px_rgba(10,36,83,0.18)]"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-[#D9F6E6] px-3 py-1 text-[11px] font-extrabold text-[#0F5F35]">
                      {alt.match}
                    </span>
                    <span className="text-[11.5px] font-bold text-[#1565D8]">
                      {alt.priceTag}
                    </span>
                  </div>
                  <h3 className="mt-4 text-[1.2rem] font-extrabold text-[#0A2453]">
                    {alt.name}
                  </h3>
                  <p className="mt-1 text-[13.5px] font-semibold text-[#526582]">
                    {alt.manufacturer}
                  </p>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-[#E6EFFA] pt-3.5 text-[12.5px]">
                  <span className="font-semibold text-[#526582]">
                    Pack: {alt.pack}
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold text-[#13A65E]">
                    <CheckCircle2 size={14} /> Verified
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Medicine Information Details (Tabbed Monograph Sheet) */}
      <section className="border-y border-[#E3EEFB] bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-[1160px] px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF5FF] px-3.5 py-1 text-[12.5px] font-bold text-[#1565D8]">
              <FileText size={14} /> Medicine Information Details
            </span>
            <h2 className="mt-3 text-[1.85rem] font-extrabold tracking-[-0.025em] text-[#0A2453] sm:text-[2.3rem]">
              Structured Monograph Sheet for {selected.name}
            </h2>
          </div>

          <div className="mt-8 overflow-hidden rounded-3xl border border-[#DCE8F8] bg-[#F8FBFF]">
            <div className="flex flex-wrap gap-2 border-b border-[#DCE8F8] bg-white p-3">
              {(
                [
                  { id: "indications", label: "Indications & Use", icon: Info },
                  { id: "packaging", label: "Packaging & Storage", icon: Pill },
                  { id: "interactions", label: "Safety & Interactions", icon: Sparkles },
                  { id: "regulatory", label: "Regulatory & Rx Notes", icon: ShieldCheck },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-[13px] font-bold transition cursor-pointer ${
                      isActive
                        ? "bg-[#0A2453] text-white"
                        : "text-[#455A79] hover:bg-[#EEF5FF]"
                    }`}
                  >
                    <Icon size={15} />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="p-7 sm:p-8">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${selected.id}-${activeTab}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16 }}
                  className="max-w-[780px]"
                >
                  {activeTab === "indications" && (
                    <>
                      <h3 className="text-[1.15rem] font-extrabold text-[#0A2453]">
                        Clinical Reference &amp; Indications
                      </h3>
                      <p className="mt-2.5 text-[15px] leading-[1.7] text-[#354B6B]">
                        {selected.indications}
                      </p>
                    </>
                  )}
                  {activeTab === "packaging" && (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="rounded-2xl bg-white p-5 ring-1 ring-[#DCE8F8]">
                        <p className="text-xs font-extrabold uppercase tracking-[0.06em] text-[#526582]">
                          Standard Packaging
                        </p>
                        <p className="mt-1.5 text-[15px] font-extrabold text-[#0A2453]">
                          {selected.packaging}
                        </p>
                      </div>
                      <div className="rounded-2xl bg-white p-5 ring-1 ring-[#DCE8F8]">
                        <p className="text-xs font-extrabold uppercase tracking-[0.06em] text-[#526582]">
                          Storage Guidance
                        </p>
                        <p className="mt-1.5 text-[15px] font-extrabold text-[#0A2453]">
                          {selected.storage}
                        </p>
                      </div>
                    </div>
                  )}
                  {activeTab === "interactions" && (
                    <>
                      <h3 className="text-[1.15rem] font-extrabold text-[#0A2453]">
                        Dispensing Safety Reminders
                      </h3>
                      <p className="mt-2.5 text-[15px] leading-[1.7] text-[#354B6B]">
                        {selected.interactions}
                      </p>
                    </>
                  )}
                  {activeTab === "regulatory" && (
                    <>
                      <h3 className="text-[1.15rem] font-extrabold text-[#0A2453]">
                        Compliance &amp; Schedule Status
                      </h3>
                      <p className="mt-2.5 text-[15px] leading-[1.7] text-[#354B6B]">
                        {selected.regulatory}
                      </p>
                    </>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Manufacturer Information */}
      <section className="bg-[#F8FBFF] py-16 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-[640px]">
            <p className="text-[12.5px] font-extrabold uppercase tracking-[0.08em] text-[#1565D8]">
              Manufacturer Information
            </p>
            <h2 className="mt-2 text-[1.85rem] font-extrabold tracking-[-0.025em] text-[#0A2453] sm:text-[2.3rem]">
              Indexed Pharma Companies &amp; Portfolio Coverage
            </h2>
          </div>

          <div className="mt-9 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {MANUFACTURERS.map((m) => (
              <div
                key={m.name}
                className="flex flex-col justify-between rounded-2xl border border-[#DCE8F8] bg-white p-6 transition hover:border-[#1565D8]/45"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF5FF] text-[#1565D8]">
                    <Building2 size={19} />
                  </span>
                  <span className="rounded-full bg-[#E4F8EE] px-2.5 py-0.5 text-[11px] font-bold text-[#0F5F35]">
                    {m.skus}
                  </span>
                </div>
                <h3 className="mt-4 text-[16.5px] font-extrabold text-[#0A2453]">
                  {m.name}
                </h3>
                <p className="mt-1.5 text-[13.5px] text-[#455A79]">{m.focus}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Stockist & Dealer Discovery + 9. Nearby Supplier Search (Interactive Map) */}
      <section
        id="nearby-suppliers"
        className="border-t border-[#DCE8F8] bg-white py-16 sm:py-22"
      >
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div className="max-w-[620px]">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E4F8EE] px-3.5 py-1 text-[12.5px] font-bold text-[#0F5F35]">
                <MapPin size={14} /> Stockist &amp; Dealer Discovery
              </span>
              <h2 className="mt-3 text-[1.85rem] font-extrabold tracking-[-0.025em] text-[#0A2453] sm:text-[2.3rem]">
                Find Nearby Authorized Stockists &amp; Suppliers
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {(["All", "Authorized Stockist", "Wholesale Dealer", "Retail & Wholesale"] as StockistType[]).map(
                (type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setSupplierFilter(type)}
                    className={`rounded-full px-3.5 py-1.5 text-[12px] font-bold transition cursor-pointer ${
                      supplierFilter === type
                        ? "bg-[#1565D8] text-white"
                        : "border border-[#DCE8F8] bg-[#F8FBFF] text-[#455A79] hover:border-[#1565D8]"
                    }`}
                  >
                    {type}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="mt-9 grid grid-cols-1 gap-6 lg:grid-cols-[0.88fr_1.12fr]">
            {/* Supplier Directory List */}
            <div className="space-y-3">
              {filteredSuppliers.map((sup) => {
                const isSelected = sup.id === selectedSupplier.id;
                return (
                  <button
                    key={sup.id}
                    type="button"
                    onClick={() => setSelectedSupplier(sup)}
                    className={`w-full rounded-2xl border p-4 text-left transition cursor-pointer ${
                      isSelected
                        ? "border-[#1565D8] bg-[#EEF5FF] shadow-sm"
                        : "border-[#DCE8F8] bg-[#F9FCFF] hover:border-[#93C5FD] hover:bg-white"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                            isSelected
                              ? "bg-[#1565D8] text-white"
                              : "bg-white text-[#1565D8] ring-1 ring-[#DCE8F8]"
                          }`}
                        >
                          <Store size={17} />
                        </span>
                        <div>
                          <p className="text-[14.5px] font-extrabold text-[#0A2453]">
                            {sup.name}
                          </p>
                          <p className="text-[12px] font-semibold text-[#526582]">
                            {sup.type} • {sup.distance}
                          </p>
                        </div>
                      </div>
                      <span className="rounded-full bg-[#D1FAE5] px-2.5 py-0.5 text-[10.5px] font-bold text-[#0E5B33]">
                        {sup.status}
                      </span>
                    </div>
                    <p className="mt-2.5 text-[12px] font-semibold text-[#1565D8]">
                      {sup.stockNote}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Interactive Nearby Supplier Map */}
            <div className="relative min-h-[380px] overflow-hidden rounded-3xl border border-[#CFE2FA] bg-[#E6EFE7]">
              <svg
                viewBox="0 0 600 400"
                className="absolute inset-0 h-full w-full object-cover"
                preserveAspectRatio="xMidYMid slice"
                aria-hidden="true"
              >
                <rect width="600" height="400" fill="#E6EFE7" />
                <path d="M0 0H210L170 135L40 150L0 115Z" fill="#D2EAD8" />
                <path d="M380 0H600V165L460 120L405 55Z" fill="#D8EEE0" />
                <path d="M210 260L380 245L420 400H185Z" fill="#D4ECDB" />
                <path
                  d="M-10 270C120 240 200 325 320 295C440 265 510 190 610 215"
                  stroke="#BFE0F5"
                  strokeWidth="22"
                  fill="none"
                  strokeLinecap="round"
                />
                <g stroke="#F7FBF8" strokeWidth="6" strokeLinecap="round">
                  <line x1="0" y1="85" x2="600" y2="120" />
                  <line x1="0" y1="195" x2="600" y2="150" />
                  <line x1="100" y1="0" x2="155" y2="400" />
                  <line x1="255" y1="0" x2="315" y2="400" />
                  <line x1="435" y1="0" x2="375" y2="400" />
                  <line x1="0" y1="330" x2="600" y2="355" />
                </g>
                <g stroke="#FFFFFF" strokeWidth="12" strokeLinecap="round">
                  <path d="M-10 145L610 45" />
                  <path d="M165 -10L410 410" />
                </g>
              </svg>

              {/* Map Badge */}
              <div className="absolute left-4 top-4 z-20 inline-flex items-center gap-2 rounded-full border border-[#DCE8F8] bg-white/95 px-3.5 py-1.5 text-[12px] font-extrabold text-[#0A2453] shadow-sm">
                <Search size={13} className="text-[#13A65E]" />
                Nearby Supplier Search · 5 km Radius
              </div>

              {/* Pins */}
              {filteredSuppliers.map((sup) => {
                const isSelected = sup.id === selectedSupplier.id;
                return (
                  <button
                    key={sup.id}
                    type="button"
                    onClick={() => setSelectedSupplier(sup)}
                    aria-label={`Select ${sup.name}`}
                    style={{ left: `${sup.x}%`, top: `${sup.y}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-full transition-transform cursor-pointer ${
                      isSelected ? "z-20 scale-115" : "z-10 hover:scale-110"
                    }`}
                  >
                    <span
                      className={`relative flex h-9 w-9 items-center justify-center rounded-full shadow-lg ${
                        isSelected
                          ? "bg-[#13A65E] ring-4 ring-white"
                          : "bg-[#1565D8] ring-2 ring-white"
                      }`}
                    >
                      <span className="h-2.5 w-2.5 rounded-full bg-white" />
                      {isSelected && (
                        <span className="absolute inset-0 animate-ping rounded-full bg-[#13A65E]/40" />
                      )}
                    </span>
                  </button>
                );
              })}

              {/* Selected Supplier Overlay Card */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedSupplier.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.18 }}
                  className="absolute inset-x-4 bottom-4 z-30 rounded-2xl border border-[#DCE8F8] bg-white/95 p-4 shadow-xl backdrop-blur-sm sm:left-auto sm:right-5 sm:w-[310px]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[14.5px] font-extrabold text-[#0A2453]">
                        {selectedSupplier.name}
                      </p>
                      <p className="text-[11.5px] font-bold text-[#13A65E]">
                        {selectedSupplier.type} · {selectedSupplier.distance}
                      </p>
                    </div>
                    <span className="rounded-full bg-[#D1FAE5] px-2 py-0.5 text-[10px] font-bold text-[#0E5B33]">
                      {selectedSupplier.status}
                    </span>
                  </div>
                  <div className="mt-3 space-y-1.5 text-[12px] font-medium text-[#455A79]">
                    <p className="flex items-center gap-2">
                      <MapPin size={13.5} className="shrink-0 text-[#1565D8]" />
                      {selectedSupplier.address}
                    </p>
                    <p className="flex items-center gap-2">
                      <Clock size={13.5} className="shrink-0 text-[#1565D8]" />
                      {selectedSupplier.hours}
                    </p>
                    <p className="flex items-center gap-2">
                      <Phone size={13.5} className="shrink-0 text-[#1565D8]" />
                      {selectedSupplier.phone}
                    </p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
