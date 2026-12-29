import {
  Award, BookOpen, CalendarRange, Compass, GraduationCap, Handshake, HeartHandshake, Landmark,
  Leaf, MessagesSquare, Puzzle, RefreshCw, Sprout, Vote, type LucideIcon,
} from "lucide-react";
import type { DomainKey, SectionKey } from "@/lib/site";

/** أيقونات خطية موحّدة للموقع (الرموز التعبيرية في site.ts تبقى للمطبوعات ولوحة الإدارة) */
const SECTION_ICONS: Record<SectionKey, LucideIcon> = {
  "taawun-portal": CalendarRange,
  "partnership-survey": Vote,
  "peers-of-giving": GraduationCap,
  "group-challenges": Puzzle,
  "volunteer-team": HeartHandshake,
  "shura-platform": MessagesSquare,
  "community-council": Landmark,
  "eco-footprint": Sprout,
  "professional-twinning": RefreshCw,
  "honor-board": Award,
};

const DOMAIN_ICONS: Record<DomainKey, LucideIcon> = {
  planning: Compass,
  achievement: BookOpen,
  social: Handshake,
  environment: Leaf,
};

/** ألوان المجالات الأربعة كما في أيدي الشعار */
export const DOMAIN_TONE: Record<DomainKey, { hex: string; bar: string; text: string; soft: string }> = {
  planning: { hex: "#1b3d6d", bar: "bg-royal-700", text: "text-royal-700", soft: "bg-royal-50" },
  achievement: { hex: "#17733b", bar: "bg-emerald-600", text: "text-emerald-600", soft: "bg-emerald-50" },
  social: { hex: "#d8ab45", bar: "bg-gold-400", text: "text-gold-700", soft: "bg-gold-50" },
  environment: { hex: "#66792f", bar: "bg-olive-600", text: "text-olive-700", soft: "bg-olive-50" },
};

export function SectionIcon({ k, className = "h-5 w-5" }: { k: string; className?: string }) {
  const I = SECTION_ICONS[k as SectionKey] ?? Handshake;
  return <I className={className} strokeWidth={1.75} aria-hidden />;
}

export function DomainIcon({ k, className = "h-6 w-6" }: { k: string; className?: string }) {
  const I = DOMAIN_ICONS[k as DomainKey] ?? Handshake;
  return <I className={className} strokeWidth={1.75} aria-hidden />;
}
