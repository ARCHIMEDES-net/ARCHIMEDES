// Jediné místo s cenami programu ARCHIMEDES Live.
// Obec a spolek: 1 990 Kč bez DPH měsíčně (12 měsíců).
// Samostatná škola: 12 000 Kč včetně DPH za 12 měsíců.

export const STANDARD_MONTHLY_PRICE = "1 990 Kč";
export const STANDARD_ANNUAL_PRICE = "23 880 Kč";
export const SCHOOL_ANNUAL_PRICE = "12 000 Kč";

const SCHOOL_TYPES = new Set(["skola", "school"]);

export function isSchoolCustomer(type) {
  return SCHOOL_TYPES.has(String(type || "").toLowerCase().trim());
}

export function licensePlansFor(type) {
  if (isSchoolCustomer(type)) {
    return {
      paid_annual: `Roční licence pro školu – ${SCHOOL_ANNUAL_PRICE} včetně DPH za 12 měsíců`,
      classroom_free_12m: "12 měsíců zdarma – učebna ARCHIMEDES",
    };
  }
  return {
    paid_monthly: `Měsíční fakturace – ${STANDARD_MONTHLY_PRICE} bez DPH měsíčně (12 měsíců)`,
    paid_annual: `Roční fakturace – ${STANDARD_ANNUAL_PRICE} bez DPH za 12 měsíců`,
    classroom_free_12m: "12 měsíců zdarma – učebna ARCHIMEDES",
  };
}

export function licensePlanLabel(plan, type) {
  return licensePlansFor(type)[plan] || "";
}
