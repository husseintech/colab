import "server-only";
import type { RoomQuestion } from "@/db/schema";
import { GRADES } from "./site";
import { MARKET_WORDS, marketOptions } from "./market-words";
import { makeDiv, makeMul, problemText } from "@/games/secret-box/problems";

type Raw = [q: string, correct: string, ...wrong: string[]];

const ARABIC: Raw[] = [
  ["ما ضد كلمة «كبير»؟", "صغير", "طويل", "جميل", "قوي"],
  ["ما ضد كلمة «سعيد»؟", "حزين", "فرحان", "نشيط", "هادئ"],
  ["ما ضد كلمة «قريب»؟", "بعيد", "قصير", "سريع", "عميق"],
  ["ما جمع كلمة «كتاب»؟", "كتب", "كتابات", "كاتبون", "مكاتب"],
  ["ما جمع كلمة «مدرسة»؟", "مدارس", "مدرسات", "مدرّسون", "درس"],
  ["ما جمع كلمة «قلم»؟", "أقلام", "قلمات", "قلوم", "مقالم"],
  ["ما مفرد كلمة «رجال»؟", "رجل", "راجل", "رجلة", "مرجل"],
  ["ما مفرد كلمة «معلّمون»؟", "معلّم", "علم", "تعليم", "معلومة"],
  ["أيّ الكلمات مكتوبة كتابة صحيحة؟", "مدرسة", "مدرصة", "مدرسه", "مضرسة"],
  ["أيّ الكلمات مكتوبة كتابة صحيحة؟", "هذا", "هاذا", "هدا", "هذى"],
  ["أيّ الكلمات فعل ماضٍ؟", "كتبَ", "يكتبُ", "اكتبْ", "كتاب"],
  ["أيّ الكلمات اسم؟", "حديقة", "يلعبُ", "ذهبَ", "اجلسْ"],
  ["ما مرادف كلمة «جميل»؟", "حَسَن", "قبيح", "صغير", "ثقيل"],
  ["ما مرادف كلمة «شجاع»؟", "جريء", "جبان", "ضعيف", "بطيء"],
  ["أكمل الحرف الناقص: م _ رسة", "د", "ت", "ط", "ذ"],
  ["ما مثنى كلمة «طالب»؟", "طالبان", "طلاب", "طالبون", "طالبات"],
  ["ما جمع المذكر السالم من «معلّم»؟", "معلّمون", "معلّمات", "معالم", "معلّمان"],
  ["كلمة «في» تُعدّ:", "حرفاً", "اسماً", "فعلاً", "ضميراً"],
  ["أيّ الكلمات اسم إشارة؟", "هذا", "رجل", "يكتب", "على"],
  ["أيّ الكلمات ضمير؟", "أنتم", "كتاب", "جلس", "سريع"],
  ["ما نوع «ال» في كلمة «القمر»؟", "قمرية", "شمسية", "ساكنة", "مكسورة"],
  ["ما ضد كلمة «نهار»؟", "ليل", "صباح", "ظهر", "فجر"],
];

const SCIENCE: Raw[] = [
  ["ما الكوكب الأقرب إلى الشمس؟", "عطارد", "الزهرة", "المريخ", "الأرض"],
  ["كم عدد كواكب المجموعة الشمسية؟", "8", "7", "9", "10"],
  ["أيّ غاز نتنفسه ليبقى الجسم حياً؟", "الأكسجين", "الهيدروجين", "النيتروجين", "الهيليوم"],
  ["أيّ غاز تأخذه النباتات من الهواء لصنع غذائها؟", "ثاني أكسيد الكربون", "الأكسجين", "الأرجون", "النيون"],
  ["ما اسم العملية التي يصنع بها النبات غذاءه؟", "البناء الضوئي", "التبخّر", "الهضم", "التنفّس"],
  ["ما أكبر كواكب المجموعة الشمسية؟", "المشتري", "الأرض", "زحل", "المريخ"],
  ["ماذا يحدث للماء عند تجمّده؟", "يتحول إلى جليد", "يتحول إلى بخار", "يصبح غازاً", "يختفي"],
  ["كم عدد حواس الإنسان الرئيسة؟", "5", "3", "4", "6"],
  ["أيّ عضو يضخّ الدم في الجسم؟", "القلب", "الرئتان", "المعدة", "الكبد"],
  ["ما مصدر الضوء والحرارة الرئيس للأرض؟", "الشمس", "القمر", "النجوم", "الرياح"],
  ["أيّ هذه الحيوانات من الثدييات؟", "الدلفين", "سمكة القرش", "التمساح", "السلحفاة"],
  ["ما القوة التي تجذب الأجسام نحو الأرض؟", "الجاذبية", "المغناطيسية", "الاحتكاك", "الطفو"],
  ["أيّ المواد التالية موصلة للكهرباء؟", "النحاس", "الخشب", "البلاستيك", "المطاط"],
  ["عند أي درجة سيليزية يغلي الماء؟", "100", "50", "0", "212"],
  ["ما الجزء من النبات الذي يمتصّ الماء من التربة؟", "الجذر", "الورقة", "الزهرة", "الثمرة"],
  ["حول أيّ جسم يدور القمر؟", "الأرض", "الشمس", "المريخ", "المشتري"],
  ["أيّ هذه ليس من فصول السنة؟", "الصباح", "الشتاء", "الصيف", "الربيع"],
  ["كم لوناً في قوس قزح؟", "7", "5", "6", "8"],
  ["مم تتكوّن الغيوم؟", "بخار ماء متكاثف", "دخان", "غبار", "رمال"],
  ["ما الحيوان الذي يتنفس بالخياشيم؟", "السمكة", "القط", "العصفور", "الحصان"],
];

