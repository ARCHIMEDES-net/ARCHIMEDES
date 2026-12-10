import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import Link from "next/link";
import Footer from "../components/Footer";
import { Badge } from "../components/ui/badge";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { Select } from "../components/ui/select";
import { Label } from "../components/ui/label";
import { Alert } from "../components/ui/alert";
import { LEGAL_DOCUMENT_VERSION } from "../lib/legalDocuments";
import { isSchoolCustomer, licensePlansFor } from "../lib/pricing";

import { trackConversion } from "../lib/conversionAnalytics";

const EMPTY_FORM = {
  type: "",
  licensePlan: "paid_monthly",
  termsAccepted: false,
  name: "",
  role: "",
  email: "",
  phone: "",
  organization: "",
  address: "",
  population: "",
  legalIdentifier: "",
  message: "",
  company: "",
};

const CUSTOMER_TYPES = {
  obec: {
    label: "Obec",
    organizationLabel: "Název obce",
    organizationPlaceholder: "Např. Obec Křenov",
    addressLabel: "Adresa obecního úřadu",
    successLabel: "obec",
  },
  skola: {
    label: "Škola",
    organizationLabel: "Název školy",
    organizationPlaceholder: "Oficiální název školy",
    addressLabel: "Adresa školy",
    successLabel: "školu",
  },
  spolek: {
    label: "Spolek",
    organizationLabel: "Název spolku",
    organizationPlaceholder: "Oficiální název spolku",
    addressLabel: "Sídlo spolku",
    successLabel: "spolek",
  },
};

