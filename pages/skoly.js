import Head from "next/head";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  BrainCircuit,
  BriefcaseBusiness,
  Check,
  FlaskConical,
  GraduationCap,
  HeartPulse,
  Languages,
  Palette,
  MonitorPlay,
  PawPrint,
  PiggyBank,
  Radio,
  School,
  Users,
} from "lucide-react";
import Footer from "../components/Footer";
import FaqSection, { createFaqStructuredData } from "../components/FaqSection";
import SectionEyebrow from "../components/home/SectionEyebrow";
import SchoolBroadcastGallery from "../components/SchoolBroadcastGallery";
import { Button } from "../components/ui/button";
import { serializeJsonLd } from "../lib/safeJsonLd";

const benefits = [
  {
    icon: Radio,
    title: "Živý host přímo ve třídě",
    text: "Žáci se setkají s odborníkem, autorem nebo člověkem z praxe a mohou se aktivně zapojit.",
  },
  {
    icon: MonitorPlay,
    title: "Snadné zapojení do výuky",
    text: "Učitel otevře pořad přímo z portálu. Není potřeba instalovat další složitý systém.",
  },
  {
    icon: BookOpen,
    title: "Materiály a záznamy",
    text: "Ke každému vysílání je připravený pracovní list. Pracovní list i záznam vysílání učitel najde v portálu.",
  },
];

const categories = [
  { icon: School, title: "1. stupeň ZŠ" },
  { icon: GraduationCap, title: "2. stupeň ZŠ" },
  { icon: HeartPulse, title: "Wellbeing" },
  { icon: PiggyBank, title: "Finanční gramotnost" },
  { icon: BrainCircuit, title: "Kritické myšlení a AI" },
  { icon: BriefcaseBusiness, title: "Kariérní poradenství" },
  { icon: Languages, title: "Angličtina naživo" },
  { icon: PawPrint, title: "Zoo Praha naživo" },
  { icon: FlaskConical, title: "Věda a objevy" },
  { icon: Palette, title: "Tvořivé dílny" },
];

const yearProgram = [
  { title: "Wellbeing naživo", who: "Kristýna Sekaninová, odborná garantka Mgr. Marcela Belicová", grades: "2. stupeň", count: "10×", text: "10 navazujících témat: vztahy, emoce, sebevědomí, život online" },
  { title: "Finanční gramotnost", who: "Krystyna Pyszková a Money Monsters", grades: "3.–5. ročník", count: "5×", text: "úkoly s penězi z běžného života" },
  { title: "Kritické myšlení a AI", who: "Michal Špitálník", grades: "6.–9. ročník", count: "4×", text: "jak funguje umělá inteligence a jak ověřovat informace" },
  { title: "Zoo Praha naživo", who: "chovatelé Zoo Praha", grades: "1. stupeň", count: "4×", text: "pozorování zvířat přímo z výběhů a otázky chovatelům" },
  { title: "Angličtina naživo", who: "hosté ze zahraničí", grades: "5.–9. ročník", count: "4×", text: "angličtina v rozhovoru se skutečným hostem" },
  { title: "Kariérní poradenství", who: "Karolína Kopincová", grades: "7.–9. ročník", count: "5×", text: "živě představuje jednotlivá povolání, děti se ptají" },
];

const steps = [
  {
    number: "01",
    title: "Škola si zvolí způsob zapojení",
    text: "Může využít program své aktivní partnerské obce, nebo si celý ARCHIMEDES Live objednat samostatně za 12 000 Kč včetně DPH na 12 měsíců.",
  },
  {
    number: "02",
    title: "Učitelé získají vlastní přístup",
    text: "Škola obdrží svůj přístupový kód. Jednotliví učitelé se připojí ke škole a ve svém profilu si vyberou témata, která je zajímají.",
  },
  {
    number: "03",
    title: "Na vhodný pořad přijde pozvánka",
    text: "Učitel najde vysílání v portálu a připojí třídu jedním kliknutím. Žáci se ptají hosta, plní úkoly během vysílání a pracují s pracovním listem.",
  },
];

const practicalFacts = [
  "program pro 1. i 2. stupeň základních škol",
  "přístup pro všechny zapojené učitele školy",
  "použití na počítači, projektoru nebo interaktivní tabuli",
  "pozvánky podle témat vybraných konkrétním učitelem",
  "pracovní list ke každému vysílání",
  "záznamy vysílání v neveřejném archivu pro pozdější použití",
];

