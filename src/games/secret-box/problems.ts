/**
 * مسائل «صندوق الكنز السري» (الصف الرابع):
 *  - ضرب عدد من منزلتين × عدد من منزلة واحدة
 *  - قسمة عدد من منزلتين ÷ عدد من منزلة واحدة (قسمة تامة)
 * ملف مشترك بين اللعبة وغرف التحدي (لا يعتمد على المتصفح ولا الخادم).
 */
export type Problem = {
  kind: "mul" | "div";
  /** المضروب/المقسوم (منزلتان) */
  a: number;
  /** المضروب فيه/المقسوم عليه (منزلة واحدة) */
  b: number;
  answer: number;
};

const ri = (lo: number, hi: number) => lo + Math.floor(Math.random() * (hi - lo + 1));

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function makeMul(): Problem {
  const a = ri(12, 99);
  const b = ri(2, 9);
  return { kind: "mul", a, b, answer: a * b };
}

export function makeDiv(): Problem {
  const b = ri(2, 9);
  const lo = Math.max(2, Math.ceil(10 / b));
  const hi = Math.floor(99 / b);
  const q = ri(lo, hi);
  return { kind: "div", a: q * b, b, answer: q };
}

/** ست مسائل: ثلاث ضرب وثلاث قسمة بترتيب عشوائي وبلا تكرار */
export function makeSix(): Problem[] {
  const out: Problem[] = [];
  const seen = new Set<string>();
  for (const kind of shuffle(["mul", "mul", "mul", "div", "div", "div"] as const)) {
    for (let guard = 0; guard < 30; guard++) {
      const p = kind === "mul" ? makeMul() : makeDiv();
      const key = `${p.kind}${p.a}x${p.b}`;
      if (!seen.has(key)) {
        seen.add(key);
        out.push(p);
        break;
      }
    }
  }
  return out;
}

/** الرقم السري: ستة أرقام عشوائية */
export function makeCode(): number[] {
  return Array.from({ length: 6 }, () => ri(0, 9));
}

/** نص المسألة في سطر واحد */
export function problemText(p: Problem) {
  return p.kind === "mul" ? `${p.a} × ${p.b}` : `${p.a} ÷ ${p.b}`;
}

export type Step = { label: string; eq: string };

/** شرح الحل خطوة بخطوة (يظهر بعد كل إجابة لتوضيح الآلية) */
export function solutionSteps(p: Problem): Step[] {
  const t = Math.floor(p.a / 10);
  const o = p.a % 10;
  if (p.kind === "mul") {
    return [
      { label: "نضرب الآحاد", eq: `${o} × ${p.b} = ${o * p.b}` },
      { label: `نضرب العشرات (${t} عشرات)`, eq: `${t * 10} × ${p.b} = ${t * p.b * 10}` },
      { label: "نجمع الناتجين", eq: `${o * p.b} + ${t * p.b * 10} = ${p.answer}` },
    ];
  }
  if (t < p.b) {
    return [
      { label: `العشرات (${t}) أصغر من ${p.b}، فنأخذ العدد كاملاً`, eq: `${p.a} ÷ ${p.b} = ${p.answer}` },
    ];
  }
  const q1 = Math.floor(t / p.b);
  const r1 = t - q1 * p.b;
  const rest = r1 * 10 + o;
  const q2 = rest / p.b;
  return [
    { label: `نقسم العشرات${r1 ? ` (والباقي ${r1})` : ""}`, eq: `${t} ÷ ${p.b} = ${q1}` },
    { label: `ننزل الآحاد (${o}) فيصبح العدد`, eq: `${rest}` },
    { label: "نقسم", eq: `${rest} ÷ ${p.b} = ${q2}` },
    { label: "ناتج القسمة", eq: `${q1}${q2} = ${p.answer}` },
  ];
}
