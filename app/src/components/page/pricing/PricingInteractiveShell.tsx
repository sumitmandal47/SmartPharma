"use client";

import { useState } from "react";
import type { BillingCycle } from "./pricingData";
import PricingHero from "./PricingHero";
import PricingPlans from "./PricingPlans";
import PricingComparison from "./PricingComparison";
import BranchEstimator from "./BranchEstimator";

export default function PricingInteractiveShell() {
  const [billing, setBilling] = useState<BillingCycle>("yearly");

  return (
    <>
      <PricingHero billing={billing} onBillingChange={setBilling} />
      <PricingPlans billing={billing} />
      <PricingComparison />
      <BranchEstimator billing={billing} />
    </>
  );
}
