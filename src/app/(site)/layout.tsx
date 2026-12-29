import SiteHeader from "@/components/SiteHeader";
import CursorLabel from "@/components/CursorLabel";
import SiteFooter from "@/components/SiteFooter";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-geo site-cursor flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <CursorLabel />
    </div>
  );
}
