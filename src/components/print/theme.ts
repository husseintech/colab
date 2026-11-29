import type { DomainKey } from "@/lib/site";

/** ألوان المجالات بصيغة صريحة للطباعة (مستوحاة من الشعار: الأزرق والأخضر والذهبي) */
export const DOMAIN_HEX: Record<DomainKey, { main: string; dark: string; soft: string }> = {
  planning: { main: "#2a43c4", dark: "#1c2a64", soft: "#eef3ff" },
  achievement: { main: "#059669", dark: "#065f46", soft: "#ecfdf5" },
  social: { main: "#c9921f", dark: "#875416", soft: "#fdf9ec" },
  environment: { main: "#0d9488", dark: "#134e4a", soft: "#f0fdfa" },
};

export function reportNo(id: number, date?: string | null) {
  const y = date?.slice(0, 4) || String(new Date().getFullYear());
  return `CT-${y}-${String(id).padStart(3, "0")}`;
}
