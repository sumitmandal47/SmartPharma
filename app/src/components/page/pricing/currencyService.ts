export type CurrencyCode = "INR" | "USD" | "GBP" | "AED";
export type CountryCode = "IN" | "US" | "GB" | "AE";

export interface CountryCurrencyOption {
  countryCode: CountryCode;
  countryName: string;
  currency: CurrencyCode;
  currencySymbol: string;
  label: string;
  shortLabel: string;
  locale: string;
  flag: string;
  isBaseCurrency: boolean;
}

export const COUNTRY_CURRENCY_OPTIONS: readonly CountryCurrencyOption[] = [
  {
    countryCode: "IN",
    countryName: "India",
    currency: "INR",
    currencySymbol: "₹",
    label: "India – INR ₹",
    shortLabel: "INR ₹",
    locale: "en-IN",
    flag: "IN",
    isBaseCurrency: true,
  },
  {
    countryCode: "US",
    countryName: "United States",
    currency: "USD",
    currencySymbol: "$",
    label: "United States – USD $",
    shortLabel: "USD $",
    locale: "en-US",
    flag: "US",
    isBaseCurrency: false,
  },
  {
    countryCode: "GB",
    countryName: "United Kingdom",
    currency: "GBP",
    currencySymbol: "£",
    label: "United Kingdom – GBP £",
    shortLabel: "GBP £",
    locale: "en-GB",
    flag: "GB",
    isBaseCurrency: false,
  },
  {
    countryCode: "AE",
    countryName: "UAE",
    currency: "AED",
    currencySymbol: "د.إ",
    label: "UAE – AED د.إ",
    shortLabel: "AED د.إ",
    locale: "en-AE",
    flag: "AE",
    isBaseCurrency: false,
  },
];

export const DEFAULT_REGION: CountryCurrencyOption = COUNTRY_CURRENCY_OPTIONS[0];

export function resolveSupportedCountry(
  isoCode: string | null | undefined
): CountryCurrencyOption {
  if (!isoCode) return DEFAULT_REGION;
  const upper = isoCode.trim().toUpperCase();
  if (upper === "IN") return COUNTRY_CURRENCY_OPTIONS[0];
  if (upper === "US") return COUNTRY_CURRENCY_OPTIONS[1];
  if (upper === "GB" || upper === "UK") return COUNTRY_CURRENCY_OPTIONS[2];
  if (upper === "AE") return COUNTRY_CURRENCY_OPTIONS[3];
  return DEFAULT_REGION;
}

export function getRegionByCountryCode(code: CountryCode): CountryCurrencyOption {
  return (
    COUNTRY_CURRENCY_OPTIONS.find((item) => item.countryCode === code) ??
    DEFAULT_REGION
  );
}

/* -------------------------------------------------------------------------- */
/* Session preference persistence                                             */
/* -------------------------------------------------------------------------- */

const SESSION_REGION_KEY = "spn_ultimate_pricing_region_v1";

export interface SavedRegionPreference {
  countryCode: CountryCode;
  manual: boolean;
}

export function loadSavedRegionPreference(): SavedRegionPreference | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(SESSION_REGION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedRegionPreference>;
    const valid = COUNTRY_CURRENCY_OPTIONS.some(
      (opt) => opt.countryCode === parsed.countryCode
    );
    if (!valid || !parsed.countryCode) return null;
    return {
      countryCode: parsed.countryCode,
      manual: Boolean(parsed.manual),
    };
  } catch {
    return null;
  }
}

export function saveRegionPreference(
  countryCode: CountryCode,
  manual: boolean
): void {
  if (typeof window === "undefined") return;
  try {
    const payload: SavedRegionPreference = { countryCode, manual };
    window.sessionStorage.setItem(SESSION_REGION_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota/privacy errors
  }
}

/* -------------------------------------------------------------------------- */
/* Live exchange rate cache & fetching (INR base, ZERO invented rates)        */
/* -------------------------------------------------------------------------- */

const RATES_CACHE_KEY = "spn_inr_exchange_rates_v2";
export const RATES_CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

export type ExchangeRateMap = Partial<Record<CurrencyCode, number>>;

export interface ExchangeRatesPayload {
  rates: ExchangeRateMap;
  fetchedAt: number;
  source: string;
}

function isValidRate(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

function sanitizeRates(rawRates: Record<string, unknown>): ExchangeRateMap {
  const result: ExchangeRateMap = { INR: 1 };
  const targetCodes: readonly CurrencyCode[] = ["USD", "GBP", "AED"];
  for (const code of targetCodes) {
    const candidate = rawRates[code];
    if (isValidRate(candidate)) {
      result[code] = candidate;
    }
  }
  return result;
}

export function readCachedExchangeRates(
  allowStale = false
): ExchangeRatesPayload | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(RATES_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ExchangeRatesPayload>;
    if (!parsed.rates || typeof parsed.fetchedAt !== "number") return null;
    const age = Date.now() - parsed.fetchedAt;
    if (!allowStale && age > RATES_CACHE_TTL_MS) return null;
    return {
      rates: sanitizeRates(parsed.rates as Record<string, unknown>),
      fetchedAt: parsed.fetchedAt,
      source: typeof parsed.source === "string" ? parsed.source : "cached",
    };
  } catch {
    return null;
  }
}

function writeCachedExchangeRates(payload: ExchangeRatesPayload): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(RATES_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage errors
  }
}

