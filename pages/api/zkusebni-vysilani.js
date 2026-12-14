import { createClient } from "@supabase/supabase-js";
import { sendRegistrationEmail } from "../../lib/server/registrationEmailProvider";
import { consumePublicRateLimit } from "../../lib/server/publicRateLimit";
import { normalizeGrade, programForGrade } from "../../lib/schoolProgram";

// Žádost učitele o vyzkoušení jednoho živého vysílání zdarma.
// Tabulka leads povoluje jen pevné typy, proto se ukládá jako "demo"
// a od ostatních poptávek ji odlišuje source_path "/vyzkouseni-zdarma".

export const TRIAL_LEAD_TYPE = "demo";
export const TRIAL_SOURCE_PATH = "/vyzkouseni-zdarma";
const DEFAULT_TRIAL_RECIPIENT = "zuzana.novotna@archimedeslive.com";
const DUPLICATE_WINDOW_DAYS = 30;
// Dočasná kopie upozornění Antonínovi po dobu Zuzaniny dovolené, končí sama 1. 1. 2027.
const TEMPORARY_COPY_RECIPIENT = "antonin.koplik@eduvision.cz";
const TEMPORARY_COPY_UNTIL = Date.parse("2027-01-01T00:00:00+01:00");

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false } }
);

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || "").trim());
}

function within(value, max) {
  return String(value || "").replace(/\s+/g, " ").trim().slice(0, max);
}

function trialRecipients(now = Date.now()) {
  const configured = String(process.env.TRIAL_NOTIFY_TO || DEFAULT_TRIAL_RECIPIENT)
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(isValidEmail);
  const team = String(process.env.MAIL_TO || "").trim().toLowerCase();
  const all = isValidEmail(team) ? [...configured, team] : configured;
  if (now < TEMPORARY_COPY_UNTIL) all.push(TEMPORARY_COPY_RECIPIENT);
  return [...new Set(all)];
}

