import { describe, it, expect, vi } from "vitest";
import { mobileProgram } from "../../lib/mobileProgram";
import {
  validDevice,
  due,
  deliver,
  pilotDevices,
} from "../../lib/server/mobilePush";
import handler from "../../pages/api/mobile-push";
import webPush from "web-push";
const now = Date.now();
const event = {
  id: "e1",
  starts_at: new Date(now + 500000).toISOString(),
  is_published: true,
  title: "Science ON",
  audience_groups: ["II. stupeň"],
};
const live = {
  ...event,
  id: "e2",
  starts_at: new Date(now - 300000).toISOString(),
  broadcast_sessions: [{ status: "live" }],
};
const device = {
  id: "d",
  profile_id: "p",
  endpoint: "https://web.push.apple.com/example",
  auth_key: "a".repeat(22),
  p256dh_key: "a".repeat(87),
};
describe("mobile program", () => {
  it("keeps live events ahead of upcoming events and matches interests", () => {
    const result = mobileProgram(
      [event, live],
      ["skola_2_stupen"],
      new Set(["e1"]),
      now,
    );
    expect(result.upcoming.map((e) => e.id)).toEqual(["e2", "e1"]);
    expect(result.picks[0].saved).toBe(true);
    expect(result.recommended[0].id).toBe("e1");
  });
  it("excludes cancelled, hidden and expired items", () => {
    expect(
      mobileProgram(
        [
          { ...live, is_published: false },
          { ...event, status: "cancelled" },
          { ...live, ends_at: new Date(now - 1).toISOString() },
        ],
        [],
        new Set(),
        now,
      ).upcoming,
    ).toEqual([]);
  });
  it("never claims a scheduled start is confirmed live", () => {
    expect(
      mobileProgram([{ ...live, broadcast_sessions: [] }], [], new Set(), now)
        .upcoming[0].live,
    ).toBe(false);
  });
  it("limits personal reminders to ten minutes before a scheduled event", () => {
    expect(due(event, now)).toBe(true);
    expect(due(event, now - 200000)).toBe(false);
    expect(due(event, now + 500000)).toBe(false);
    expect(
      due({ ...event, broadcast_sessions: [{ status: "cancelled" }] }, now),
    ).toBe(false);
  });
  it("only sends to supported providers", () => {
    expect(validDevice(device)).toBe(true);
    expect(
      validDevice({
        ...device,
        endpoint: "https://web.push.apple.com.example.com/x",
      }),
    ).toBe(false);
  });
  it("rejects unauthorized cron invocations and duplicate sends", async () => {
    vi.stubEnv("ARCHIMEDES_PUSH_PRIVATE", "test");
    vi.stubEnv("NEXT_PUBLIC_VAPID_PUBLIC_KEY", "test");
    vi.stubEnv("CRON_SECRET", "test");
    const res = {
      setHeader: vi.fn(),
      status: vi.fn().mockReturnThis(),
      end: vi.fn(),
    };
    await handler({ method: "GET", headers: {} }, res);
    expect(res.status).toHaveBeenCalledWith(401);
    const send = vi.spyOn(webPush, "sendNotification").mockResolvedValue({});
    const db = {
      from: () => db,
      insert: vi
        .fn()
        .mockResolvedValueOnce({})
        .mockResolvedValueOnce({ error: { code: "23505" } }),
      update: () => db,
      eq: () => db,
      throwOnError: async () => ({ data: [] }),
      select: () => db,
      in: () => db,
    };
    expect(await pilotDevices(db, "unknown")).toEqual([]);
    expect(await deliver(db, device, event)).toBe(true);
    expect(await deliver(db, device, event)).toBe(false);
    expect(send).toHaveBeenCalledTimes(1);
    expect(JSON.parse(send.mock.calls[0][1]).url).toBe("/portal/udalost/e1");
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });
});
