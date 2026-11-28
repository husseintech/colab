import Link from "next/link";

export default function PageHero({
  title,
  subtitle,
  icon,
  crumbs = [],
  tone = "from-royal-800 to-royal-950",
  children,
}: {
  title: string;
  subtitle?: string;
  icon?: string;
  crumbs?: { href: string; label: string }[];
  tone?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className={`bg-pattern relative overflow-hidden bg-gradient-to-br ${tone} text-white`}>
      <div className="mx-auto max-w-7xl px-4 py-12 md:py-16">
        {crumbs.length > 0 && (
          <nav className="mb-4 flex flex-wrap items-center gap-1 text-sm text-white/70">
            <Link href="/" className="hover:text-gold-300">الرئيسية</Link>
            {crumbs.map((c) => (
              <span key={c.href} className="flex items-center gap-1">
                <span>‹</span>
                <Link href={c.href} className="hover:text-gold-300">{c.label}</Link>
              </span>
            ))}
          </nav>
        )}
        <div className="flex items-start gap-4">
          {icon && <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-white/15 text-4xl ring-1 ring-white/20">{icon}</div>}
          <div>
            <h1 className="font-display text-3xl font-black md:text-5xl">{title}</h1>
            {subtitle && <p className="mt-3 max-w-3xl text-base leading-8 text-white/85 md:text-lg">{subtitle}</p>}
          </div>
        </div>
        {children}
      </div>
    </section>
  );
}
