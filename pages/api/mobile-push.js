import { createClient } from "@supabase/supabase-js";
import { ready, deliver, due, pilotDevices } from "../../lib/server/mobilePush";

export const config = { maxDuration: 60 };
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (!ready()) return res.status(503).json({ enabled: false });
  const auth = req.headers.authorization;
  if (!auth?.startsWith("Bearer ")) return res.status(401).end();
  const db = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { persistSession: false } },
  );
  try {
    if (req.method === "POST") {
      const {
        data: { user },
        error,
      } = await db.auth.getUser(auth.slice(7));
      if (error || !user) return res.status(401).end();
      const devices = await pilotDevices(db, user.id);
      const device = devices.find((d) => d.endpoint === req.body?.endpoint);
      if (!device) return res.status(403).end();
      return res.status(200).json({ accepted: await deliver(db, device) });
    }
    if (req.method !== "GET" || auth !== "Bearer " + process.env.CRON_SECRET)
      return res.status(401).end();
    const now = Date.now();
    const { data } = await db
      .from("events")
      .select(
        "id,title,status,is_published,starts_at,broadcast_sessions(status)",
      )
      .eq("is_published", true)
      .gt("starts_at", new Date(now).toISOString())
      .lte("starts_at", new Date(now + 600000).toISOString())
      .throwOnError();
    const events = data.filter((e) => due(e, now));
    if (!events.length) return res.json({ accepted: 0 });
    const devices = await pilotDevices(db);
    if (!devices.length) return res.json({ accepted: 0 });
    const { data: reminders } = await db
      .from("event_reminder_subscriptions")
      .select("profile_id,event_id")
      .eq("enabled", true)
      .in(
        "event_id",
        events.map((e) => e.id),
      )
      .in(
        "profile_id",
        devices.map((d) => d.profile_id),
      )
      .throwOnError();
    let accepted = 0;
    for (const reminder of reminders) {
      const event = events.find((e) => e.id === reminder.event_id);
      for (const device of devices.filter(
        (d) => d.profile_id === reminder.profile_id,
      )) {
        if (event && (await deliver(db, device, event))) accepted++;
      }
    }
    return res.json({ accepted });
  } catch {
    return res.status(500).json({ error: "push_failed" });
  }
}
