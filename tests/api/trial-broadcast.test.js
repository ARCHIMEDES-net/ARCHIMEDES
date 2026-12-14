import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { invoke } from "../helpers/http";

const dependencies = vi.hoisted(() => {
  const state = { inserts: [], duplicate: null };
  const supabase = {
    from: vi.fn((table) => {
      if (table !== "leads") throw new Error(`Unexpected table: ${table}`);
      const chain = {
        select: vi.fn(() => chain),
        eq: vi.fn(() => chain),
        gte: vi.fn(() => chain),
        limit: vi.fn(async () => ({ data: state.duplicate ? [state.duplicate] : [], error: null })),
        insert: vi.fn((rows) => {
          state.inserts.push(rows);
          return {
            select: vi.fn(() => ({
              single: vi.fn(async () => ({ data: { id: "lead-trial-1" }, error: null })),
            })),
          };
        }),
      };
      return chain;
    }),
  };
  return {
    state,
    supabase,
    createClient: vi.fn(() => supabase),
    sendRegistrationEmail: vi.fn(async ({ to }) => ({ provider: "resend", messageId: `m-${to}` })),
    consumePublicRateLimit: vi.fn(async () => true),
  };
});

vi.mock("@supabase/supabase-js", () => ({ createClient: dependencies.createClient }));
vi.mock("../../lib/server/registrationEmailProvider", () => ({
  sendRegistrationEmail: dependencies.sendRegistrationEmail,
}));
vi.mock("../../lib/server/publicRateLimit", () => ({
  consumePublicRateLimit: dependencies.consumePublicRateLimit,
}));

import handler from "../../pages/api/zkusebni-vysilani";

const valid = {
  school: "ZŠ Testovací",
  town: "Hodonín",
  name: "Jana Učitelová",
  email: "Jana@Skola.test",
  grade: "4",
  phone: "",
  message: "Zajímá nás zoo",
};

beforeEach(() => {
  dependencies.state.inserts.length = 0;
  dependencies.state.duplicate = null;
  dependencies.sendRegistrationEmail.mockClear();
  delete process.env.TRIAL_NOTIFY_TO;
  process.env.MAIL_TO = "team@example.test";
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
  delete process.env.MAIL_TO;
});

describe("trial broadcast request", () => {
  it("stores a distinct lead and notifies Zuzana, the team and the teacher", async () => {
    const { res } = await invoke(handler, { method: "POST", body: valid });
    expect(res.statusCode).toBe(200);
    expect(res.body).toMatchObject({ ok: true, teamNotified: true, confirmationSent: true });

    const [row] = dependencies.state.inserts[0];
    expect(row).toMatchObject({
      type: "demo",
      organization: "ZŠ Testovací, Hodonín",
      email: "jana@skola.test",
      source_path: "/vyzkouseni-zdarma",
      status: "new",
    });
    expect(row.note).toContain("Ročník: 4.");
    expect(row.note).toContain("celkem 9");

    const recipients = dependencies.sendRegistrationEmail.mock.calls.map(([arg]) => arg.to);
    expect(recipients.slice(0, 2)).toEqual([
      "zuzana.novotna@archimedeslive.com",
      "team@example.test",
    ]);
    expect(recipients.at(-1)).toBe("jana@skola.test");
    const copyActive = Date.now() < Date.parse("2027-01-01T00:00:00+01:00");
    expect(recipients.includes("antonin.koplik@eduvision.cz")).toBe(copyActive);
    for (const [arg] of dependencies.sendRegistrationEmail.mock.calls) {
      expect(arg.idempotencyKey).toMatch(/^[A-Za-z0-9:_-]+$/);
    }
  });

  it("does not create a duplicate within 30 days", async () => {
    dependencies.state.duplicate = { id: "existing" };
    const { res } = await invoke(handler, { method: "POST", body: valid });
    expect(res.statusCode).toBe(200);
    expect(res.body).toMatchObject({ ok: true, duplicate: true });
    expect(dependencies.state.inserts).toHaveLength(0);
    expect(dependencies.sendRegistrationEmail).not.toHaveBeenCalled();
  });

  it.each([
    [{ school: "" }, "Vyplňte název školy."],
    [{ town: "" }, "Vyplňte obec."],
    [{ email: "spatne" }, "Vyplňte platný e-mail."],
    [{ grade: "10" }, "Vyberte ročník."],
  ])("rejects invalid input %o", async (patch, message) => {
    const { res } = await invoke(handler, { method: "POST", body: { ...valid, ...patch } });
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toBe(message);
  });

  it("silently ignores the honeypot", async () => {
    const { res } = await invoke(handler, { method: "POST", body: { ...valid, company: "bot" } });
    expect(res.statusCode).toBe(200);
    expect(dependencies.state.inserts).toHaveLength(0);
  });

  it("keeps the request even when e-mail delivery fails", async () => {
    dependencies.sendRegistrationEmail.mockRejectedValue(new Error("down"));
    const { res } = await invoke(handler, { method: "POST", body: valid });
    expect(res.statusCode).toBe(200);
    expect(res.body).toMatchObject({ ok: true, teamNotified: false, confirmationSent: false });
    expect(dependencies.state.inserts).toHaveLength(1);
  });
});