async function fetchWithTimeout(
  url: string,
  timeoutMs: number
): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal, cache: "no-store" });
  } finally {
    window.clearTimeout(timer);
  }
}

export async function fetchLiveExchangeRates(options?: {
  forceRefresh?: boolean;
}): Promise<ExchangeRatesPayload> {
  if (!options?.forceRefresh) {
    const cached = readCachedExchangeRates(false);
    if (cached && cached.rates.USD && cached.rates.GBP && cached.rates.AED) {
      return cached;
    }
  }

  // Primary: open.er-api.com (no API key, CORS enabled, supports USD, GBP, AED)
  try {
    const res = await fetchWithTimeout(
      "https://open.er-api.com/v6/latest/INR",
      6500
    );
    if (res.ok) {
      const json = (await res.json()) as {
        result?: string;
        rates?: Record<string, unknown>;
      };
      if (json.result === "success" && json.rates) {
        const rates = sanitizeRates(json.rates);
        if (rates.USD || rates.GBP || rates.AED) {
          const payload: ExchangeRatesPayload = {
            rates,
            fetchedAt: Date.now(),
            source: "open.er-api.com",
          };
          writeCachedExchangeRates(payload);
          return payload;
        }
      }
    }
  } catch {
    // Fall through to secondary provider
  }

  // Secondary fallback: api.frankfurter.app (ECB live rates; USD, GBP)
  try {
    const res = await fetchWithTimeout(
      "https://api.frankfurter.app/latest?from=INR&to=USD,GBP",
      6500
    );
    if (res.ok) {
      const json = (await res.json()) as {
        rates?: Record<string, unknown>;
      };
      if (json.rates) {
        const rates = sanitizeRates(json.rates);
        if (rates.USD || rates.GBP) {
          const payload: ExchangeRatesPayload = {
            rates,
            fetchedAt: Date.now(),
            source: "frankfurter.app",
          };
          writeCachedExchangeRates(payload);
          return payload;
        }
      }
    }
  } catch {
    // Fall through to stale cache / explicit error
  }

  const stale = readCachedExchangeRates(true);
  if (stale) {
    return {
      ...stale,
      source: `${stale.source} (cached)`,
    };
  }

  throw new Error("Live exchange rates are temporarily unavailable.");
}

/* -------------------------------------------------------------------------- */
/* Visitor IP-country auto detection                                          */
/* -------------------------------------------------------------------------- */

export async function detectVisitorCountryCode(): Promise<string | null> {
  // Primary: ipwho.is (HTTPS, CORS, no API key)
  try {
    const res = await fetchWithTimeout("https://ipwho.is/", 4000);
    if (res.ok) {
      const data = (await res.json()) as {
        success?: boolean;
        country_code?: string;
      };
      if (
        data.success !== false &&
        typeof data.country_code === "string" &&
        data.country_code.length === 2
      ) {
        return data.country_code.toUpperCase();
      }
    }
  } catch {
    // Try secondary provider
  }

  // Secondary: ipapi.co plain country endpoint
  try {
    const res = await fetchWithTimeout("https://ipapi.co/country/", 4000);
    if (res.ok) {
      const text = (await res.text()).trim().toUpperCase();
      if (/^[A-Z]{2}$/.test(text)) {
        return text;
      }
    }
  } catch {
    // Caller defaults to India/INR
  }

  return null;
}

/* -------------------------------------------------------------------------- */
/* Integer minor-unit conversion & Intl.NumberFormat localization             */
/* -------------------------------------------------------------------------- */

export function convertInrToMinorUnits(
  inrWholeAmount: number,
  rate: number
): number {
  const inrPaise = Math.round(inrWholeAmount) * 100;
  return Math.round(inrPaise * rate);
}

export function formatMinorUnits(
  minorUnits: number,
  region: CountryCurrencyOption,
  options?: { allowZeroDecimals?: boolean }
): string {
  const major = minorUnits / 100;
  const fractionDigits =
    region.isBaseCurrency && options?.allowZeroDecimals !== false ? 0 : 2;

  return new Intl.NumberFormat(region.locale, {
    style: "currency",
    currency: region.currency,
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(major);
}

export function formatInrAmount(inrWholeAmount: number): string {
  return formatMinorUnits(Math.round(inrWholeAmount) * 100, DEFAULT_REGION, {
    allowZeroDecimals: true,
  });
}

export interface ConvertedAmountResult {
  formatted: string;
  minorUnits: number | null;
  isConverted: boolean;
  isFallbackInr: boolean;
  rateUsed: number | null;
}

export function convertAndFormatInrAmount(
  inrWholeAmount: number,
  region: CountryCurrencyOption,
  rates: ExchangeRateMap | null
): ConvertedAmountResult {
  if (region.isBaseCurrency) {
    const minorUnits = Math.round(inrWholeAmount) * 100;
    return {
      formatted: formatInrAmount(inrWholeAmount),
      minorUnits,
      isConverted: false,
      isFallbackInr: false,
      rateUsed: 1,
    };
  }

  const rate = rates?.[region.currency];
  if (!isValidRate(rate)) {
    return {
      formatted: formatInrAmount(inrWholeAmount),
      minorUnits: null,
      isConverted: false,
      isFallbackInr: true,
      rateUsed: null,
    };
  }

  const minorUnits = convertInrToMinorUnits(inrWholeAmount, rate);
  return {
    formatted: formatMinorUnits(minorUnits, region),
    minorUnits,
    isConverted: true,
    isFallbackInr: false,
    rateUsed: rate,
  };
}