const schoolFaqs = [
  {
    question: "Pro jaké ročníky je program ARCHIMEDES Live určen?",
    answer:
      "Program připravujeme pro 1. i 2. stupeň základních škol. U každého vysílání škola vidí doporučenou věkovou skupinu a téma, takže si učitel snadno vybere pořad vhodný pro svou třídu.",
  },
  {
    question: "Jak živé vysílání ve škole probíhá?",
    answer:
      "Učitel otevře pořad v portálu a promítne jej třídě na projektoru nebo interaktivní tabuli. Hodinu vede učitel, odborník se připojuje naživo. Žáci se ptají hosta, plní úkoly během vysílání a výsledky zpracují v pracovním listu. Nejde o pasivní sledování.",
  },
  {
    question: "Jaké technické vybavení škola potřebuje?",
    answer:
      "Stačí stabilní připojení k internetu, počítač a obrazovka, projektor nebo interaktivní tabule se zvukem. Není potřeba instalovat další složitý systém ani pořizovat speciální technické vybavení.",
  },
  {
    question: "Mohou učitelé využívat také archiv pořadů?",
    answer:
      "Ano. Záznam vysílání najdou přihlášení učitelé v neveřejném archivu. Pokud se třída nemůže připojit v termínu, pustí si záznam jindy a pracovní list použije stejně.",
  },
  {
    question: "Jsou k vysílání připravené pracovní listy?",
    answer:
      "Ano. Ke každému vysílání je připravený pracovní list, takže učitel má hotovou hodinu od úvodu po shrnutí. Najde jej u konkrétního vysílání v portálu.",
  },
  {
    question: "Je pro sledování programu nutná venkovní učebna ARCHIMEDES?",
    answer:
      "Není. ARCHIMEDES Live lze sledovat v běžné třídě, počítačové učebně nebo jiném prostoru školy. Venkovní učebna ARCHIMEDES je samostatná možnost, která rozšiřuje využití programu i komunitních aktivit.",
  },
  {
    question: "Jak se může škola do programu zapojit?",
    answer:
      "Škola se může zapojit pod aktivní partnerskou obcí ARCHIMEDES Live, nebo si celý program objednat samostatně. V obou případech získá vlastní přístupový kód pro své učitele a stejný obsah programu.",
  },
];

