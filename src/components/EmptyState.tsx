import { FolderOpen } from "lucide-react";

export default function EmptyState({ title, hint }: { icon?: string; title: string; hint?: string }) {
  return (
    <div className="flex flex-col items-center rounded-2xl bg-cream px-6 py-14 text-center">
      <FolderOpen className="h-10 w-10 text-royal-300" strokeWidth={1.5} aria-hidden />
      <div className="mt-4 font-display text-lg font-medium text-royal-900">{title}</div>
      {hint && <p className="mt-1 max-w-md text-sm leading-7 text-slate-600">{hint}</p>}
    </div>
  );
}
