export const FREE_STAFF_LIMIT = Number(process.env.FREE_STAFF_LIMIT ?? 3) || 3;
export const EXTRA_STAFF_FEE_INR =
  Number(process.env.EXTRA_STAFF_FEE_INR ?? 500) || 500;

export interface StaffUsageSummary {
  freeStaffLimit: number;
  futureSeatPriceInr: number;
  totalStaff: number;
  activeStaff: number;
  invitedStaff: number;
  inactiveStaff: number;
  blockedStaff: number;
  /**
   * Organisation-wide active/invited staff count against the free limit.
   * Inactive and blocked staff do not consume a free seat.
   */
  occupiedSeats: number;
  freeStaffRemaining: number;
  additionalStaffCount: number;
  futureEstimatedMonthlyChargeInr: number;
  paymentRequired: boolean;
}

export function calculateStaffUsage(counts: {
  totalStaff: number;
  activeStaff: number;
  invitedStaff: number;
  inactiveStaff: number;
  blockedStaff: number;
}): StaffUsageSummary {
  const occupiedSeats = counts.activeStaff + counts.invitedStaff;
  const additionalStaffCount = Math.max(0, occupiedSeats - FREE_STAFF_LIMIT);
  const freeStaffRemaining = Math.max(0, FREE_STAFF_LIMIT - occupiedSeats);
  const futureEstimatedMonthlyChargeInr =
    additionalStaffCount * EXTRA_STAFF_FEE_INR;

  return {
    freeStaffLimit: FREE_STAFF_LIMIT,
    futureSeatPriceInr: EXTRA_STAFF_FEE_INR,
    totalStaff: counts.totalStaff,
    activeStaff: counts.activeStaff,
    invitedStaff: counts.invitedStaff,
    inactiveStaff: counts.inactiveStaff,
    blockedStaff: counts.blockedStaff,
    occupiedSeats,
    freeStaffRemaining,
    additionalStaffCount,
    futureEstimatedMonthlyChargeInr,
    // Phase 1: Additional staff are allowed without payment.
    paymentRequired: false,
  };
}
