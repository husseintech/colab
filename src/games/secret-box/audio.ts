/** مؤثرات صوتية مُولَّدة بالكود (WebAudio) + نطق عربي للعصفور — بلا ملفات صوت خارجية */

let ctx: AudioContext | null = null;
let muted = false;

export function setMuted(m: boolean) {
  muted = m;
  if (m) {
    try {
      window.speechSynthesis?.cancel();
    } catch {
      /* لا شيء */
    }
  }
}

function ac(): AudioContext | null {
  try {
    if (!ctx) {
      const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctx = new C();
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq: number, at: number, dur: number, type: OscillatorType = "sine", vol = 0.15, slideTo?: number) {
  const c = ac();
  if (!c || muted) return;
  const o = c.createOscillator();
  const g = c.createGain();
  const t0 = c.currentTime + at;
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(c.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
}

export const sfx = {
  /** تهيئة الصوت داخل نقرة المستخدم */
  unlock() {
    ac();
  },
  tap() {
    tone(660, 0, 0.06, "triangle", 0.08);
  },
  /** إجابة صحيحة: نغمة صاعدة */
  correct() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.22, "triangle", 0.16));
  },
  /** كشف رقم سري: رنين سحري */
  reveal() {
    [1175, 1568, 1976].forEach((f, i) => tone(f, i * 0.07, 0.35, "sine", 0.1));
  },
  /** إجابة خاطئة: صوت هابط */
  wrong() {
    tone(330, 0, 0.35, "sawtooth", 0.12, 110);
    tone(247, 0.15, 0.4, "square", 0.08, 90);
  },
  /** اهتزاز الصندوق */
  rumble() {
    for (let i = 0; i < 14; i++) tone(70 + (i % 3) * 12, i * 0.09, 0.12, "sawtooth", 0.1);
  },
  /** انفتاح الغطاء */
  open() {
    tone(220, 0, 1.1, "sawtooth", 0.07, 880);
    [880, 1109, 1319, 1760, 2093].forEach((f, i) => tone(f, 0.3 + i * 0.1, 0.5, "sine", 0.1));
  },
  /** زقزقة */
  chirp() {
    for (let k = 0; k < 3; k++) {
      tone(2200, k * 0.18, 0.08, "sine", 0.1, 3200);
      tone(2800, k * 0.18 + 0.08, 0.07, "sine", 0.08, 2000);
    }
  },
  fanfare() {
    [523, 523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.14, 0.25, "square", 0.08));
  },
};

/* ===== النطق العربي ===== */
let arVoice: SpeechSynthesisVoice | null = null;

function pickVoice() {
  try {
    const vs = window.speechSynthesis.getVoices();
    arVoice = vs.find((v) => v.lang.toLowerCase().startsWith("ar")) ?? null;
  } catch {
    arVoice = null;
  }
}

/** تحميل قائمة الأصوات مبكراً (تُحمَّل بشكل غير متزامن في بعض المتصفحات) */
export function primeVoices() {
  try {
    const s = window.speechSynthesis;
    if (!s) return;
    pickVoice();
    s.addEventListener?.("voiceschanged", pickVoice);
  } catch {
    /* لا شيء */
  }
}

/** هل يتوفر صوت عربي على هذا الجهاز؟ */
export function hasArabicVoice() {
  pickVoice();
  return !!arVoice;
}

/**
 * ينطق النص بصوت طفولي (طبقة صوت مرتفعة). يستدعي onEnd مرة واحدة دائماً:
 * عند انتهاء النطق، أو بعد مهلة تقديرية إذا لم يتوفر صوت.
 * يعيد دالة لإلغاء الاستدعاء.
 */
export function speakAr(text: string, onEnd: () => void): () => void {
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    clearTimeout(timer);
    onEnd();
  };
  // مهلة احتياطية: تظهر الترجمة النصية مدة كافية للقراءة (أطول إن كان هناك نطق فعلي)
  // لا ننطق إلا إن وُجد صوت عربي فعلاً، وإلا اكتفينا بالترجمة النصية (أصوات غير عربية تنطق الجملة بشكل مشوّه)
  let speaking = false;
  try {
    pickVoice();
    speaking = !muted && !!window.speechSynthesis && !!arVoice;
  } catch {
    speaking = false;
  }
  const timer = setTimeout(finish, speaking ? text.length * 150 + 3000 : Math.max(2200, text.length * 85 + 900));
  try {
    const s = window.speechSynthesis;
    if (speaking) {
      s.cancel();
      pickVoice();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "ar-SA";
      if (arVoice) u.voice = arVoice;
      u.pitch = 1.8;
      u.rate = 0.95;
      u.volume = 1;
      u.onend = () => {
        // فاصل قصير بعد انتهاء الجملة
        setTimeout(finish, 350);
      };
      u.onerror = () => undefined;
      s.speak(u);
    }
  } catch {
    /* تبقى المهلة الاحتياطية */
  }
  return () => {
    done = true;
    clearTimeout(timer);
  };
}

export function stopSpeaking() {
  try {
    window.speechSynthesis?.cancel();
  } catch {
    /* لا شيء */
  }
}
