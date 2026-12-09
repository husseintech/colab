/**
 * كلمات درس At the Market (الصف الثالث) — مشتركة بين اللعبة العامة وغرف التحدي.
 * كل كلمة لها معرّف `id` يُرسم منه الشكل في WordPic (إيموجي أو رسم SVG مخصّص).
 * للتوسعة: أضف سطراً جديداً هنا فقط، وستظهر الكلمة تلقائياً في اللعبة والغرف.
 */
export type MarketGroup = "veg" | "fruit" | "snack" | "dairy" | "protein" | "drink" | "pantry";

export type MarketWord = {
  id: string;
  en: string;
  group: MarketGroup;
  /** إيموجي للصورة (إن لم يوجد يُستخدم رسم SVG بالمعرّف نفسه) */
  emoji?: string;
  /** عدد مرات تكرار الإيموجي (للجمع مثل Apples) */
  n?: number;
  /** كلمة من الدرس الأصلي (true) أو إضافة */
  core: boolean;
  ar: string;
};

export const MARKET_WORDS: MarketWord[] = [
  // ===== كلمات الدرس =====
  { id: "potatoes", en: "Potatoes", group: "veg", emoji: "🥔", n: 2, core: true, ar: "بطاطا" },
  { id: "carrots", en: "Carrots", group: "veg", emoji: "🥕", n: 2, core: true, ar: "جزر" },
  { id: "tomatoes", en: "Tomatoes", group: "veg", emoji: "🍅", n: 2, core: true, ar: "بندورة" },
  { id: "cucumbers", en: "Cucumbers", group: "veg", emoji: "🥒", n: 2, core: true, ar: "خيار" },
  { id: "onions", en: "Onions", group: "veg", emoji: "🧅", n: 2, core: true, ar: "بصل" },
  { id: "apples", en: "Apples", group: "fruit", emoji: "🍎", n: 2, core: true, ar: "تفاح" },
  { id: "bananas", en: "Bananas", group: "fruit", emoji: "🍌", n: 2, core: true, ar: "موز" },
  { id: "oranges", en: "Oranges", group: "fruit", emoji: "🍊", n: 2, core: true, ar: "برتقال" },
  { id: "grapes", en: "Grapes", group: "fruit", emoji: "🍇", core: true, ar: "عنب" },
  { id: "melons", en: "Melons", group: "fruit", emoji: "🍈", n: 2, core: true, ar: "شمام" },
  { id: "pears", en: "Pears", group: "fruit", emoji: "🍐", n: 2, core: true, ar: "إجاص" },
  { id: "peaches", en: "Peaches", group: "fruit", emoji: "🍑", n: 2, core: true, ar: "خوخ" },
  { id: "lemons", en: "Lemons", group: "fruit", emoji: "🍋", n: 2, core: true, ar: "ليمون" },
  { id: "figs", en: "Figs", group: "fruit", core: true, ar: "تين" },
  { id: "pineapple", en: "Pineapple", group: "fruit", emoji: "🍍", core: true, ar: "أناناس" },
  { id: "mango", en: "Mango", group: "fruit", emoji: "🥭", core: true, ar: "مانجا" },
  { id: "strawberry", en: "Strawberry", group: "fruit", emoji: "🍓", core: true, ar: "فراولة" },
  { id: "biscuits", en: "Biscuits", group: "snack", emoji: "🍪", n: 2, core: true, ar: "بسكويت" },
  { id: "chips", en: "Chips", group: "snack", core: true, ar: "شيبس" },
  { id: "nuts", en: "Nuts", group: "snack", emoji: "🥜", n: 2, core: true, ar: "مكسرات" },
  { id: "eggs", en: "Eggs", group: "protein", emoji: "🥚", n: 2, core: true, ar: "بيض" },
  { id: "bread", en: "Bread", group: "pantry", emoji: "🍞", core: true, ar: "خبز" },
  { id: "cheese", en: "Cheese", group: "dairy", emoji: "🧀", core: true, ar: "جبنة" },
  { id: "olives", en: "Olives", group: "pantry", emoji: "🫒", core: true, ar: "زيتون" },
  { id: "dates", en: "Dates", group: "fruit", core: true, ar: "تمر" },
  { id: "chicken", en: "Chicken", group: "protein", emoji: "🍗", core: true, ar: "دجاج" },
  { id: "icecream", en: "Ice cream", group: "snack", emoji: "🍦", core: true, ar: "بوظة" },
  { id: "chocolate", en: "Chocolate", group: "snack", emoji: "🍫", core: true, ar: "شوكولاتة" },
  { id: "fish", en: "Fish", group: "protein", emoji: "🐟", core: true, ar: "سمك" },
  { id: "kunafeh", en: "Kunafeh", group: "snack", core: true, ar: "كنافة" },
  { id: "meat", en: "Meat", group: "protein", emoji: "🥩", core: true, ar: "لحم" },
  { id: "rice", en: "Rice", group: "pantry", emoji: "🍚", core: true, ar: "أرز" },
  { id: "peas", en: "Peas", group: "veg", core: true, ar: "بازيلاء" },
  { id: "eggplant", en: "Eggplant", group: "veg", emoji: "🍆", core: true, ar: "باذنجان" },
  { id: "water", en: "Water", group: "drink", emoji: "💧", core: true, ar: "ماء" },
  { id: "milk", en: "Milk", group: "drink", emoji: "🥛", core: true, ar: "حليب" },
  { id: "orangejuice", en: "Orange juice", group: "drink", emoji: "🧃", core: true, ar: "عصير برتقال" },
  { id: "pasta", en: "Pasta", group: "pantry", emoji: "🍝", core: true, ar: "معكرونة" },
  { id: "kiwi", en: "Kiwi", group: "fruit", emoji: "🥝", core: true, ar: "كيوي" },
  { id: "garlic", en: "Garlic", group: "veg", emoji: "🧄", core: true, ar: "ثوم" },
  { id: "coffee", en: "Coffee", group: "drink", emoji: "☕", core: true, ar: "قهوة" },
  { id: "tea", en: "Tea", group: "drink", emoji: "🍵", core: true, ar: "شاي" },
  { id: "flour", en: "Flour", group: "pantry", core: true, ar: "طحين" },
  { id: "butter", en: "Butter", group: "dairy", emoji: "🧈", core: true, ar: "زبدة" },
  { id: "cake", en: "Cake", group: "snack", emoji: "🍰", core: true, ar: "كعكة" },
  { id: "honey", en: "Honey", group: "pantry", emoji: "🍯", core: true, ar: "عسل" },
  { id: "sugar", en: "Sugar", group: "pantry", core: true, ar: "سكر" },
  { id: "oil", en: "Oil", group: "pantry", core: true, ar: "زيت" },
  { id: "yogurt", en: "Yogurt", group: "dairy", core: true, ar: "لبن" },
  { id: "jam", en: "Jam", group: "pantry", core: true, ar: "مربى" },

  // ===== كلمات إضافية مقترحة لتوسيع اللعبة =====
  { id: "watermelon", en: "Watermelon", group: "fruit", emoji: "🍉", core: false, ar: "بطيخ" },
  { id: "cherries", en: "Cherries", group: "fruit", emoji: "🍒", core: false, ar: "كرز" },
  { id: "coconut", en: "Coconut", group: "fruit", emoji: "🥥", core: false, ar: "جوز الهند" },
  { id: "avocado", en: "Avocado", group: "fruit", emoji: "🥑", core: false, ar: "أفوكادو" },
  { id: "corn", en: "Corn", group: "veg", emoji: "🌽", core: false, ar: "ذرة" },
  { id: "lettuce", en: "Lettuce", group: "veg", emoji: "🥬", core: false, ar: "خس" },
  { id: "broccoli", en: "Broccoli", group: "veg", emoji: "🥦", core: false, ar: "بروكلي" },
  { id: "mushrooms", en: "Mushrooms", group: "veg", emoji: "🍄", n: 2, core: false, ar: "فطر" },
  { id: "pizza", en: "Pizza", group: "snack", emoji: "🍕", core: false, ar: "بيتزا" },
  { id: "sandwich", en: "Sandwich", group: "snack", emoji: "🥪", core: false, ar: "ساندويتش" },
  { id: "popcorn", en: "Popcorn", group: "snack", emoji: "🍿", core: false, ar: "فشار" },
  { id: "salt", en: "Salt", group: "pantry", emoji: "🧂", core: false, ar: "ملح" },
  { id: "hamburger", en: "Hamburger", group: "protein", emoji: "🍔", core: false, ar: "همبرغر" },
  { id: "pancakes", en: "Pancakes", group: "snack", emoji: "🥞", core: false, ar: "فطائر" },
];

