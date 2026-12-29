"use client";

import { useCallback, useEffect, useState } from "react";
import {
  DEFAULT_REGION,
  RATES_CACHE_TTL_MS,
  detectVisitorCountryCode,
  fetchLiveExchangeRates,
  getRegionByCountryCode,
  loadSavedRegionPreference,
  readCachedExchangeRates,
  resolveSupportedCountry,
  saveRegionPreference,
  type CountryCode,
  type ExchangeRateMap,
} from "./currencyService";
import {
  DEFAULT_DURATION_ID,
  INCLUDED_USERS,
  SUBSCRIPTION_DURATIONS,
  type DurationId,
} from "./pricingData";
import PricingHero from "./PricingHero";
import PricingConfigPanel from "./PricingConfigPanel";
import IncludedUsersBanner from "./IncludedUsersBanner";
import DetailedPlanCard from "./DetailedPlanCard";
import IntegrationsIncluded from "./IntegrationsIncluded";
import EverythingIncludedTable from "./EverythingIncludedTable";
import BusinessBenefits from "./BusinessBenefits";

export default function PricingInteractiveShell() {
  const [countryCode, setCountryCode] = useState<CountryCode>(
    DEFAULT_REGION.countryCode
  );
  const [regionSource, setRegionSource] = useState<"default" | "auto" | "manual">(
    "default"
  );
  const [detectingCountry, setDetectingCountry] = useState(false);

  const [durationId, setDurationId] = useState<DurationId>(DEFAULT_DURATION_ID);
  const [totalUsers, setTotalUsers] = useState<number>(INCLUDED_USERS);

  const [rates, setRates] = useState<ExchangeRateMap | null>({ INR: 1 });
  const [ratesLoading, setRatesLoading] = useState(false);
  const [ratesError, setRatesError] = useState<string | null>(null);
  const [ratesUpdatedAt, setRatesUpdatedAt] = useState<number | null>(null);
  const [ratesProvider, setRatesProvider] = useState<string | null>(null);

  const region = getRegionByCountryCode(countryCode);
  const selectedDuration =
    SUBSCRIPTION_DURATIONS.find((s) => s.duration === durationId) ??
    SUBSCRIPTION_DURATIONS[2];

  const loadRates = useCallback(async (forceRefresh = false) => {
    setRatesLoading(true);
    setRatesError(null);
    try {
      const payload = await fetchLiveExchangeRates({ forceRefresh });
      setRates(payload.rates);
      setRatesUpdatedAt(payload.fetchedAt);
      setRatesProvider(payload.source);
    } catch (err) {
      setRatesError(
        err instanceof Error
          ? err.message
          : "Unable to load live exchange rates right now."
      );
    } finally {
      setRatesLoading(false);
    }
  }, []);

  // Auto-detect visitor country on first visit unless manually saved in session
  useEffect(() => {
    let active = true;

    async function initRegion() {
      const saved = loadSavedRegionPreference();
      if (saved) {
        if (!active) return;
        setCountryCode(saved.countryCode);
        setRegionSource(saved.manual ? "manual" : "auto");
        return;
      }

      setDetectingCountry(true);
      try {
        const iso = await detectVisitorCountryCode();
        if (!active) return;
        const latest = loadSavedRegionPreference();
        if (latest?.manual) return;

        const detected = resolveSupportedCountry(iso);
        setCountryCode(detected.countryCode);
        setRegionSource(iso ? "auto" : "default");
        if (iso) {
          saveRegionPreference(detected.countryCode, false);
        }
      } finally {
        if (active) setDetectingCountry(false);
      }
    }

    const kickoff = window.setTimeout(() => {
      void initRegion();
    }, 0);

    return () => {
      active = false;
      window.clearTimeout(kickoff);
    };
  }, []);

  // Load cached/live exchange rates and refresh hourly
  useEffect(() => {
    let active = true;

    async function initRates() {
      const cached = readCachedExchangeRates(false);
      if (cached && active) {
        setRates(cached.rates);
        setRatesUpdatedAt(cached.fetchedAt);
        setRatesProvider(cached.source);
      }

      if (!active) return;
      await loadRates(false);
    }

    const kickoff = window.setTimeout(() => {
      void initRates();
    }, 0);

    const interval = window.setInterval(() => {
      void loadRates(true);
    }, RATES_CACHE_TTL_MS);

    return () => {
      active = false;
      window.clearTimeout(kickoff);
      window.clearInterval(interval);
    };
  }, [loadRates]);

  const handleManualCountryChange = (nextCode: CountryCode) => {
    setCountryCode(nextCode);
    setRegionSource("manual");
    saveRegionPreference(nextCode, true);

    const targetRegion = getRegionByCountryCode(nextCode);
    if (!targetRegion.isBaseCurrency && !rates?.[targetRegion.currency]) {
      void loadRates(true);
    }
  };

  return (
    <>
      <PricingHero />
      <PricingConfigPanel
        region={region}
        regionSource={regionSource}
        detectingCountry={detectingCountry}
        onCountryChange={handleManualCountryChange}
        selectedDuration={selectedDuration}
        onDurationChange={setDurationId}
        rates={rates}
        ratesLoading={ratesLoading}
        ratesError={ratesError}
        ratesUpdatedAt={ratesUpdatedAt}
        ratesProvider={ratesProvider}
        onRetryRates={() => void loadRates(true)}
      />
      <IncludedUsersBanner region={region} rates={rates} />
      <DetailedPlanCard
        region={region}
        rates={rates}
        ratesLoading={ratesLoading}
        selectedDuration={selectedDuration}
        totalUsers={totalUsers}
        onTotalUsersChange={setTotalUsers}
      />
      <IntegrationsIncluded />
      <EverythingIncludedTable />
      <BusinessBenefits />
    </>
  );
}
