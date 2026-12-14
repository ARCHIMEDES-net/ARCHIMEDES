import Head from "next/head";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Footer from "../components/Footer";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Select } from "../components/ui/select";
import { Textarea } from "../components/ui/textarea";
import { trackConversion } from "../lib/conversionAnalytics";
import { SCHOOL_GRADES, broadcastCountLabel, programForGrade } from "../lib/schoolProgram";

const EMPTY = { school: "", town: "", name: "", email: "", grade: "", phone: "", message: "", company: "" };

export default function TrialBroadcastPage() {
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const started = useRef(false);
  const lock = useRef(false);
  const feedback = useRef(null);

  useEffect(() => { trackConversion("trial_broadcast_view"); }, []);
  useEffect(() => { if (result || error) feedback.current?.focus(); }, [result, error]);

  const preview = programForGrade(form.grade);

  function change(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    if (!started.current && name !== "company") {
      started.current = true;
      trackConversion("trial_broadcast_start");
    }
  }

  async function submit(event) {
    event.preventDefault();
    if (lock.current) return;
    lock.current = true;
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/zkusebni-vysilani", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok || !payload.ok) {
        throw new Error(payload.error || "Žádost se nepodařilo odeslat. Zkuste to prosím znovu.");
      }
      setResult(payload);
      setForm(EMPTY);
      trackConversion("trial_broadcast_success");
    } catch (err) {
      setError(err.message || "Žádost se nepodařilo odeslat.");
      trackConversion("trial_broadcast_error");
    } finally {
      lock.current = false;
      setSaving(false);
    }
  }

  return (
    <>
      <Head>
        <title>Vyzkoušejte jednu hodinu zdarma | ARCHIMEDES Live</title>
        <meta
          name="description"
          content="Vyzkoušejte se svou třídou jedno živé interaktivní vysílání ARCHIMEDES Live zdarma. S pracovním listem, bez závazku k objednávce."
        />
      </Head>
      <main className="bg-slate-50 px-4 py-10 sm:py-16">
        <div className="mx-auto max-w-[720px] rounded-3xl border border-slate-200 bg-white p-5 sm:p-9">
          <p className="text-xs font-black uppercase tracking-widest text-brand">ARCHIMEDES Live · Vyzkoušení zdarma</p>
          {result ? (
            <div ref={feedback} tabIndex={-1} role="status" className="mt-5">
              <h1 className="text-3xl font-black text-navy-900">
                {result.duplicate ? "Vaši žádost už evidujeme." : "Děkujeme, žádost jsme přijali."}
              </h1>
              <p className="mt-4 leading-relaxed text-slate-700">
                Do několika pracovních dnů se vám ozve Zuzana Novotná s nejbližším vhodným termínem a pokyny
                k připojení. Vyzkoušení je zdarma a nezavazuje vás k objednávce.
              </p>
              <Button href="/skoly" className="mt-6">Zpět na program pro školy</Button>
            </div>
          ) : (
            <>
              <h1 className="mt-4 text-3xl font-black leading-tight text-navy-900 sm:text-4xl">
                Vyzkoušejte jednu hodinu se svou třídou zdarma
              </h1>
              <p className="mt-4 leading-relaxed text-slate-700">
                Připojíte třídu k jednomu živému vysílání: odborník naživo, otázky dětí, úkoly během vysílání
                a pracovní list. Vysílání trvá zhruba 40 minut. Ozveme se vám s nejbližším vhodným termínem
                pro váš ročník.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Vyzkoušení je zdarma a nevzniká tím objednávka ani závazek k platbě.
              </p>
              {error && (
                <p ref={feedback} tabIndex={-1} role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-red-800">
                  {error}
                </p>
              )}
              <form onSubmit={submit} className="mt-7 grid gap-5" aria-busy={saving}>
                <div hidden aria-hidden="true">
                  <input name="company" value={form.company} onChange={change} tabIndex={-1} autoComplete="off" />
                </div>
                <div>
                  <Label htmlFor="trial-school">Název školy *</Label>
                  <Input id="trial-school" name="school" autoComplete="organization" required minLength={2} maxLength={180} value={form.school} onChange={change} />
                </div>
                <div>
                  <Label htmlFor="trial-town">Obec *</Label>
                  <Input id="trial-town" name="town" autoComplete="address-level2" required minLength={2} maxLength={120} value={form.town} onChange={change} />
                </div>
                <div>
                  <Label htmlFor="trial-name">Jméno a příjmení učitele *</Label>
                  <Input id="trial-name" name="name" autoComplete="name" required minLength={2} maxLength={120} value={form.name} onChange={change} />
                </div>
                <div>
                  <Label htmlFor="trial-email">E-mail *</Label>
                  <Input id="trial-email" name="email" type="email" autoComplete="email" required maxLength={254} value={form.email} onChange={change} />
                </div>
                <div>
                  <Label htmlFor="trial-grade">Ročník *</Label>
                  <Select id="trial-grade" name="grade" required value={form.grade} onChange={change}>
                    <option value="">Vyberte ročník</option>
                    {SCHOOL_GRADES.map((grade) => (
                      <option key={grade} value={String(grade)}>{grade}. třída</option>
                    ))}
                  </Select>
                  {preview.total > 0 && (
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      Pro {preview.grade}. třídu připravujeme {broadcastCountLabel(preview.total)} ročně:{" "}
                      {preview.cycles.map((item) => item.title).join(", ")}.
                    </p>
                  )}
                </div>
                <div>
                  <Label htmlFor="trial-phone">Telefon (nepovinné)</Label>
                  <Input id="trial-phone" name="phone" type="tel" autoComplete="tel" maxLength={40} value={form.phone} onChange={change} />
                </div>
                <div>
                  <Label htmlFor="trial-message">Poznámka, například téma, které vás zajímá (nepovinné)</Label>
                  <Textarea id="trial-message" name="message" rows={3} maxLength={2000} value={form.message} onChange={change} />
                </div>
                <p className="text-sm leading-relaxed text-slate-600">
                  Údaje použijeme k domluvě zkušebního vysílání a navazující komunikaci.{" "}
                  <Link href="/ochrana-osobnich-udaju" className="font-bold underline">
                    Informace o zpracování osobních údajů
                  </Link>.
                </p>
                <Button type="submit" disabled={saving} className="h-auto min-h-12 whitespace-normal py-3 text-center">
                  {saving ? "Odesílám…" : "Chci vyzkoušet hodinu zdarma"}
                </Button>
              </form>
              <p className="mt-6 text-sm leading-relaxed text-slate-600">
                Už jste rozhodnutí?{" "}
                <Link href="/zadost?type=skola" className="font-bold text-brand underline">
                  Objednat program pro školu
                </Link>{" "}
                za 12 000 Kč včetně DPH na 12 měsíců.
              </p>
            </>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
