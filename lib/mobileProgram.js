import { getBroadcastStatus, normalizeBroadcastStatus } from "./broadcastState";
import { getArchiveVideoUrl } from "./archiveRecording";
import { suggestRecipientGroups } from "./broadcastRecipients";

export function mobileProgram(events, interests, saved, now) {
  const upcoming = [],
    archive = [],
    picks = [];
  for (const event of new Map(events.map((item) => [item.id, item])).values()) {
    const start = Date.parse(event.starts_at);
    const status = getBroadcastStatus(event);
    if (
      !Number.isFinite(start) ||
      !event.is_published ||
      [status, normalizeBroadcastStatus(event.status)].some((s) =>
        ["draft", "cancelled"].includes(s),
      )
    )
      continue;
    const end =
      Date.parse(event.ends_at) ||
      start + (status === "live" ? 240 : 60) * 60000;
    const active = start <= now && now < end && status !== "done";
    const item = {
      ...event,
      active,
      saved: saved.has(event.id),
      live: active && status === "live",
    };
    if (active || (start > now && status !== "done")) upcoming.push(item);
    else if (start <= now && getArchiveVideoUrl(event)) archive.push(item);
    if (item.saved) picks.push(item);
  }
  const byTime = (a, b) => Date.parse(a.starts_at) - Date.parse(b.starts_at);
  upcoming.sort((a, b) => Number(b.live) - Number(a.live) || byTime(a, b));
  archive.sort((a, b) => byTime(b, a));
  picks.sort((a, b) => {
    const pastA = !a.active && Date.parse(a.starts_at) < now;
    const pastB = !b.active && Date.parse(b.starts_at) < now;
    return (
      Number(pastA) - Number(pastB) || (pastA ? byTime(b, a) : byTime(a, b))
    );
  });
  const recommended = [...upcoming.slice(1), ...archive]
    .filter((e) => suggestRecipientGroups(e, interests).length)
    .slice(0, 3);
  return { upcoming, archive, picks, recommended };
}
