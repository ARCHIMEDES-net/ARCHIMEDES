import { describe, expect, it } from "vitest";
import { isSchoolCustomer, licensePlanLabel, licensePlansFor } from "../../lib/pricing";

describe("ceník programu", () => {
  it("samostatná škola má jen roční licenci za 12 000 Kč nebo rok zdarma s učebnou", () => {
    expect(isSchoolCustomer("skola")).toBe(true);
    expect(isSchoolCustomer("school")).toBe(true);
    expect(Object.keys(licensePlansFor("skola"))).toEqual(["paid_annual", "classroom_free_12m"]);
    expect(licensePlanLabel("paid_annual", "skola")).toContain("12 000 Kč včetně DPH");
    expect(licensePlanLabel("paid_monthly", "skola")).toBe("");
  });

  it("obec a spolek mají 1 990 Kč měsíčně nebo 23 880 Kč ročně", () => {
    expect(licensePlanLabel("paid_monthly", "obec")).toContain("1 990 Kč bez DPH");
    expect(licensePlanLabel("paid_annual", "spolek")).toContain("23 880 Kč bez DPH");
  });
});
