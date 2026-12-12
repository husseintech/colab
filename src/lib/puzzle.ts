/** منطق لعبة «ركّبها معاً» المشترك بين الخادم والمتصفح */
export const BOARD_W = 1200;
export const BOARD_H = 800;

export const PUZZLE_SCENES = [
  { key: "olive-harvest", title: "قطف الزيتون معاً", url: "/puzzles/olive-harvest.jpg" },
  { key: "street-cleanup", title: "تنظيف شارع المدينة", url: "/puzzles/street-cleanup.jpg" },
  { key: "school-cleanup", title: "تنظيف مدرستنا", url: "/puzzles/school-cleanup.jpg" },
  { key: "flag-raising", title: "رفع العلم المدرسي", url: "/puzzles/flag-raising.jpg" },
];

export const PUZZLE_SIZES = {
  12: { cols: 4, rows: 3, label: "12 قطعة — سهل (الأول والثاني)" },
  20: { cols: 5, rows: 4, label: "20 قطعة — متوسط" },
  30: { cols: 6, rows: 5, label: "30 قطعة — متقدم" },
  40: { cols: 8, rows: 5, label: "40 قطعة — تحدٍّ" },
} as const;

export const MAX_PLAYERS = 20;
export const ONLINE_MS = 25000;

export type PuzzleStatus = "waiting" | "playing" | "done";

export type PuzzleState = {
  room: { code: string; title: string; sceneTitle: string; image: string; cols: number; rows: number; status: PuzzleStatus; grade: string; seed: number; seconds: number; msToStart: number };
  meId: number | null;
  joined: boolean;
  isAdmin: boolean;
  players: { id: number; name: string; online: boolean; placed: number }[];
  pieces: { i: number; x: number | null; y: number | null; p: boolean; o: number | null }[];
  certificate: string | null;
};

export function snapDistance(cols: number, rows: number) {
  return Math.min(BOARD_W / cols, BOARD_H / rows) * 0.3;
}

export function targetOf(i: number, cols: number, rows: number) {
  return { x: (i % cols) * (BOARD_W / cols), y: Math.floor(i / cols) * (BOARD_H / rows) };
}

/** اتجاه لسان الحافة (1 أو -1) ثابت لكل غرفة */
function tab(seed: number, a: number, b: number, c: number) {
  let h = (seed ^ Math.imul(a + 1, 374761393) ^ Math.imul(b + 1, 668265263) ^ Math.imul(c + 1, 2147483647)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h >>> 16) & 1 ? 1 : -1;
}

type P = [number, number];
// منحنى اللسان: (موضع على الحافة، بروز)
const CURVE: P[] = [
  [0.36, 0], [0.42, 0], [0.41, 0.07], [0.38, 0.11], [0.31, 0.24], [0.69, 0.24], [0.62, 0.11], [0.59, 0.07], [0.58, 0], [0.64, 0], [1, 0],
];

function edge(from: P, to: P, normal: P, sign: number, depth: number, reverse: boolean) {
  if (!sign) return `L${reverse ? from : to} `;
  const pt = ([t, o]: P): string => {
    const x = from[0] + (to[0] - from[0]) * t + normal[0] * o * depth * sign;
    const y = from[1] + (to[1] - from[1]) * t + normal[1] * o * depth * sign;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  };
  const pts: P[] = [[0, 0], ...CURVE];
  if (reverse) pts.reverse();
  const [, a, c1, c2, m, c3, c4, n, c5, c6, b, z] = pts;
  return `L${pt(a)} C${pt(c1)} ${pt(c2)} ${pt(m)} C${pt(c3)} ${pt(c4)} ${pt(n)} C${pt(c5)} ${pt(c6)} ${pt(b)} L${pt(z)} `;
}

/** مسار قطعة البازل بإحداثيات محلية (أعلى يسار الخلية = 0,0) */
export function piecePath(i: number, cols: number, rows: number, seed: number) {
  const w = BOARD_W / cols;
  const h = BOARD_H / rows;
  const d = Math.min(w, h);
  const c = i % cols;
  const r = Math.floor(i / cols);
  const top = r === 0 ? 0 : tab(seed, 0, r, c);
  const bottom = r === rows - 1 ? 0 : tab(seed, 0, r + 1, c);
  const left = c === 0 ? 0 : tab(seed, 1, r, c);
  const right = c === cols - 1 ? 0 : tab(seed, 1, r, c + 1);
  return (
    "M0,0 " +
    edge([0, 0], [w, 0], [0, 1], top, d, false) +
    edge([w, 0], [w, h], [1, 0], right, d, false) +
    edge([0, h], [w, h], [0, 1], bottom, d, true) +
    edge([0, 0], [0, h], [1, 0], left, d, true) +
    "Z"
  );
}
