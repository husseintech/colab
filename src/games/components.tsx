"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { GameProps } from "./registry";

const Loading = () => <div className="p-10 text-center text-slate-500">جارٍ تحميل اللعبة...</div>;

/** خريطة مكوّنات الألعاب — أضف هنا كل لعبة جديدة (تُحمَّل عند الطلب فقط) */
export const GAME_COMPONENTS: Record<string, ComponentType<GameProps>> = {
  "reading-writing": dynamic(() => import("./reading-writing/Game"), { ssr: false, loading: Loading }),
  "morph-scale": dynamic(() => import("./morph-scale/Game"), { ssr: false, loading: Loading }),
  "science-lab": dynamic(() => import("./science-lab/Game"), { ssr: false, loading: Loading }),
};