const VALUES: Raw[] = [
  ["ما معنى التعاون؟", "العمل مع الآخرين لتحقيق هدف مشترك", "أن أعمل وحدي دائماً", "أن أنتظر من يعمل عني", "أن أنافس لأفوز وحدي"],
  ["أكمل قوله تعالى: «وتعاونوا على البرّ و...»", "التقوى", "الإثم", "العدوان", "اللهو"],
  ["بمَ شبّه النبي ﷺ المؤمنين المتعاونين؟", "بالبنيان يشدّ بعضه بعضاً", "بالجبال", "بالأنهار", "بالنجوم"],
  ["ما معنى المثل «يد واحدة لا تصفّق»؟", "العمل الجماعي أقوى من الفردي", "التصفيق صعب", "اليد الواحدة كافية", "لا نحتاج أحداً"],
  ["زميلك نسي أدواته، فماذا تفعل؟", "أشاركه أدواتي", "أتجاهله", "أضحك عليه", "أخبر الجميع بنسيانه"],
  ["أيّ مما يلي مثال على التعاون؟", "طلاب يرتّبون الصف معاً", "طالب يخفي أدوات زميله", "طالب يغش في الامتحان", "طالب يرفض المساعدة دائماً"],
  ["من فوائد التعاون:", "إنجاز العمل بسرعة وإتقان", "زيادة الخلافات", "تأخير العمل", "الشعور بالوحدة"],
  ["اختلفتَ مع زميل في الفريق، فماذا تفعل؟", "نتحاور ونصل إلى حلّ مشترك", "أنسحب من الفريق", "أفرض رأيي بالقوة", "أقاطعه"],
  ["من صفات الطالب المتعاون:", "يحب مساعدة الآخرين", "الأنانية", "الكسل", "الغضب الدائم"],
  ["تنظيف ساحة المدرسة مسؤولية:", "الجميع", "المدير فقط", "عامل النظافة فقط", "طالب واحد"],
  ["في الفريق الناجح:", "يشارك كل عضو بدوره", "يعمل واحد ويتفرّج الباقون", "لا أحد يستمع للآخر", "يقرّر الأقوى وحده"],
  ["إذا تعثّر زميلك في فهم الدرس:", "أشرح له بلطف", "أسخر منه", "أبتعد عنه", "أخفي عنه المعلومة"],
];

const shuffle = <T,>(a: T[]) => {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
};

function fromRaw(r: Raw, subject: string): RoomQuestion {
  const [q, correct, ...wrong] = r;
  const options = shuffle([correct, ...wrong.slice(0, 3)]);
  return { q, options, answer: options.indexOf(correct), subject };
}

const ri = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));

function distractors(ans: number, n = 3) {
  const set = new Set<number>();
  const spread = Math.max(3, Math.round(Math.abs(ans) * 0.15));
  let guard = 0;
  while (set.size < n && guard++ < 50) {
    const d = ans + ri(-spread, spread);
    if (d !== ans && d >= 0) set.add(d);
  }
  let k = 1;
  while (set.size < n) set.add(ans + k++);
  return [...set];
}

