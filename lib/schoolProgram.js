// Program pro školy od ledna 2027 – jediné místo s cykly, ročníky a počty vysílání.
// Stejné údaje používá stránka /skoly, přepínač ročníků i formulář zkušební hodiny.

export const SCHOOL_YEAR_PROGRAM = [
  {
    key: "wellbeing",
    title: "Wellbeing naživo",
    who: "Kristýna Sekaninová, odborná garantka Mgr. Marcela Belicová",
    grades: "2. stupeň",
    gradeFrom: 6,
    gradeTo: 9,
    count: 10,
    text: "10 navazujících témat: vztahy, emoce, sebevědomí, život online",
  },
  {
    key: "finance",
    title: "Finanční gramotnost",
    who: "Krystyna Pyszková a Money Monsters",
    grades: "3.–5. ročník",
    gradeFrom: 3,
    gradeTo: 5,
    count: 5,
    text: "úkoly s penězi z běžného života",
  },
  {
    key: "ai",
    title: "Kritické myšlení a AI",
    who: "Michal Špitálník",
    grades: "6.–9. ročník",
    gradeFrom: 6,
    gradeTo: 9,
    count: 4,
    text: "jak funguje umělá inteligence a jak ověřovat informace",
  },
  {
    key: "zoo",
    title: "Zoo Praha naživo",
    who: "chovatelé Zoo Praha",
    grades: "1. stupeň",
    gradeFrom: 1,
    gradeTo: 5,
    count: 4,
    text: "pozorování zvířat přímo z výběhů a otázky chovatelům",
  },
  {
    key: "english",
    title: "Angličtina naživo",
    who: "hosté ze zahraničí",
    grades: "5.–9. ročník",
    gradeFrom: 5,
    gradeTo: 9,
    count: 4,
    text: "angličtina v rozhovoru se skutečným hostem",
  },
  {
    key: "career",
    title: "Kariérní poradenství",
    who: "Karolína Kopincová",
    grades: "7.–9. ročník",
    gradeFrom: 7,
    gradeTo: 9,
    count: 5,
    text: "živě představuje jednotlivá povolání, děti se ptají",
  },
];

export const SCHOOL_GRADES = [1, 2, 3, 4, 5, 6, 7, 8, 9];

export function normalizeGrade(value) {
  const grade = Number.parseInt(String(value ?? "").trim(), 10);
  return SCHOOL_GRADES.includes(grade) ? grade : null;
}

export function programForGrade(value) {
  const grade = normalizeGrade(value);
  if (!grade) return { grade: null, cycles: [], total: 0 };
  const cycles = SCHOOL_YEAR_PROGRAM.filter(
    (item) => grade >= item.gradeFrom && grade <= item.gradeTo
  );
  return {
    grade,
    cycles,
    total: cycles.reduce((sum, item) => sum + item.count, 0),
  };
}

export function broadcastCountLabel(count) {
  const n = Number(count) || 0;
  if (n === 1) return "1 živé vysílání";
  if (n >= 2 && n <= 4) return `${n} živá vysílání`;
  return `${n} živých vysílání`;
}
