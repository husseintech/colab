"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { GameProps } from "./registry";

const Loading = () => <div className="p-10 text-center text-slate-500">جارٍ تحميل اللعبة...</div>;

/** خريطة مكوّنات الألعاب — أضف هنا كل لعبة جديدة (تُحمَّل عند الطلب فقط) */
export const GAME_COMPONENTS: Record<string, ComponentType<GameProps>> = {
  "reading-writing": dynamic(() => import("./reading-writing/Game"), { ssr: false, loading: Loading }),
  "count-compare": dynamic(() => import("./count-compare/Game"), { ssr: false, loading: Loading }),
  "add-sub": dynamic(() => import("./add-sub/Game"), { ssr: false, loading: Loading }),
  "times-tables": dynamic(() => import("./times-tables/Game"), { ssr: false, loading: Loading }),
  "letter-sound": dynamic(() => import("./letter-sound/Game"), { ssr: false, loading: Loading }),
  "memory-match": dynamic(() => import("./memory-match/Game"), { ssr: false, loading: Loading }),
  "complete-pattern": dynamic(() => import("./complete-pattern/Game"), { ssr: false, loading: Loading }),
  "read-clock": dynamic(() => import("./read-clock/Game"), { ssr: false, loading: Loading }),
  "at-the-market": dynamic(() => import("./at-the-market/Game"), { ssr: false, loading: Loading }),
  "secret-box": dynamic(() => import("./secret-box/Game"), { ssr: false, loading: Loading }),
  "right-choice": dynamic(() => import("./right-choice/Game"), { ssr: false, loading: Loading }),
};