function mathQ(gradeIdx: number): RoomQuestion {
  const band = gradeIdx <= 1 ? 1 : gradeIdx <= 3 ? 2 : gradeIdx <= 5 ? 3 : 4;
  let q = "";
  let ans = 0;
  if (band === 1) {
    if (Math.random() < 0.5) { const a = ri(1, 12), b = ri(1, 9); q = `${a} + ${b} = ؟`; ans = a + b; }
    else { const a = ri(8, 20), b = ri(1, a - 1); q = `${a} − ${b} = ؟`; ans = a - b; }
  } else if (band === 2) {
    const t = ri(0, 2);
    if (t === 0) { const a = ri(12, 90), b = ri(5, 60); q = `${a} + ${b} = ؟`; ans = a + b; }
    else if (t === 1) { const a = ri(30, 99), b = ri(5, a - 1); q = `${a} − ${b} = ؟`; ans = a - b; }
    else { const a = ri(2, 10), b = ri(2, 10); q = `${a} × ${b} = ؟`; ans = a * b; }
  } else if (band === 3) {
    const t = ri(0, 2);
    if (t === 0) { const a = ri(3, 12), b = ri(3, 12); q = `${a} × ${b} = ؟`; ans = a * b; }
    else if (t === 1) { const b = ri(2, 12), c = ri(2, 12); q = `${b * c} ÷ ${b} = ؟`; ans = c; }
    else { const a = ri(120, 650), b = ri(100, 300); q = `${a} + ${b} = ؟`; ans = a + b; }
  } else {
    const t = ri(0, 2);
    if (t === 0) { const p = [10, 20, 25, 50][ri(0, 3)], base = [40, 60, 80, 100, 200][ri(0, 4)]; q = `${p}% من ${base} = ؟`; ans = (p * base) / 100; }
    else if (t === 1) { const x = ri(2, 12), a = ri(2, 5), c = ri(1, 9); q = `إذا كانت ${a}س + ${c} = ${a * x + c}، فما قيمة س؟`; ans = x; }
    else { const a = ri(12, 25), b = ri(3, 9); q = `${a} × ${b} = ؟`; ans = a * b; }
  }
  const options = shuffle([ans, ...distractors(ans)]).map(String);
  return { q, options, answer: options.indexOf(String(ans)), subject: "math" };
}

/** سؤال إنجليزي بصورة: What is this؟ (درس At the Market) */
function englishQ(gradeIdx: number): RoomQuestion {
  const word = MARKET_WORDS[Math.floor(Math.random() * MARKET_WORDS.length)];
  const options = marketOptions(word, 4, gradeIdx >= 2).map((w) => w.en);
  return { q: "What is this? — ما اسم هذه الصورة؟", options, answer: options.indexOf(word.en), subject: "english", img: word.id };
}

/** سؤال ضرب (منزلتان × منزلة) أو قسمة (منزلتان ÷ منزلة) بخيارات تحاكي الأخطاء الشائعة */
function mulDivQ(): RoomQuestion {
  const p = Math.random() < 0.5 ? makeMul() : makeDiv();
  const set = new Set<number>();
  const near = [p.answer + 1, p.answer - 1, p.answer + 10, p.answer - 10, p.answer + 2, p.answer - 2, p.answer * 2];
  for (const d of shuffle(near)) {
    if (d > 0 && d !== p.answer && set.size < 3) set.add(d);
  }
  let k = 3;
  while (set.size < 3) set.add(p.answer + k++);
  const options = shuffle([p.answer, ...set]).map(String);
  return { q: `${problemText(p)} = ؟`, options, answer: options.indexOf(String(p.answer)), subject: "muldiv" };
}

/** يبني أسئلة الغرفة حسب المادة والصف (بلا تكرار قدر الإمكان) */
export function buildQuestions(subject: string, count: number, grade: string): RoomQuestion[] {
  const gi = Math.max(0, GRADES.indexOf(grade) >= 0 ? GRADES.indexOf(grade) : 3);
  const pools: Record<string, () => RoomQuestion[]> = {
    arabic: () => shuffle(ARABIC).map((r) => fromRaw(r, "arabic")),
    science: () => shuffle(SCIENCE).map((r) => fromRaw(r, "science")),
    values: () => shuffle(VALUES).map((r) => fromRaw(r, "values")),
    math: () => Array.from({ length: count }, () => mathQ(gi)),
    muldiv: () => Array.from({ length: count }, () => mulDivQ()),
    english: () => {
      const seen = new Set<string>();
      const out: RoomQuestion[] = [];
      for (let guard = 0; out.length < count && guard < count * 20; guard++) {
        const q = englishQ(gi);
        if (!seen.has(q.img!)) { seen.add(q.img!); out.push(q); }
      }
      return out;
    },
  };
  const fill = (key: string, n: number) => {
    const out: RoomQuestion[] = [];
    while (out.length < n) out.push(...pools[key]());
    return out.slice(0, n);
  };
  if (subject !== "mixed" && pools[subject]) return fill(subject, count);
  // منوّع: نوزّع على المواد بالتناوب
  const keys = shuffle(["math", "arabic", "science", "values", "english"]);
  const per: Record<string, RoomQuestion[]> = {};
  keys.forEach((k, i) => {
    const n = Math.floor(count / keys.length) + (i < count % keys.length ? 1 : 0);
    per[k] = fill(k, n);
  });
  const out: RoomQuestion[] = [];
  for (let i = 0; out.length < count; i++) keys.forEach((k) => per[k][i] && out.push(per[k][i]));
  return shuffle(out).slice(0, count);
}
