import { useState } from "react";
import { SCHOOL_GRADES, broadcastCountLabel, programForGrade } from "../lib/schoolProgram";

// Přepínač ročníků 1.–9.: ukáže cykly a počet živých vysílání pro vybranou třídu.
export default function SchoolGradePicker({ initialGrade = 4 }) {
  const [grade, setGrade] = useState(initialGrade);
  const { cycles, total } = programForGrade(grade);

  return (
    <div className="mt-10 rounded-[24px] border border-slate-200 bg-[#f3f7fb] p-5 sm:p-7">
      <h3 className="text-xl font-black tracking-[-0.025em] text-navy-900">Co dostane vaše třída?</h3>
      <p className="mt-1 text-sm text-slate-600">Vyberte ročník a uvidíte cykly, které jsou pro něj určené.</p>
      <div role="radiogroup" aria-label="Ročník" className="mt-4 flex flex-wrap gap-2">
        {SCHOOL_GRADES.map((item) => {
          const active = item === grade;
          return (
            <button
              key={item}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setGrade(item)}
              className={
                "h-11 min-w-[64px] rounded-full border px-4 text-sm font-black transition-colors " +
                (active
                  ? "border-brand bg-brand text-white"
                  : "border-slate-300 bg-white text-navy-900 hover:border-brand")
              }
            >
              {item}. třída
            </button>
          );
        })}
      </div>
      <p className="mt-5 text-lg font-black text-navy-900" aria-live="polite">
        {grade}. třída: {broadcastCountLabel(total)} ročně
      </p>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {cycles.map((item) => (
          <li key={item.key} className="flex items-baseline justify-between gap-3 rounded-xl bg-white px-4 py-3">
            <span className="text-[15px] font-bold text-navy-900">{item.title}</span>
            <span className="text-sm font-black text-brand">{item.count}×</span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm leading-relaxed text-slate-600">
        K tomu doplňkové pořady pro celou školu: Čtenářský klub Magnesia Litera, Tvořivé dílny a Science ON.
      </p>
    </div>
  );
}
