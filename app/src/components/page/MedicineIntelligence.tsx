"use client";

import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  Phone,
  Search,
  X,
} from "lucide-react";

interface ApiMedicineSalt {
  name: string;
  strength: string;
  unit: string;
}

interface ApiMedicine {
  id: string;
  brandName: string;
  genericName: string;
  manufacturer: string;
  dosageForm: string;
  packSize: string;
  salts: ApiMedicineSalt[];
  schedule: "OTC" | "H" | "H1" | "X";
  rxRequired: boolean;
  hsnCode: string;
  gstPercent: number;
  mrp: number;
  barcode?: string | null;
  status: string;
}

interface ApiMedicineSearchResponse {
  medicines: ApiMedicine[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

interface ApiAlternativesResponse {
  medicine: ApiMedicine;
  saltSignature: string;
  alternatives: ApiMedicine[];
}

interface AlternativeChip {
  id?: string;
  name: string;
}

interface MedicineItem {
  id: string;
  name: string;
  composition: string;
  manufacturer: string;
  category: string;
  alternatives: AlternativeChip[];
  source: "api" | "preview";
}

interface StockistPin {
  id: string;
  name: string;
  distance: string;
  status: string;
  open: boolean;
  type: "Retail & Wholesale" | "Authorized Stockist" | "Wholesale Dealer";
  phone: string;
  hours: string;
  address: string;
  stockLevel: string;
  x: number; // percentage on map
  y: number; // percentage on map
}

const PREVIEW_MEDICINES: MedicineItem[] = [
  {
    id: "paracetamol-500",
    name: "Paracetamol 500mg",
    composition: "Paracetamol 500mg",
    manufacturer: "Cipla Ltd.",
    category: "Analgesic & Antipyretic",
    alternatives: [{ name: "Crocin" }, { name: "Calpol" }, { name: "Dolo 650" }],
    source: "preview",
  },
  {
    id: "crocin",
    name: "Crocin Advance 500mg",
    composition: "Paracetamol 500mg (Optizorb)",
    manufacturer: "Haleon India",
    category: "Analgesic & Antipyretic",
    alternatives: [
      { name: "Paracetamol 500mg" },
      { name: "Calpol" },
      { name: "Dolo 650" },
    ],
    source: "preview",
  },
  {
    id: "calpol",
    name: "Calpol 500mg Tablet",
    composition: "Paracetamol 500mg IP",
    manufacturer: "GSK Pharmaceuticals",
    category: "Analgesic & Antipyretic",
    alternatives: [
      { name: "Paracetamol 500mg" },
      { name: "Crocin" },
      { name: "Dolo 650" },
    ],
    source: "preview",
  },
  {
    id: "dolo-650",
    name: "Dolo 650mg Tablet",
    composition: "Paracetamol 650mg IP",
    manufacturer: "Micro Labs Ltd.",
    category: "Analgesic & Antipyretic",
    alternatives: [
      { name: "Paracetamol 500mg" },
      { name: "Crocin" },
      { name: "Calpol" },
    ],
    source: "preview",
  },
  {
    id: "azithromycin-500",
    name: "Azithromycin 500mg",
    composition: "Azithromycin Dihydrate 500mg",
    manufacturer: "Sun Pharma",
    category: "Macrolide Antibiotic",
    alternatives: [
      { name: "Azee 500" },
      { name: "Zithromax" },
      { name: "Azithral 500" },
    ],
    source: "preview",
  },
  {
    id: "pantoprazole-40",
    name: "Pantoprazole 40mg",
    composition: "Pantoprazole Sodium 40mg",
    manufacturer: "Alkem Laboratories",
    category: "Proton Pump Inhibitor",
    alternatives: [
      { name: "Pan 40" },
      { name: "Pantocid 40" },
      { name: "Pantodac 40" },
    ],
    source: "preview",
  },
];

function formatSaltsComposition(med: ApiMedicine): string {
  if (med.salts && med.salts.length > 0) {
    return med.salts
      .map((s) => `${s.name} ${s.strength}${s.unit}`.trim())
      .join(" + ");
  }
  return med.genericName;
}

function mapApiMedicine(
  med: ApiMedicine,
  alternatives: AlternativeChip[] = []
): MedicineItem {
  return {
    id: med.id,
    name: med.brandName,
    composition: formatSaltsComposition(med),
    manufacturer: med.manufacturer,
    category: `${med.dosageForm} · Schedule ${med.schedule}`,
    alternatives,
    source: "api",
  };
}

function findPreviewMatches(term: string): MedicineItem[] {
  const trimmed = term.trim().toLowerCase();
  if (!trimmed) return [];
  return PREVIEW_MEDICINES.filter(
    (m) =>
      m.name.toLowerCase().includes(trimmed) ||
      m.composition.toLowerCase().includes(trimmed) ||
      m.manufacturer.toLowerCase().includes(trimmed)
  ).slice(0, 5);
}

const apiClient = axios.create({
  baseURL: "/api",
  withCredentials: true,
});

const STOCKISTS: StockistPin[] = [
  {
    id: "sharma",
    name: "Sharma Medical Store",
    distance: "2.5 km",
    status: "Open Now",
    open: true,
    type: "Retail & Wholesale",
    phone: "+91 98*** ***10",
    hours: "8:00 AM – 10:30 PM",
    address: "Shop 14, Station Road, Civil Lines",
    stockLevel: "In Stock · 140+ strips",
    x: 69,
    y: 44,
  },
  {
    id: "metro",
    name: "Metro Pharma Distributors",
    distance: "1.8 km",
    status: "Open Now",
    open: true,
    type: "Authorized Stockist",
    phone: "+91 98*** ***30",
    hours: "9:00 AM – 9:00 PM",
    address: "Plot 28, Commercial Arcade, MG Road",
    stockLevel: "Bulk Available · 600+ boxes",
    x: 24,
    y: 36,
  },
  {
    id: "apollo",
    name: "HealthCare Plus Depot",
    distance: "3.2 km",
    status: "Open Now",
    open: true,
    type: "Wholesale Dealer",
    phone: "+91 97*** ***02",
    hours: "9:30 AM – 8:30 PM",
    address: "Unit 7, Pharma Hub, Ring Road",
    stockLevel: "In Stock · 320+ strips",
    x: 34,
    y: 78,
  },
  {
    id: "lifeline",
    name: "Lifeline Medicos",
    distance: "4.1 km",
    status: "Open Now",
    open: true,
    type: "Retail & Wholesale",
    phone: "+91 98*** ***55",
    hours: "24 Hours Open",
    address: "Corner Plaza, Hospital Square",
    stockLevel: "In Stock · 95+ strips",
    x: 82,
    y: 74,
  },
  {
    id: "surya",
    name: "Surya Pharma Agency",
    distance: "0.9 km",
    status: "Open Now",
    open: true,
    type: "Authorized Stockist",
    phone: "+91 94*** ***18",
    hours: "8:30 AM – 9:30 PM",
    address: "Lane 3, Old Market Chowk",
    stockLevel: "In Stock · 210+ strips",
    x: 15,
    y: 16,
  },
];

export default function MedicineIntelligence() {
  const [query, setQuery] = useState("");
  const [selectedMedicine, setSelectedMedicine] = useState<MedicineItem>(
    PREVIEW_MEDICINES[0]
  );
  const [suggestions, setSuggestions] = useState<MedicineItem[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isLoadingAlternatives, setIsLoadingAlternatives] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [searchMessage, setSearchMessage] = useState<string | null>(null);
  const [hasSearchedApi, setHasSearchedApi] = useState(false);
  const [selectedStockist, setSelectedStockist] = useState<StockistPin>(
    STOCKISTS[0]
  );
  const [detailsOpen, setDetailsOpen] = useState(false);

  const searchAbortRef = useRef<AbortController | null>(null);
  const alternativesAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      searchAbortRef.current?.abort();
      alternativesAbortRef.current?.abort();
    };
  }, []);

  const loadAlternativesForMedicine = async (med: MedicineItem) => {
    if (med.source !== "api") return;

    alternativesAbortRef.current?.abort();
    const controller = new AbortController();
    alternativesAbortRef.current = controller;
    setIsLoadingAlternatives(true);

    try {
      const { data } = await apiClient.get<ApiAlternativesResponse>(
        `/medicines/${encodeURIComponent(med.id)}/alternatives`,
        { signal: controller.signal }
      );

      const chips: AlternativeChip[] = data.alternatives.slice(0, 6).map((alt) => ({
        id: alt.id,
        name: alt.brandName,
      }));

      setSelectedMedicine((prev) =>
        prev.id === med.id ? { ...prev, alternatives: chips } : prev
      );
    } catch (error) {
      if (axios.isCancel(error)) return;
      // Keep the selected medicine visible even if alternatives fail to load
    } finally {
      if (alternativesAbortRef.current === controller) {
        setIsLoadingAlternatives(false);
      }
    }
  };

  const selectMedicine = (med: MedicineItem) => {
    setSelectedMedicine(med);
    setQuery(med.name);
    setShowDropdown(false);
    setSearchMessage(null);
    if (med.source === "api") {
      void loadAlternativesForMedicine(med);
    }
  };

  const runMedicineSearch = async (
    term: string,
    options: { selectFirst: boolean }
  ) => {
    const trimmed = term.trim();
    if (!trimmed) {
      setSuggestions([]);
      setShowDropdown(false);
      setHasSearchedApi(false);
      setSearchMessage(null);
      if (options.selectFirst) {
        setSelectedMedicine(PREVIEW_MEDICINES[0]);
      }
      return;
    }

    searchAbortRef.current?.abort();
    const controller = new AbortController();
    searchAbortRef.current = controller;
    setIsSearching(true);
    setSearchMessage(null);

    try {
      const { data } = await apiClient.get<ApiMedicineSearchResponse>(
        "/medicines/search",
        {
          params: { q: trimmed, limit: 6 },
          signal: controller.signal,
        }
      );

      const mapped = data.medicines.map((m) => mapApiMedicine(m));
      setSuggestions(mapped);
      setHasSearchedApi(true);

      if (options.selectFirst) {
        if (mapped.length > 0) {
          selectMedicine(mapped[0]);
        } else {
          setShowDropdown(true);
          setSearchMessage("No active medicines found matching your search.");
        }
      } else {
        setShowDropdown(true);
      }
    } catch (error) {
      if (axios.isCancel(error)) return;

      const status = axios.isAxiosError(error)
        ? error.response?.status
        : undefined;

      if (status === 401 || status === 403) {
        const previewMatches = findPreviewMatches(trimmed);
        setSuggestions(previewMatches);
        setHasSearchedApi(false);
        setSearchMessage(
          "Sign in with a pharmacy account to search the live catalog. Showing preview data."
        );
        if (options.selectFirst && previewMatches.length > 0) {
          selectMedicine(previewMatches[0]);
        } else {
          setShowDropdown(previewMatches.length > 0);
        }
        return;
      }

      const apiError =
        axios.isAxiosError<{ error?: string }>(error) &&
        error.response?.data?.error
          ? error.response.data.error
          : "Unable to reach medicine catalog right now.";
      setSuggestions([]);
      setHasSearchedApi(false);
      setShowDropdown(false);
      setSearchMessage(apiError);
    } finally {
      if (searchAbortRef.current === controller) {
        setIsSearching(false);
      }
    }
  };

  // Debounced live search as the user types
  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      searchAbortRef.current?.abort();
      return;
    }

    if (trimmed.toLowerCase() === selectedMedicine.name.toLowerCase()) {
      return;
    }

    const timer = window.setTimeout(() => {
      void runMedicineSearch(trimmed, { selectFirst: false });
    }, 300);

    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const handleQueryChange = (value: string) => {
    setQuery(value);
    if (!value.trim()) {
      searchAbortRef.current?.abort();
      setSuggestions([]);
      setShowDropdown(false);
      setHasSearchedApi(false);
      setSearchMessage(null);
      setIsSearching(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    void runMedicineSearch(query, { selectFirst: true });
  };

  const handleSelectAlternative = async (alt: AlternativeChip) => {
    if (alt.id) {
      setIsLoadingAlternatives(true);
      try {
        const { data } = await apiClient.get<{ medicine: ApiMedicine }>(
          `/medicines/${encodeURIComponent(alt.id)}`
        );
        const mapped = mapApiMedicine(data.medicine);
        selectMedicine(mapped);
        return;
      } catch (error) {
        if (axios.isCancel(error)) return;
        setSearchMessage("Could not load details for selected alternative.");
      } finally {
        setIsLoadingAlternatives(false);
      }
      return;
    }

    const found = PREVIEW_MEDICINES.find((m) =>
      m.name.toLowerCase().includes(alt.name.toLowerCase().split(" ")[0])
    );
    if (found) {
      selectMedicine(found);
    } else {
      setSelectedMedicine({
        id: alt.name.toLowerCase().replace(/\s+/g, "-"),
        name: alt.name,
        composition: selectedMedicine.composition,
        manufacturer: "Verified Partner Lab",
        category: selectedMedicine.category,
        alternatives: PREVIEW_MEDICINES[0].alternatives.filter(
          (a) => a.name !== alt.name
        ),
        source: "preview",
      });
    }
  };

  return (
    <section id="solutions" className="bg-white py-6 sm:py-10">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="relative overflow-hidden rounded-[26px] border border-[#DCE8F8] bg-gradient-to-r from-[#ECF4FF] via-[#F0F7FF] to-[#E5F2FF] shadow-[0_20px_50px_-28px_rgba(10,36,83,0.22)]"
        >
          <div className="grid items-stretch lg:grid-cols-[1.08fr_0.96fr_1.04fr]">
            {/* Left Copy + Search */}
            <div className="flex flex-col justify-center px-6 py-9 sm:px-9 lg:py-10">
              <div>
                <span className="inline-flex items-center rounded-full bg-[#C7E0FF] px-3.5 py-1 text-[12.5px] font-bold text-[#0F49A3]">
                  Medicine Intelligence
                </span>
              </div>

              <h2 className="mt-4 text-[1.9rem] font-extrabold leading-[1.12] tracking-[-0.03em] text-[#0A2453] sm:text-[2.25rem]">
                Find Any Medicine.
                <span className="block">Discover Its Network.</span>
              </h2>

              <p className="mt-3.5 max-w-[380px] text-[14.5px] leading-[1.55] text-[#354B6B]">
                Search medicine by name and get complete formula, alternatives
                and nearby stockists in seconds.
              </p>

              {/* Search Bar */}
              <div className="relative mt-6 max-w-[400px]">
                <form
                  onSubmit={handleSearch}
                  className="flex items-center overflow-hidden rounded-xl border border-[#D4E3F6] bg-white p-1 shadow-[0_10px_24px_-12px_rgba(10,36,83,0.18)] focus-within:border-[#1565D8] focus-within:ring-2 focus-within:ring-[#1565D8]/20"
                >
                  <Search
                    size={18}
                    className="ml-3 shrink-0 text-[#6B82A3]"
                  />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => handleQueryChange(e.target.value)}
                    placeholder="Search medicine name..."
                    aria-label="Search medicine name"
                    className="min-w-0 flex-1 bg-transparent px-3 py-2 text-[14px] font-medium text-[#0A2453] outline-none placeholder:text-[#7A8EA9]"
                  />
                  <button
                    type="submit"
                    disabled={isSearching}
                    className="inline-flex min-w-[84px] items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-[#1565D8] to-[#1D74ED] px-5 py-2.5 text-[13.5px] font-bold text-white shadow-sm transition hover:brightness-105 disabled:opacity-75 cursor-pointer"
                  >
                    {isSearching ? (
                      <>
                        <Loader2 size={14} className="animate-spin" />
                        <span>Search</span>
                      </>
                    ) : (
                      "Search"
                    )}
                  </button>
                </form>

                {searchMessage && (
                  <p className="mt-2 text-[12px] font-medium text-[#526582]">
                    {searchMessage}
                  </p>
                )}

                {/* Live Autocomplete Dropdown */}
                <AnimatePresence>
                  {showDropdown &&
                    query.trim().toLowerCase() !==
                      selectedMedicine.name.toLowerCase() &&
                    (suggestions.length > 0 || (hasSearchedApi && !isSearching)) && (
                      <motion.ul
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 4 }}
                        transition={{ duration: 0.14 }}
                        className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-xl border border-[#DCE8F8] bg-white py-1.5 shadow-xl"
                      >
                        {suggestions.length > 0 ? (
                          suggestions.map((med) => (
                            <li key={med.id}>
                              <button
                                type="button"
                                onClick={() => selectMedicine(med)}
                                className="flex w-full items-center justify-between gap-3 px-4 py-2 text-left text-sm transition hover:bg-[#EEF5FF] cursor-pointer"
                              >
                                <span className="truncate font-bold text-[#0A2453]">
                                  {med.name}
                                </span>
                                <span className="shrink-0 text-xs font-medium text-[#526582]">
                                  {med.manufacturer}
                                </span>
                              </button>
                            </li>
                          ))
                        ) : (
                          <li className="px-4 py-2.5 text-center text-xs font-medium text-[#526582]">
                            No active medicines found for &ldquo;{query.trim()}&rdquo;
                          </li>
                        )}
                      </motion.ul>
                    )}
                </AnimatePresence>
              </div>
            </div>

            {/* Center Medicine Detail Card */}
            <div className="flex items-center justify-center px-6 py-4 lg:px-3 lg:py-8">
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedMedicine.id}
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.98 }}
                  transition={{ duration: 0.22, ease: "easeOut" }}
                  className="relative z-10 w-full max-w-[350px] rounded-2xl border border-[#E2ECFA] bg-white p-5 shadow-[0_22px_45px_-18px_rgba(10,36,83,0.22)]"
                >
                  {/* Capsule Visual + Name */}
                  <div className="flex items-center gap-3.5 border-b border-[#EEF3FA] pb-4">
                    <div className="flex h-12 w-20 shrink-0 items-center justify-center">
                      <svg
                        viewBox="0 0 92 48"
                        className="h-12 w-20 drop-shadow-[0_8px_10px_rgba(21,101,216,0.16)]"
                        aria-hidden="true"
                      >
                        <defs>
                          <linearGradient
                            id="cap-left"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop offset="0%" stopColor="#FFFFFF" />
                            <stop offset="55%" stopColor="#EAF2FE" />
                            <stop offset="100%" stopColor="#C9DDF8" />
                          </linearGradient>
                          <linearGradient
                            id="cap-right"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop offset="0%" stopColor="#F5F9FF" />
                            <stop offset="55%" stopColor="#DCEBFF" />
                            <stop offset="100%" stopColor="#B8D4FA" />
                          </linearGradient>
                        </defs>
                        <g transform="rotate(-14 46 24)">
                          <rect
                            x="10"
                            y="9"
                            width="72"
                            height="30"
                            rx="15"
                            fill="url(#cap-right)"
                            stroke="#C2D8F6"
                            strokeWidth="1"
                          />
                          <path
                            d="M25 9H46V39H25C16.7157 39 10 32.2843 10 24C10 15.7157 16.7157 9 25 9Z"
                            fill="url(#cap-left)"
                          />
                          <line
                            x1="46"
                            y1="9"
                            x2="46"
                            y2="39"
                            stroke="#9DBEEB"
                            strokeWidth="1.2"
                          />
                          <path
                            d="M20 15.5C24 13.5 34 13 42 13.5"
                            stroke="#FFFFFF"
                            strokeWidth="3.2"
                            strokeLinecap="round"
                            strokeOpacity="0.92"
                          />
                          <path
                            d="M52 14C59 13.8 66 14 71 16"
                            stroke="#FFFFFF"
                            strokeWidth="2.4"
                            strokeLinecap="round"
                            strokeOpacity="0.7"
                          />
                        </g>
                      </svg>
                    </div>
                    <h3 className="text-[16.5px] font-extrabold leading-snug text-[#0A2453]">
                      {selectedMedicine.name}
                    </h3>
                  </div>

                  {/* Specs */}
                  <dl className="mt-4 space-y-2 text-[13px]">
                    <div className="grid grid-cols-[96px_1fr] items-start gap-2">
                      <dt className="font-semibold text-[#526582]">
                        Composition
                      </dt>
                      <dd className="font-semibold text-[#0A2453]">
                        : {selectedMedicine.composition}
                      </dd>
                    </div>
                    <div className="grid grid-cols-[96px_1fr] items-start gap-2">
                      <dt className="font-semibold text-[#526582]">
                        Manufacturer
                      </dt>
                      <dd className="font-semibold text-[#0A2453]">
                        : {selectedMedicine.manufacturer}
                      </dd>
                    </div>
                    <div className="grid grid-cols-[96px_1fr] items-start gap-2">
                      <dt className="font-semibold text-[#526582]">Category</dt>
                      <dd className="font-semibold text-[#0A2453]">
                        : {selectedMedicine.category}
                      </dd>
                    </div>
                  </dl>

                  {/* Alternatives */}
                  <div className="mt-4">
                    <p className="flex items-center gap-2 text-[12.5px] font-extrabold text-[#0A2453]">
                      Alternatives
                      {isLoadingAlternatives && (
                        <Loader2
                          size={12}
                          className="animate-spin text-[#1565D8]"
                        />
                      )}
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {selectedMedicine.alternatives.length > 0 ? (
                        selectedMedicine.alternatives.map((alt) => (
                          <button
                            key={alt.id ?? alt.name}
                            type="button"
                            onClick={() => void handleSelectAlternative(alt)}
                            className="rounded-full bg-[#EBF3FF] px-3.5 py-1.5 text-[12px] font-bold text-[#1455B8] ring-1 ring-[#D4E5FC] transition hover:bg-[#1565D8] hover:text-white hover:ring-[#1565D8] cursor-pointer"
                          >
                            {alt.name}
                          </button>
                        ))
                      ) : (
                        <span className="text-[12px] font-medium text-[#526582]">
                          {isLoadingAlternatives
                            ? "Finding matching salts..."
                            : "No matching alternatives found"}
                        </span>
                      )}
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Right Interactive Map Panel */}
            <div className="relative min-h-[270px] overflow-hidden bg-[#DCEFE3] lg:-ml-4 lg:min-h-[300px]">
              {/* Stylized Vector City Map matching reference green/white/gray palette */}
              <svg
                viewBox="0 0 500 320"
                className="absolute inset-0 h-full w-full object-cover"
                preserveAspectRatio="xMidYMid slice"
                aria-hidden="true"
              >
                <rect width="500" height="320" fill="#E6EFE7" />
                {/* Soft Park Polygons */}
                <path
                  d="M0 0H185L160 110L40 130L0 95Z"
                  fill="#D2EAD8"
                />
                <path
                  d="M320 0H500V125L390 105L335 45Z"
                  fill="#D8EEE0"
                />
                <path
                  d="M170 205L310 195L350 320H150Z"
                  fill="#D4ECDB"
                />
                <path
                  d="M395 215L500 200V320H415Z"
                  fill="#CBE5D4"
                />
                {/* Water Canal */}
                <path
                  d="M-10 215C90 195 140 265 245 245C350 225 415 160 510 175"
                  stroke="#BFE0F5"
                  strokeWidth="18"
                  fill="none"
                  strokeLinecap="round"
                />
                {/* Minor Grid Streets */}
                <g stroke="#F7FBF8" strokeWidth="5" strokeLinecap="round">
                  <line x1="0" y1="70" x2="500" y2="95" />
                  <line x1="0" y1="160" x2="500" y2="120" />
                  <line x1="85" y1="0" x2="125" y2="320" />
                  <line x1="210" y1="0" x2="265" y2="320" />
                  <line x1="365" y1="0" x2="310" y2="320" />
                  <line x1="440" y1="0" x2="465" y2="320" />
                  <line x1="0" y1="265" x2="500" y2="290" />
                </g>
                {/* Major Arterial Highways */}
                <g stroke="#FFFFFF" strokeWidth="10" strokeLinecap="round">
                  <path d="M-10 120L510 38" />
                  <path d="M135 -10L340 330" />
                  <path d="M40 330L425 -10" />
                </g>
                <g
                  stroke="#D9E2EA"
                  strokeWidth="1.5"
                  strokeDasharray="6 6"
                  fill="none"
                >
                  <path d="M-10 120L510 38" />
                  <path d="M135 -10L340 330" />
                </g>
              </svg>

              {/* Soft left fade seamlessly merging into soft blue panel */}
              <div className="pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-[#E6F2FF] to-transparent hidden lg:block" />

              {/* Map Markers */}
              {STOCKISTS.map((pin) => {
                const isSelected = pin.id === selectedStockist.id;
                return (
                  <button
                    key={pin.id}
                    type="button"
                    onClick={() => setSelectedStockist(pin)}
                    aria-label={`View ${pin.name}`}
                    style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-full transition-transform duration-200 cursor-pointer ${
                      isSelected ? "z-20 scale-110" : "z-10 hover:scale-110"
                    }`}
                  >
                    <span
                      className={`relative flex h-9 w-9 items-center justify-center rounded-full shadow-[0_6px_14px_rgba(21,101,216,0.45)] transition-colors ${
                        isSelected
                          ? "bg-[#0D4DB8] ring-4 ring-white/80"
                          : "bg-[#1565D8] ring-2 ring-white"
                      }`}
                    >
                      <span className="h-3 w-3 rounded-full bg-white" />
                      {isSelected && (
                        <span className="absolute inset-0 animate-ping rounded-full bg-[#1565D8]/45" />
                      )}
                    </span>
                    <span
                      className={`mx-auto -mt-1 block h-2.5 w-2.5 rotate-45 ${
                        isSelected ? "bg-[#0D4DB8]" : "bg-[#1565D8]"
                      }`}
                    />
                  </button>
                );
              })}

              {/* Floating Storefront Popup Card */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedStockist.id}
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.96 }}
                  transition={{ duration: 0.18 }}
                  className="absolute right-4 bottom-4 z-30 flex w-[238px] items-center gap-2.5 rounded-2xl border border-[#DCE8F8] bg-white/95 p-2.5 shadow-[0_18px_36px_-12px_rgba(10,36,83,0.3)] backdrop-blur-sm sm:right-5 sm:top-1/2 sm:bottom-auto sm:w-[254px] sm:-translate-y-1/2"
                >
                  {/* Mini Pharmacy Storefront Thumbnail */}
                  <div className="relative h-[68px] w-[58px] shrink-0 overflow-hidden rounded-xl border border-[#D4E3F6] bg-[#EAF3FF] shadow-inner">
                    <svg
                      viewBox="0 0 60 70"
                      className="h-full w-full"
                      aria-hidden="true"
                    >
                      <rect width="60" height="70" fill="#DDEAFB" />
                      {/* Store fascia */}
                      <rect x="0" y="0" width="60" height="19" fill="#0E3B82" />
                      <rect x="10" y="6" width="40" height="6" rx="2" fill="#93C5FD" fillOpacity="0.85" />
                      {/* Awning stripe */}
                      <path d="M0 19H60L57 26H3L0 19Z" fill="#1D74ED" />
                      {/* Warm lit interior glass */}
                      <rect x="5" y="26" width="50" height="44" fill="#F8FAFC" />
                      <rect x="8" y="30" width="18" height="26" rx="1.5" fill="#DBEAFE" />
                      <rect x="34" y="30" width="18" height="26" rx="1.5" fill="#DBEAFE" />
                      {/* Interior shelf lines */}
                      <line x1="10" y1="38" x2="24" y2="38" stroke="#60A5FA" strokeWidth="2" />
                      <line x1="10" y1="45" x2="24" y2="45" stroke="#93C5FD" strokeWidth="2" />
                      <line x1="36" y1="38" x2="50" y2="38" stroke="#60A5FA" strokeWidth="2" />
                      <line x1="36" y1="45" x2="50" y2="45" stroke="#93C5FD" strokeWidth="2" />
                      {/* Glass doorway center */}
                      <rect x="27" y="32" width="6" height="38" fill="#0A2453" fillOpacity="0.16" />
                      {/* Medical cross badge */}
                      <circle cx="46" cy="10" r="4" fill="#22C55E" />
                      <path d="M46 8V12M44 10H48" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" />
                      {/* Sidewalk */}
                      <rect x="0" y="62" width="60" height="8" fill="#CBD5E1" />
                    </svg>
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-extrabold text-[#0A2453]">
                      {selectedStockist.name}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-[11px] font-semibold text-[#526582]">
                      <span>{selectedStockist.distance}</span>
                      <span>•</span>
                      <span className="font-bold text-[#13A65E]">
                        {selectedStockist.status}
                      </span>
                    </p>
                    <button
                      type="button"
                      onClick={() => setDetailsOpen(true)}
                      className="mt-2 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#1565D8] to-[#1D74ED] px-3 py-1 text-[11px] font-bold text-white shadow-sm transition hover:brightness-105 cursor-pointer"
                    >
                      View Details
                      <ArrowRight size={11} />
                    </button>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Stockist Details Modal */}
      <AnimatePresence>
        {detailsOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#071E46]/60 p-4 backdrop-blur-sm"
            onClick={() => setDetailsOpen(false)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-3xl border border-[#DCE8F8] bg-white p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D1FAE5] px-2.5 py-0.5 text-xs font-bold text-[#0E5B33]">
                    <CheckCircle2 size={13} />
                    {selectedStockist.status} • {selectedStockist.distance}
                  </span>
                  <h3 className="mt-2 text-xl font-extrabold text-[#0A2453]">
                    {selectedStockist.name}
                  </h3>
                  <p className="text-xs font-semibold text-[#1565D8]">
                    {selectedStockist.type}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Close stockist details"
                  onClick={() => setDetailsOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F1F6FD] text-[#0A2453] hover:bg-[#E1EDFC] cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="mt-5 space-y-3 rounded-2xl bg-[#F4F9FF] p-4 text-sm">
                <p className="flex items-center gap-2.5 font-medium text-[#1E3354]">
                  <MapPin size={16} className="shrink-0 text-[#1565D8]" />
                  {selectedStockist.address}
                </p>
                <p className="flex items-center gap-2.5 font-medium text-[#1E3354]">
                  <Clock size={16} className="shrink-0 text-[#1565D8]" />
                  {selectedStockist.hours}
                </p>
                <p className="flex items-center gap-2.5 font-medium text-[#1E3354]">
                  <Phone size={16} className="shrink-0 text-[#1565D8]" />
                  {selectedStockist.phone}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between rounded-xl border border-[#DCE8F8] px-4 py-3 text-xs">
                <span className="font-semibold text-[#526582]">
                  {selectedMedicine.name}
                </span>
                <span className="font-bold text-[#13A65E]">
                  {selectedStockist.stockLevel}
                </span>
              </div>

              <div className="mt-5 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setDetailsOpen(false)}
                  className="rounded-full border border-[#DCE8F8] px-5 py-2 text-sm font-semibold text-[#304769] hover:bg-[#F5F9FF] cursor-pointer"
                >
                  Close
                </button>
                <a
                  href={`tel:${selectedStockist.phone.replace(/\s+/g, "")}`}
                  className="inline-flex items-center gap-2 rounded-full bg-[#1565D8] px-5 py-2 text-sm font-bold text-white hover:bg-[#0E56C9]"
                >
                  <Phone size={14} />
                  Call Stockist
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