export default function SkolyPage() {
  return (
    <>
      <Head>
        <title>Živý program pro školy | ARCHIMEDES Live</title>
        <meta
          name="description"
          content="Živé hodiny s odborníky pro základní školy: wellbeing, finanční gramotnost, AI, angličtina, kariérní poradenství a Zoo Praha. Pracovní list ke každému vysílání."
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: serializeJsonLd(createFaqStructuredData(schoolFaqs)),
          }}
        />
      </Head>

      <main className="bg-white text-slate-900">
        <section className="overflow-hidden bg-[#edf5fb]">
          <div className="mx-auto grid min-h-[620px] max-w-[1280px] lg:grid-cols-[0.92fr_1.08fr]">
            <div className="flex items-center px-5 py-16 sm:px-10 lg:px-12 lg:py-20">
              <div className="max-w-[610px]">
                <SectionEyebrow>ARCHIMEDES Live pro školy</SectionEyebrow>
                <h1 className="text-[clamp(44px,6vw,72px)] font-[950] leading-[0.96] tracking-[-0.055em] text-navy-900">
                  Živé vstupy, které propojují výuku s reálným světem
                </h1>
                <p className="mt-6 max-w-[580px] text-lg leading-relaxed text-slate-700 sm:text-xl">
                  Přinášíme do tříd inspirativní hosty, odborníky a témata
                  z praxe. Žáci se mohou ptát, hledat souvislosti a lépe chápat,
                  proč se učí.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Button href="/program#vysilani">
                    Zobrazit aktuální program
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <Link
                    href="#zapojeni-skoly"
                    className="inline-flex h-12 items-center rounded-full border border-slate-300 bg-white px-5 text-sm font-black text-navy-900"
                  >
                    Jak zapojit školu
                  </Link>
                </div>
              </div>
            </div>

            <div className="relative min-h-[420px] lg:min-h-full">
              <Image
                src="/jak-funguje-trida.webp"
                alt="Žáci se s nadšením zapojují do programu ARCHIMEDES Live"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 54vw"
                className="object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#edf5fb]/45 via-transparent to-transparent lg:from-[#edf5fb]/60" />
            </div>
          </div>
        </section>

        <section className="border-b border-slate-200 bg-white">
          <div className="mx-auto grid max-w-[1180px] divide-y divide-slate-200 px-5 md:grid-cols-3 md:divide-x md:divide-y-0">
            {benefits.map((item) => {
              const Icon = item.icon;
              return (
                <article key={item.title} className="py-8 md:px-7 first:md:pl-0 last:md:pr-0">
                  <Icon className="h-6 w-6 text-brand" aria-hidden="true" />
                  <h2 className="mt-4 text-lg font-black text-navy-900">{item.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.text}</p>
                </article>
              );
            })}
          </div>
        </section>

        <section className="overflow-hidden bg-[#f3f7fb] py-12 sm:py-16">
          <div className="mx-auto grid max-w-[1180px] items-center gap-10 px-5 lg:grid-cols-[1fr_0.72fr] lg:gap-16">
            <div className="max-w-[650px]">
              <SectionEyebrow>Skutečný svět přímo ve třídě</SectionEyebrow>
              <h2 className="text-[clamp(36px,4.8vw,58px)] font-[950] leading-[0.98] tracking-[-0.05em] text-navy-900">
                Přineste dětem zážitky, na které se nezapomíná
              </h2>
              <p className="mt-6 max-w-[610px] text-lg leading-relaxed text-slate-700 sm:text-xl">
                Živé vstupy z míst, kam se běžně nedostanou. Skuteční odborníci,
                známé osobnosti a témata, která děti vtáhnou do děje.
              </p>
              <p className="mt-4 max-w-[590px] text-base leading-relaxed text-slate-600">
                Třída se připojí jednoduše přes obrazovku a může být u toho,
                když se příběhy, profese i učivo mění ve společný zážitek.
              </p>
            </div>

            <div className="flex justify-center lg:justify-end">
              <div className="w-full max-w-[340px] overflow-hidden rounded-[28px] border border-white/80 bg-navy-900 shadow-[0_28px_70px_rgba(15,42,70,0.22)]">
                <video
                  className="block h-auto w-full"
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  poster="/zir-video-poster.webp"
                  aria-label="Ukázka živého programu ARCHIMEDES pro školy"
                >
                  <source src="/zir-video.mp4" type="video/mp4" />
                </video>
              </div>
            </div>
          </div>
        </section>

        <section className="pb-8 pt-16 sm:pb-10 sm:pt-20">
          <div className="mx-auto max-w-[1180px] px-5">
            <div className="grid gap-8 lg:grid-cols-[0.72fr_1.28fr] lg:items-start">
              <div className="max-w-md lg:sticky lg:top-28">
                <SectionEyebrow>Programové oblasti</SectionEyebrow>
                <h2 className="text-[clamp(34px,4vw,50px)] font-[950] leading-[1.03] tracking-[-0.045em] text-navy-900">
                  Témata pro různé ročníky i potřeby školy
                </h2>
                <p className="mt-5 text-base leading-relaxed text-slate-600">
                  Každý učitel si v profilu označí oblasti, které ho zajímají.
                  Dostává tak pozvánky na pořady vhodné pro jeho žáky a výuku.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {categories.map((item) => {
                  const Icon = item.icon;
                  return (
                    <article
                      key={item.title}
                      className="flex min-h-[82px] items-center gap-4 rounded-[18px] border border-slate-200 bg-white px-5 py-4 shadow-[0_8px_24px_rgba(15,23,42,0.04)]"
                    >
                      <span className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-[#eaf1f8] text-brand">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <h3 className="text-base font-black text-navy-900">{item.title}</h3>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <section className="border-t border-slate-200 bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-[1180px] px-5">
            <SectionEyebrow>Program od ledna 2027</SectionEyebrow>
            <h2 className="max-w-3xl text-[clamp(34px,4vw,50px)] font-[950] leading-[1.03] tracking-[-0.045em] text-navy-900">
              32 živých vysílání ročně, ve kterých děti pracují
            </h2>
            <p className="mt-5 max-w-3xl text-base leading-relaxed text-slate-600">
              Každé vysílání trvá zhruba 40 minut a vejde se do jedné vyučovací hodiny: odborník naživo, otázky dětí,
              úkoly během vysílání a pracovní list. Hodinu vede učitel. Termíny
              znáte dopředu a pokud se třída nemůže připojit, pustí si záznam.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {yearProgram.map((item) => (
                <article key={item.title} className="rounded-[22px] border border-slate-200 bg-[#f8fbfd] p-6">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="text-lg font-black text-navy-900">{item.title}</h3>
                    <span className="text-sm font-black text-brand">{item.count}</span>
                  </div>
                  <p className="mt-1 text-sm font-bold text-slate-500">{item.grades}</p>
                  <p className="mt-3 text-[15px] leading-relaxed text-slate-700">{item.text}</p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-500">{item.who}</p>
                </article>
              ))}
            </div>
            <p className="mt-6 text-sm leading-relaxed text-slate-600">
              Navíc Čtenářský klub Magnesia Litera, Tvořivé dílny a Science ON.
              Pro 1. stupeň připravujeme Angličtinu pro nejmenší, Zeptej se
              vědce, Kam autobus nedojede a Bezpečně.
            </p>
          </div>
        </section>

        <SchoolBroadcastGallery />

        <section className="bg-[#f3f7fb] py-16 sm:py-20">
          <div className="mx-auto grid max-w-[1180px] gap-10 px-5 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[28px] bg-slate-200">
              <Image
                src="/jak-funguje-online.webp"
                alt="Odbornice se živě připojuje na obrazovku ve třídě"
                fill
                sizes="(max-width: 1024px) 100vw, 52vw"
                className="object-cover"
              />
            </div>
            <div>
              <SectionEyebrow>Jak vypadá živý vstup</SectionEyebrow>
              <h2 className="text-[clamp(34px,4vw,50px)] font-[950] leading-[1.03] tracking-[-0.045em] text-navy-900">
                Hotový formát, který učitel snadno zařadí do hodiny
              </h2>
              <p className="mt-5 text-base leading-relaxed text-slate-600">
                ARCHIMEDES připraví téma, hosta, moderaci, technické vysílání
                i pracovní list. Učitel vede hodinu se svou třídou a pokud se
                termín nehodí, může využít záznam.
              </p>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                Nejde jen o pasivní video. Hodnotou je živé setkání s člověkem,
                který tématu skutečně rozumí, a možnost reagovat přímo během
                vysílání.
              </p>
            </div>
          </div>
        </section>

        <section id="zapojeni-skoly" className="scroll-mt-24 py-16 sm:py-20">
          <div className="mx-auto max-w-[1180px] px-5">
            <div className="grid gap-10 lg:grid-cols-[0.78fr_1.22fr] lg:items-start">
              <div className="lg:sticky lg:top-28">
                <SectionEyebrow>Zapojení školy</SectionEyebrow>
                <h2 className="max-w-md text-[clamp(34px,4vw,50px)] font-[950] leading-[1.03] tracking-[-0.045em] text-navy-900">
                  Škola se může zapojit samostatně i prostřednictvím obce
                </h2>
                <p className="mt-5 max-w-md text-base leading-relaxed text-slate-600">
                  Pokud je obec zapojená, škola může využít její společný program.
                  Ve velkém městě, u soukromé školy nebo tam, kde obec zatím
                  zapojená není, si škola objedná stejný program sama.
                </p>
              </div>

              <div className="border-t border-slate-200">
                {steps.map((step) => (
                  <article key={step.number} className="grid gap-3 border-b border-slate-200 py-7 sm:grid-cols-[70px_1fr]">
                    <span className="text-sm font-black text-brand">{step.number}</span>
                    <div>
                      <h3 className="text-xl font-black tracking-[-0.025em] text-navy-900">{step.title}</h3>
                      <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-slate-600">{step.text}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <FaqSection
          title="Co školy nejčastěji potřebují vědět"
          intro="Praktické odpovědi pro vedení školy i učitele před zapojením do programu."
          items={schoolFaqs}
        />

        <section className="bg-navy-900 py-16 text-white sm:py-20">
          <div className="mx-auto grid max-w-[1180px] gap-9 px-5 lg:grid-cols-[1fr_0.9fr] lg:items-center">
            <div>
              <span className="text-xs font-black uppercase tracking-[0.18em] text-[#efbd58]">Co škola získá</span>
              <h2 className="mt-4 max-w-xl text-[clamp(34px,4vw,50px)] font-[950] leading-[1.03] tracking-[-0.045em]">
                Praktický program pro celou školu
              </h2>
              <ul className="mt-7 grid gap-3 sm:grid-cols-2">
                {practicalFacts.map((item) => (
                  <li key={item} className="flex gap-3 text-[15px] leading-relaxed text-white/78">
                    <Check className="mt-0.5 h-5 w-5 flex-none text-[#efbd58]" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-[28px] bg-white p-7 text-slate-900 sm:p-9">
              <Users className="h-7 w-7 text-brand" aria-hidden="true" />
              <h3 className="mt-4 text-2xl font-[950] tracking-[-0.035em] text-navy-900">
                Chcete zapojit svou školu?
              </h3>
              <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
                Celý program pro školu stojí 12 000 Kč včetně DPH za 12 měsíců.
                Pokud už je vaše obec v ARCHIMEDES Live aktivní,
                centrální tým může školu po ověření propojit s její licencí bez
                samostatného předplatného.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button href="/zadost?type=skola">
                  Chci program pro školu
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
                <span className="self-center text-sm leading-relaxed text-slate-500">
                  Škola zůstává samostatnou organizací s vlastními uživateli a daty.
                </span>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
