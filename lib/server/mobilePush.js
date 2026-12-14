import webPush from "web-push";
import { normalizeBroadcastStatus } from "../broadcastState";

export function validDevice(device) {
  try {
    const url = new URL(device.endpoint);
    return (
      [
        "https://fcm.googleapis.com",
        "https://web.push.apple.com",
        "https://updates.push.services.mozilla.com",
      ].includes(url.origin) &&
      !url.username &&
      !url.password &&
      !url.hash &&
      url.pathname.length > 1 &&
      /^[A-Za-z0-9_-]{87}$/.test(device.p256dh_key) &&
      /^[A-Za-z0-9_-]{22}$/.test(device.auth_key)
    );
  } catch {
    return false;
  }
}
export function ready() {
  return !!(
    process.env.ARCHIMEDES_PUSH_PRIVATE &&
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY &&
    process.env.CRON_SECRET
  );
}
export function due(event, now) {
  const ms = Date.parse(event.starts_at) - now;
  return (
    event.is_published &&
    ms > 0 &&
    ms <= 600000 &&
    ![
      event.status,
      ...(event.broadcast_sessions || []).map((s) => s.status),
    ].some((s) =>
      ["cancelled", "draft", "done", "live"].includes(
        normalizeBroadcastStatus(s),
      ),
    )
  );
}
export async function deliver(db, device, event = null) {
  if (!validDevice(device) || !ready()) return false;
  const now = Date.now();
  if (event && !due(event, now)) return false;
  const key = event
    ? [event.id, event.starts_at]
    : ["test", Math.floor(now / 60000)];
  const dedupe_key = ["mobile-pilot", device.id, ...key].join(":");
  const { error } = await db.from("notification_deliveries").insert({
    dedupe_key,
    profile_id: device.profile_id,
    event_id: event?.id || null,
    channel: "push",
    status: "processing",
    scheduled_for: new Date(now).toISOString(),
    attempt_count: 1,
    last_attempt_at: new Date(now).toISOString(),
  });
  if (error?.code === "23505") return false;
  if (error) throw error;
  const payload = event
    ? {
        title:
          "ARCHIMEDES Live · " +
          new Date(event.starts_at).toLocaleTimeString("cs-CZ", {
            hour: "2-digit",
            minute: "2-digit",
            timeZone: "Europe/Prague",
          }),
        body: event.title.slice(0, 160),
        url: "/portal/udalost/" + event.id,
        tag: "event-" + event.id,
      }
    : {
        title: "ARCHIMEDES Live",
        body: "Zkušební oznámení dorazilo. Klepnutím otevřete uložené pořady.",
        url: "/portal/ulozene",
        tag: "test",
      };
  let result;
  try {
    await webPush.sendNotification(
      {
        endpoint: device.endpoint,
        keys: { p256dh: device.p256dh_key, auth: device.auth_key },
      },
      JSON.stringify(payload),
      {
        TTL: event
          ? Math.max(
              0,
              Math.floor((Date.parse(event.starts_at) - Date.now()) / 1000),
            )
          : 60,
        timeout: 6000,
        urgency: "high",
        vapidDetails: {
          subject: "https://www.archimedeslive.com",
          publicKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
          privateKey: process.env.ARCHIMEDES_PUSH_PRIVATE,
        },
      },
    );
    result = { status: "sent", sent_at: new Date().toISOString() };
  } catch (err) {
    result = {
      status: "failed",
      last_error_code: String(err.statusCode || "provider_error"),
    };
    if ([404, 410].includes(err.statusCode))
      await db.from("push_subscriptions").delete().eq("id", device.id);
  }
  await db
    .from("notification_deliveries")
    .update(result)
    .eq("dedupe_key", dedupe_key)
    .throwOnError();
  return result.status === "sent";
}

// Personal reminders in the staff pilot only. Never reuse campaign recipients.
export async function pilotDevices(db, userId) {
  const admins = db
    .from("platform_admins")
    .select("user_id")
    .in("role", ["admin", "super_admin"]);
  if (userId) admins.eq("user_id", userId);
  const { data: staff } = await admins.throwOnError();
  if (!staff.length) return [];
  const { data: active } = await db
    .from("profiles")
    .select("id")
    .eq("is_active", true)
    .in(
      "id",
      staff.map((a) => a.user_id),
    )
    .throwOnError();
  if (!active.length) return [];
  const { data: opted } = await db
    .from("notification_channel_preferences")
    .select("profile_id")
    .eq("push_enabled", true)
    .in(
      "profile_id",
      active.map((a) => a.id),
    )
    .throwOnError();
  if (!opted.length) return [];
  const { data } = await db
    .from("push_subscriptions")
    .select("id,profile_id,endpoint,p256dh_key,auth_key")
    .in(
      "profile_id",
      opted.map((a) => a.profile_id),
    )
    .throwOnError();
  return data;
}