export default function ZadostPage() {
  const router = useRouter();
  const started = useRef(false);
  useEffect(() => { trackConversion("platform_order_view"); }, []);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const customerType = CUSTOMER_TYPES[form.type] || null;

  useEffect(() => {
    if (!router.isReady || !router.query.type) return;
    const requestedType = String(router.query.type).toLowerCase();
    if (CUSTOMER_TYPES[requestedType]) {
      setForm((current) => ({ ...current, type: requestedType }));
    }
  }, [router.isReady, router.query.type]);

  function updateField(event) {
    if (!started.current && event.target.name !== "company") {
      started.current = true;
      trackConversion("platform_order_start");
    }
    const { name, value } = event.target;
    setForm((current) => {
      const next = { ...current, [name]: value };
      if (name === "type" && !licensePlansFor(value)[next.licensePlan]) {
        next.licensePlan = isSchoolCustomer(value) ? "paid_annual" : "paid_monthly";
      }
      return next;
    });
  }

  async function submitForm(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const payload = {
        type: form.type,
        licensePlan: form.licensePlan,
        termsAccepted: form.termsAccepted,
        name: form.name.trim(),
        role: form.role.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        organization: form.organization.trim(),
        address: form.address.trim(),
        population: form.population.trim(),
        legalIdentifier: form.legalIdentifier.trim(),
        message: form.message.trim(),
        company: form.company,
        testRunId: router.query.testRun
          ? String(router.query.testRun).trim()
          : null,
      };

      if (!CUSTOMER_TYPES[payload.type]) throw new Error("Vyberte prosím, koho chcete zapojit.");
      if (!licensePlansFor(payload.type)[payload.licensePlan]) {
        throw new Error("Vyberte prosím variantu licence.");
      }
      if (payload.licensePlan === "classroom_free_12m" && !["obec", "skola"].includes(payload.type)) {
        throw new Error("Bezplatný první rok je určen obcím a samostatným školám s učebnou ARCHIMEDES.");
      }
      if (!payload.termsAccepted) {
        throw new Error("Pro odeslání objednávky přijměte VOP a DPA.");
      }
      if (!payload.name) throw new Error("Vyplňte prosím jméno a příjmení.");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
        throw new Error("Zadejte prosím platný e-mail.");
      }
      if (!payload.organization) throw new Error(`Vyplňte prosím ${CUSTOMER_TYPES[payload.type].organizationLabel.toLowerCase()}.`);
      if (!payload.address) throw new Error(`Vyplňte prosím ${CUSTOMER_TYPES[payload.type].addressLabel.toLowerCase()}.`);
      if (!payload.phone) throw new Error("Vyplňte prosím telefon.");
      if (payload.phone.length < 6) throw new Error("Telefon je příliš krátký.");

      const response = await fetch("/api/zadost-o-pristup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Žádost se nepodařilo odeslat.");

      setMessage(
        result.emailSent === false
          ? `Děkujeme. Objednávku jsme zaznamenali. Smlouva zatím nevznikla.\n\nPo ověření objednávky Vám zašleme její písemné přijetí. Potvrzovací e-mail se nyní nepodařilo odeslat, ale objednávka je bezpečně uložená — ozveme se Vám i tak.`
          : `Děkujeme. Objednávku jsme zaznamenali. Smlouva zatím nevznikla.\n\nPo ověření ${CUSTOMER_TYPES[payload.type].successLabel} a oprávnění objednatele Vám zašleme písemné přijetí objednávky.`
      );
      setSubmitted(true);
      trackConversion("platform_order_success", { type: payload.type, plan: payload.licensePlan });
      setForm(EMPTY_FORM);
    } catch (submitError) {
      trackConversion("platform_order_error");
      setError(submitError.message || "Žádost se nepodařilo odeslat.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Head>
        <title>Zapojit obec, školu nebo spolek | ARCHIMEDES Live</title>
        <meta
          name="description"
          content="Objednejte program ARCHIMEDES Live pro obec, školu nebo spolek. Obec a spolek 1 990 Kč bez DPH měsíčně, samostatná škola 12 000 Kč včetně DPH za rok."
        />
      </Head>
      <main className="mx-auto max-w-[760px] px-4 py-10">
        <Card className="p-5 sm:p-7">
          <Badge variant="outline">{submitted ? "Odesláno" : "Objednávka programu"}</Badge>

          {!submitted ? (
            <>
              <h1 className="mt-4 text-[34px] font-[950] leading-[1.12] tracking-[-0.03em] text-navy-900">
                Chci zapojit obec, školu nebo spolek
              </h1>
              <p className="mb-5 mt-3 text-[17px] leading-relaxed text-muted">
                Pro obec a spolek stojí program 1 990 Kč bez DPH měsíčně (objednávka
                na 12 měsíců, celkem 23 880 Kč bez DPH). Měsíční fakturace nemění délku objednávky. Platbu lze fakturovat měsíčně nebo za všech 12
                měsíců najednou. Samostatná škola platí 12 000 Kč včetně DPH za 12
                měsíců. Smlouva vznikne až písemným přijetím objednávky
                společností EduVision po jejím ověření.
              </p>

              <p className="mb-5 text-sm leading-relaxed text-slate-600">Chcete nejprve probrat možnosti? <Link href="/nezavazne-zapojeni" className="font-bold text-brand underline">Poslat nezávaznou poptávku</Link>.</p>

              {error ? <Alert variant="error" className="mb-4">Chyba: {error}</Alert> : null}

              <form onSubmit={submitForm} className="grid gap-4">
                <input
                  type="text"
                  name="company"
                  value={form.company}
                  onChange={updateField}
                  autoComplete="off"
                  tabIndex={-1}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-[-9999px] h-0 w-0 opacity-0"
                />

                <div>
                  <Label htmlFor="type">Koho chcete zapojit?*</Label>
                  <Select id="type" name="type" required value={form.type} onChange={updateField}>
                    <option value="">Vyberte</option>
                    <option value="obec">Obec</option>
                    <option value="skola">Školu</option>
                    <option value="spolek">Spolek</option>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="licensePlan">Varianta licence*</Label>
                  <Select id="licensePlan" name="licensePlan" required value={form.licensePlan} onChange={updateField}>
                    {Object.entries(licensePlansFor(form.type))
                      .filter(([plan]) => plan !== "classroom_free_12m" || ["obec", "skola"].includes(form.type))
                      .map(([plan, label]) => (
                        <option key={plan} value={plan}>
                          {label}
                        </option>
                      ))}
                  </Select>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="name">Jméno a příjmení*</Label>
                    <Input id="name" name="name" autoComplete="name" required value={form.name} onChange={updateField} />
                  </div>

                  <div>
                    <Label htmlFor="role">Funkce (volitelně)</Label>
                    <Select id="role" name="role" value={form.role} onChange={updateField}>
                      <option value="">Vyberte</option>
                      <option value="starosta">Starosta/starostka</option>
                      <option value="mistostarosta">Místostarosta/místostarostka</option>
                      <option value="zamestnanec-uradu">Zaměstnanec obecního úřadu</option>
                      <option value="vedeni-skoly">Ředitel/ředitelka nebo vedení školy</option>
                      <option value="ucitel">Učitel/učitelka</option>
                      <option value="zastupce-spolku">Zástupce spolku</option>
                      <option value="jine">Jiné</option>
                    </Select>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="email">E-mail*</Label>
                    <Input type="email" id="email" name="email" autoComplete="email" required value={form.email} onChange={updateField} />
                  </div>

                  <div>
                    <Label htmlFor="phone">Telefon*</Label>
                    <Input type="tel" id="phone" name="phone" autoComplete="tel" inputMode="tel" required value={form.phone} onChange={updateField} />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-[1.35fr_0.65fr]">
                  <div>
                    <Label htmlFor="organization">{customerType?.organizationLabel || "Název subjektu"}*</Label>
                    <Input id="organization" name="organization" autoComplete="organization" required value={form.organization} onChange={updateField} placeholder={customerType?.organizationPlaceholder || "Oficiální název"} />
                  </div>

                  <div>
                    <Label htmlFor="legalIdentifier">IČO (volitelně)</Label>
                    <Input id="legalIdentifier" name="legalIdentifier" inputMode="numeric" value={form.legalIdentifier} onChange={updateField} placeholder="8 číslic" />
                  </div>
                </div>

                {form.type === "obec" ? (
                  <div>
                    <Label htmlFor="population">Počet obyvatel (volitelně)</Label>
                    <Input id="population" name="population" inputMode="numeric" value={form.population} onChange={updateField} />
                  </div>
                ) : null}

                <div>
                  <Label htmlFor="address">{customerType?.addressLabel || "Adresa sídla"}*</Label>
                  <Input id="address" name="address" autoComplete="street-address" required value={form.address} onChange={updateField} placeholder="Ulice, číslo popisné, obec, PSČ" />
                </div>

                {form.type === "skola" || form.type === "spolek" ? (
                  <p className="text-xs leading-relaxed text-slate-500">
                    Pokud subjekt nemá vlastní fakturační údaje, uveďte prosím
                    jeho zřizovatele nebo provozovatele do zprávy.
                  </p>
                ) : null}

                <div>
                  <Label htmlFor="message">Zpráva (volitelně)</Label>
                  <Textarea id="message" name="message" rows={5} value={form.message} onChange={updateField} placeholder="Můžete doplnit cokoli, co nám pomůže žádost zpracovat." />
                </div>

                <label className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <input
                    type="checkbox"
                    name="termsAccepted"
                    checked={form.termsAccepted}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        termsAccepted: event.target.checked,
                      }))
                    }
                    className="mt-1 h-4 w-4"
                  />
                  <span className="text-sm leading-relaxed text-slate-700">
                    Přijímám{" "}
                    <Link href="/vop" className="font-bold underline underline-offset-2">
                      VOP
                    </Link>{" "}
                    (verze {LEGAL_DOCUMENT_VERSION}) a{" "}
                    <Link href="/dpa" className="font-bold underline underline-offset-2">
                      DPA
                    </Link>{" "}
                    (verze {LEGAL_DOCUMENT_VERSION}) a potvrzuji, že jsem se
                    seznámil/a s{" "}
                    <Link href="/ochrana-osobnich-udaju" className="font-bold underline underline-offset-2">
                      informacemi o zpracování osobních údajů
                    </Link>.
                  </span>
                </label>

                <p className="rounded-2xl border border-blue-200 bg-blue-50 p-4 text-sm leading-relaxed text-slate-700">
                  Odesláním činíte závaznou objednávku. Automatické potvrzení o
                  jejím doručení není přijetím objednávky a samo o sobě smlouvu
                  neuzavírá.
                </p>

                <div className="mt-1 flex flex-wrap gap-2.5">
                  <Button type="submit" disabled={saving} className="h-auto min-h-12 w-full whitespace-normal py-3 sm:w-auto">{saving ? "Odesílám..." : "Odeslat závaznou objednávku"}</Button>
                  <Button href="/" variant="secondary" className="w-full sm:w-auto">Zpět na hlavní stránku</Button>
                </div>

                <p className="text-xs leading-relaxed text-slate-500">
                  Kontaktní údaje použijeme pouze ke zpracování žádosti a navazující komunikaci. Podrobnosti najdete v {" "}
                  <Link href="/ochrana-osobnich-udaju" className="font-bold text-navy-900 underline underline-offset-2">zásadách ochrany osobních údajů</Link>.
                </p>
              </form>

              <p className="mt-5 text-sm leading-relaxed text-slate-500">
                Pokud už má vaše obec ARCHIMEDES Live aktivovaný, uveďte ji v
                žádosti. Centrální tým organizaci ověří, samostatně založí a
                bezpečně propojí s licencí obce.
              </p>
            </>
          ) : (
            <>
              <h1 className="mt-4 text-[34px] font-[950] leading-[1.12] tracking-[-0.03em] text-navy-900">Objednávku jsme přijali</h1>
              <Alert variant="success" className="mb-6 mt-5 whitespace-pre-line text-base">{message}</Alert>
              <div className="mb-7 grid gap-3 text-base leading-relaxed text-muted">
                <div><strong className="text-navy-900">Co bude následovat:</strong></div>
                <div>1. Objednávku a oprávnění objednatele zkontrolujeme.</div>
                <div>2. Písemně Vám potvrdíme její přijetí, cenu, fakturaci a datum zahájení; tím vznikne smlouva.</div>
                <div>3. Poté aktivujeme subjekt a kontaktní osoba obdrží přístup.</div>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Button href="/">Zpět na hlavní stránku</Button>
                <Button href="/login" variant="secondary">Přejít na přihlášení</Button>
              </div>
            </>
          )}
        </Card>
      </main>
      <Footer />
    </div>
  );
}