export const WORD_MAP = Object.fromEntries(MARKET_WORDS.map((w) => [w.id, w])) as Record<string, MarketWord>;

/** هل الكلمتان متشابهتان لدرجة تُربك الطفل (مثل Orange juice و Oranges)؟ */
function clash(a: MarketWord, b: MarketWord) {
  return a.en.slice(0, 5).toLowerCase() === b.en.slice(0, 5).toLowerCase();
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * يبني خيارات سؤال: الكلمة الصحيحة + مشتتات.
 * في المستوى السهل المشتتات من مجموعات مختلفة، وفي الأصعب بعضها من المجموعة نفسها.
 */
export function marketOptions(correct: MarketWord, count: number, hard: boolean): MarketWord[] {
  const pool = MARKET_WORDS.filter((w) => w.id !== correct.id && !clash(w, correct));
  const same = shuffle(pool.filter((w) => w.group === correct.group));
  const other = shuffle(pool.filter((w) => w.group !== correct.group));
  const picked: MarketWord[] = [];
  const take = (list: MarketWord[]) => {
    for (const w of list) {
      if (picked.length >= count - 1) return;
      if (!picked.some((p) => p.id === w.id || clash(p, w))) picked.push(w);
    }
  };
  if (hard) take(same.slice(0, 1));
  take(other);
  take(same);
  return shuffle([correct, ...picked]);
}