async function findRecentDuplicate(email) {
  const since = new Date(Date.now() - DUPLICATE_WINDOW_DAYS * 24 * 60 * 60 * 1000).toISOString();
  const { data, error } = await supabase
    .from("leads")
    .select("id")
    .eq("type", TRIAL_LEAD_TYPE)
    .eq("source_path", TRIAL_SOURCE_PATH)
    .eq("email", email)
    .gte("created_at", since)
    .limit(1);
  if (error) {
    console.error("trial duplicate check failed", { code: error.code || "unknown" });
    return null;
  }
  return data?.[0] || null;
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const allowed = await consumePublicRateLimit({
      supabaseAdmin: supabase,
      req,
      route: "trial-broadcast",
      limit: 10,
      windowSeconds: 60 * 60,
    });
    if (!allowed) {
      res.setHeader("Retry-After", "3600");
      return res.status(429).json({
        error: "Bylo odesláno příliš mnoho žádostí. Zkuste to prosím později.",
      });
    }

    const { school, town, name, email, grade, phone, message, company } = req.body || {};

    if (company) {
      return res.status(200).json({ ok: true, message: "Žádost byla odeslána." });
    }

    const cleanSchool = within(school, 180);
    const cleanTown = within(town, 120);
    const cleanName = within(name, 120);
    const cleanEmail = within(email, 254).toLowerCase();
    const cleanGrade = normalizeGrade(grade);
    const cleanPhone = within(phone, 40);
    const cleanMessage = String(message || "").trim().slice(0, 2000);

    if (cleanSchool.length < 2) return res.status(400).json({ error: "Vyplňte název školy." });
    if (cleanTown.length < 2) return res.status(400).json({ error: "Vyplňte obec." });
    if (cleanName.length < 2) return res.status(400).json({ error: "Vyplňte jméno a příjmení." });
    if (!isValidEmail(cleanEmail)) return res.status(400).json({ error: "Vyplňte platný e-mail." });
    if (!cleanGrade) return res.status(400).json({ error: "Vyberte ročník." });

    const duplicate = await findRecentDuplicate(cleanEmail);
    if (duplicate) {
      return res.status(200).json({
        ok: true,
        duplicate: true,
        message: "Vaši žádost už evidujeme. Ozveme se vám s termínem.",
      });
    }

    const { cycles, total } = programForGrade(cleanGrade);
    const programLine = cycles.length
      ? `${cycles.map((item) => `${item.title} ${item.count}×`).join(", ")} (celkem ${total})`
      : "-";
    const createdAt = new Date().toISOString();
    const organization = `${cleanSchool}, ${cleanTown}`;
    const note = [
      "Žádost o vyzkoušení jednoho živého vysílání zdarma.",
      `Ročník: ${cleanGrade}.`,
      `Vhodné cykly pro ročník: ${programLine}`,
      "",
      "Poznámka učitele:",
      cleanMessage || "-",
      "",
      "Zdroj: web archimedeslive.com/vyzkouseni-zdarma",
    ].join("\n");

    const { data, error } = await supabase
      .from("leads")
      .insert([
        {
          created_at: createdAt,
          type: TRIAL_LEAD_TYPE,
          organization,
          contact_name: cleanName,
          email: cleanEmail,
          phone: cleanPhone || null,
          note,
          source_path: TRIAL_SOURCE_PATH,
          status: "new",
        },
      ])
      .select("id")
      .single();

    if (error) {
      console.error("trial lead insert failed", { code: error.code || "unknown" });
      return res.status(500).json({ error: "Žádost se nepodařilo uložit. Zkuste to prosím znovu." });
    }

    let teamNotified = false;
    for (const [index, recipient] of trialRecipients().entries()) {
      try {
        await sendRegistrationEmail({
          to: recipient,
          replyTo: cleanEmail,
          subject: `Zkušební vysílání zdarma – ${cleanSchool} (${cleanGrade}. ročník)`,
          text: [
            "Učitel žádá o vyzkoušení jednoho živého vysílání zdarma.",
            "",
            `Škola: ${cleanSchool}`,
            `Obec: ${cleanTown}`,
            `Učitel: ${cleanName}`,
            `E-mail: ${cleanEmail}`,
            `Telefon: ${cleanPhone || "-"}`,
            `Ročník: ${cleanGrade}.`,
            `Vhodné cykly: ${programLine}`,
            "",
            "Poznámka:",
            cleanMessage || "-",
            "",
            "Prosím ozvěte se učiteli s nejbližším vhodným termínem a pokyny k připojení.",
            `Žádost najdete v portálu v Poptávkách (ID ${data.id}).`,
          ].join("\n"),
          idempotencyKey: `trial-broadcast:${data.id}:team-${index}`,
        });
        teamNotified = true;
      } catch (emailError) {
        console.error("trial team email failed", {
          leadId: data.id,
          code: emailError?.code || "unknown",
        });
      }
    }

    let confirmationSent = false;
    try {
      await sendRegistrationEmail({
        to: cleanEmail,
        subject: "ARCHIMEDES Live – žádost o vyzkoušení vysílání zdarma",
        text: [
          "Dobrý den,",
          "",
          "děkujeme za zájem vyzkoušet jedno živé vysílání ARCHIMEDES Live se svou třídou.",
          `Žádost pro ${cleanGrade}. ročník (${cleanSchool}, ${cleanTown}) jsme přijali.`,
          "",
          "Do několika pracovních dnů se vám ozve Zuzana Novotná s nejbližším vhodným termínem a pokyny k připojení.",
          "Vyzkoušení je zdarma a nezavazuje vás k objednávce.",
          "",
          "Pokud máte otázky, odpovězte na tento e-mail nebo volejte +420 737 333 879.",
          "",
          "Tým ARCHIMEDES Live",
          "www.archimedeslive.com",
        ].join("\n"),
        replyTo: DEFAULT_TRIAL_RECIPIENT,
        idempotencyKey: `trial-broadcast:${data.id}:teacher`,
      });
      confirmationSent = true;
    } catch (emailError) {
      console.error("trial confirmation email failed", {
        leadId: data.id,
        code: emailError?.code || "unknown",
      });
    }

    return res.status(200).json({
      ok: true,
      teamNotified,
      confirmationSent,
      message: "Žádost byla odeslána.",
    });
  } catch (err) {
    console.error("trial broadcast API error", { message: err?.message || "unknown" });
    return res.status(500).json({ error: "Serverová chyba." });
  }
}
