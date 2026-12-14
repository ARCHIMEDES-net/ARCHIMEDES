import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  BellRing,
  FileText,
  PlayCircle,
  SlidersHorizontal,
  CalendarDays,
} from "lucide-react";
import { supabase } from "../lib/supabaseClient";
import { attachPortalBroadcastSessions } from "../lib/portalBroadcastSessions";
import { mobileProgram } from "../lib/mobileProgram";
import { getArchiveVideoUrl } from "../lib/archiveRecording";

const date = new Intl.DateTimeFormat("cs-CZ", {
  day: "numeric",
  month: "long",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Prague",
});
function Entry({ item, hero = false, now }) {
  const minutes = Math.ceil((Date.parse(item.starts_at) - now) / 60000);
  const recorded = !item.active && minutes <= 0 && getArchiveVideoUrl(item);
  const label = item.live
    ? "Právě vysíláme"
    : item.active
      ? "Podle programu nyní"
      : recorded
        ? "Záznam"
        : minutes > 0 && minutes <= 60
          ? "Za " + minutes + " min"
          : "Nejbližší vysílání";
  const Icon = recorded ? PlayCircle : item.saved ? BellRing : CalendarDays;
  return (
    <Link
      href={"/portal/udalost/" + item.id}
      className={
        hero
          ? "block rounded-3xl bg-navy-900 p-5 text-white shadow-md"
          : "flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 text-navy-900"
      }
    >
      {hero ? (
        <div className="mb-4 flex items-center gap-2 text-sm font-bold">
          <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
          {label}
        </div>
      ) : item.poster_url ? (
        <Image
          width={64}
          height={80}
          sizes="64px"
          quality={70}
          alt=""
          loading="lazy"
          src={item.poster_url}
          className="h-20 w-16 shrink-0 rounded-lg bg-slate-100 object-cover"
        />
      ) : (
        <Icon aria-hidden size={24} className="shrink-0" />
      )}
      <div className="min-w-0 flex-1">
        <div
          className={
            hero
              ? "text-sm font-bold text-sky-200"
              : "text-xs font-bold text-slate-600"
          }
        >
          {recorded ? "Záznam · " : item.active && !hero ? label + " · " : ""}
          {date.format(Date.parse(item.starts_at))}
        </div>
        <div
          className={
            hero
              ? "mt-2 break-words text-2xl font-black leading-tight"
              : "mt-1 break-words text-base font-bold leading-snug"
          }
        >
          {item.title}
        </div>
        {hero && item.saved && minutes > 0 && (
          <div className="mt-2 flex items-center gap-1 text-sm">
            <BellRing size={16} />
            Připomenutí zapnuto
          </div>
        )}
        {item.worksheet_url && (
          <div className="mt-2 flex items-center gap-1 text-xs">
            <FileText size={14} /> Pracovní list
          </div>
        )}
      </div>
      {hero ? (
        <span className="mt-5 flex min-h-12 items-center justify-between rounded-xl bg-white px-4 font-bold text-navy-900">
          {item.active ? "Otevřít vysílání" : "Zobrazit pořad"}
          <ArrowRight size={19} />
        </span>
      ) : (
        <ArrowRight size={17} className="shrink-0" />
      )}
    </Link>
  );
}
export default function MobileProgram({ savedOnly = false }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    let alive = true,
      busy = false;
    async function refresh() {
      if (busy || document.hidden) return;
      busy = true;
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        const uid = session.user.id;
        const [saved, prefs] = await Promise.all([
          supabase
            .from("event_reminder_subscriptions")
            .select("event_id")
            .eq("profile_id", uid)
            .eq("enabled", true)
            .throwOnError(),
          supabase
            .from("notification_preferences")
            .select("activity_code")
            .eq("profile_id", uid)
            .eq("enabled", true)
            .throwOnError(),
        ]);
        const ids = saved.data.map((r) => r.event_id);
        const fields =
          "id,title,starts_at,ends_at,status,category,audience_groups,audience,stream_url,worksheet_url,is_published,poster_url";
        const query = () =>
          supabase.from("events").select(fields).eq("is_published", true);
        const cutoff = new Date(Date.now() - 14400000).toISOString();
        const results = savedOnly
          ? ids.length
            ? [await query().in("id", ids).throwOnError()]
            : []
          : await Promise.all([
              query()
                .gte("starts_at", cutoff)
                .order("starts_at")
                .limit(30)
                .throwOnError(),
              query()
                .lt("starts_at", cutoff)
                .order("starts_at", { ascending: false })
                .limit(24)
                .throwOnError(),
            ]);
        const events = await attachPortalBroadcastSessions(
          supabase,
          results.flatMap((r) => r.data),
        );
        if (alive) {
          setData({
            events,
            ids: new Set(ids),
            interests: prefs.data.map((p) => p.activity_code),
          });
          setNow(Date.now());
          setError(false);
        }
      } catch {
        if (alive) setError(true);
      } finally {
        busy = false;
      }
    }
    refresh();
    // Data obnovujeme jednou za 5 minut a při návratu do aplikace; odpočet „Za X min“ se přepočítává každou minutu bez dotazů.
    const timer = setInterval(refresh, 300000);
    const clock = setInterval(() => setNow(Date.now()), 60000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      alive = false;
      clearInterval(timer);
      clearInterval(clock);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [savedOnly]);
  if (error)
    return (
      <p role="alert" className="p-4">
        Program se nepodařilo načíst.{" "}
        <Link className="underline" href="/portal/kalendar">
          Otevřít kalendář
        </Link>
      </p>
    );
  if (!data)
    return (
      <p role="status" className="p-4">
        Načítám program…
      </p>
    );
  const { upcoming, archive, picks, recommended } = mobileProgram(
    data.events,
    data.interests,
    data.ids,
    now,
  );
  const rows = (list) =>
    list.map((item) => <Entry key={item.id} item={item} now={now} />);
  const recent = archive.filter((a) => !recommended.includes(a)).slice(0, 3);
  return (
    <section className="mb-5 grid min-w-0 gap-3 text-navy-900">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-black">
          {savedOnly ? "Uložené pořady" : "Můj program"}
        </h1>
        <Link
          href={savedOnly ? "/portal/muj-profil#telefon" : "/portal/muj-profil"}
          className="flex min-h-11 items-center gap-1 text-sm font-bold"
        >
          <SlidersHorizontal size={16} />
          {savedOnly ? "Oznámení" : "Zájmy"}
        </Link>
      </div>
      {savedOnly ? (
        <>
          <p className="text-sm text-slate-600">
            Tady najdete pořady, u kterých jste zapnuli připomenutí.
          </p>
          {rows(picks)}
          {!picks.length && (
            <Link
              className="rounded-2xl bg-navy-900 p-5 text-white"
              href="/portal/kalendar"
            >
              V programu vyberte pořad a klepněte na „Připomenout vysílání“.{" "}
              <strong className="mt-3 block">Vybrat pořad →</strong>
            </Link>
          )}
        </>
      ) : (
        <>
          {upcoming.length ? (
            <Entry item={upcoming[0]} now={now} hero />
          ) : (
            <p>Další termíny připravujeme.</p>
          )}
          {rows(upcoming.slice(1, 3))}
          <div className="grid grid-cols-2 gap-2 text-sm font-bold">
            <Link
              className="flex min-h-12 items-center justify-center gap-2 rounded-xl border bg-white"
              href="/portal/kalendar"
            >
              <CalendarDays size={17} />
              Celý program
            </Link>
            <Link
              className="flex min-h-12 items-center justify-center gap-2 rounded-xl border bg-white"
              href="/portal/pracovni-listy"
            >
              <FileText size={17} />
              Pracovní listy
            </Link>
          </div>
          {!!recommended.length && (
            <>
              <h2 className="mt-3 text-xl font-black">Pro vaši skupinu</h2>
              {rows(recommended)}
            </>
          )}
          {!!recent.length && (
            <>
              <h2 className="mt-3 text-xl font-black">Z archivu</h2>
              {rows(recent)}
            </>
          )}
        </>
      )}
    </section>
  );
}
