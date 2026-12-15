import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SCHOOL_YEAR_PROGRAM } from "../lib/schoolProgram";
import { Button } from "./ui/button";

// Přehled cyklů programu pro školy (stejné údaje jako leták pro ředitele).
export default function SchoolProgramPreview() {
  const total = SCHOOL_YEAR_PROGRAM.reduce((sum, item) => sum + item.count, 0);

  return (
    <section aria-labelledby="program-skoly" className="rounded-[26px] border border-slate-200 bg-[#f3f7fb] p-5 sm:p-8">
      <div className="max-w-4xl">
        <div>
          <p className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-brand">
            <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
            </span>
            Živé workshopy s odborníky přímo ve vaší třídě
          </p>
          <h2 id="program-skoly" className="mt-3 text-[clamp(32px,4vw,48px)] font-[950] leading-[1.04] tracking-[-0.045em] text-navy-900">
            {total} živých interaktivních vysílání s&nbsp;odborníky celý školní rok
          </h2>
        </div>
        <p className="mt-5 text-base leading-relaxed text-slate-700 sm:text-lg">
          Žádné pasivní sledování obrazovky. Odborník se živě připojí do vaší
          třídy, žáci se ho ptají, plní úkoly během vysílání a výsledky
          zpracují v&nbsp;pracovním listu. Hodinu vede váš učitel, my zajistíme
          hosta, živý přenos i&nbsp;pracovní list.
        </p>
      </div>

      <ul className="mt-6 flex flex-wrap gap-2 text-sm font-bold text-navy-900">
        {[
          "Odborník naživo ve třídě",
          "Děti se ptají a samy pracují",
          "Pracovní list ke každé hodině",
          "Zhruba 40 minut, jedna vyučovací hodina",
          "Záznam v archivu",
        ].map((label) => (
          <li key={label} className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5">
            {label}
          </li>
        ))}
      </ul>

      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="hidden grid-cols-[1.25fr_0.8fr_1.3fr_0.45fr] gap-4 border-b border-slate-200 bg-slate-50 px-5 py-3 text-[11px] font-black uppercase tracking-widest text-slate-500 md:grid">
          <span>Cyklus</span>
          <span>Pro koho</span>
          <span>Kdo ho vede</span>
          <span className="text-right">Počet</span>
        </div>
        <ul>
          {SCHOOL_YEAR_PROGRAM.map((item) => (
            <li
              key={item.key}
              className="grid gap-1 border-b border-slate-100 px-5 py-4 last:border-b-0 md:grid-cols-[1.25fr_0.8fr_1.3fr_0.45fr] md:items-center md:gap-4"
            >
              <div>
                <strong className="text-[16px] text-navy-900">{item.title}</strong>
                <p className="mt-0.5 text-sm leading-snug text-slate-600">{item.text}</p>
              </div>
              <span className="text-sm font-bold text-slate-700">{item.grades}</span>
              <span className="text-sm text-slate-700">{item.who}</span>
              <span className="text-lg font-black text-brand md:text-right">{item.count}×</span>
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-5 text-sm leading-relaxed text-slate-700">
        <strong className="text-navy-900">V ceně navíc:</strong> Čtenářský klub Magnesia Litera, Tvořivé dílny a Science ON.
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Button href="/vyzkouseni-zdarma">
          Vyzkoušet jednu hodinu zdarma
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
        <Link href="/skoly" className="inline-flex h-12 items-center px-2 text-sm font-black text-brand underline-offset-4 hover:underline">
          Celá nabídka pro školy
        </Link>
      </div>
    </section>
  );
}
