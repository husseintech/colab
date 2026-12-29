import type { Metadata, Viewport } from "next";
import "@fontsource-variable/alexandria";
import "@fontsource/ibm-plex-sans-arabic/400.css";
import "@fontsource/ibm-plex-sans-arabic/500.css";
import "@fontsource/ibm-plex-sans-arabic/600.css";
import "@fontsource/ibm-plex-sans-arabic/700.css";
import "@fontsource/amiri/400.css";
import "@fontsource/amiri/700.css";
import "./globals.css";
import { SITE } from "@/lib/site";
import CursorLabel from "@/components/CursorLabel";
import PwaRegister from "@/components/PwaRegister";

export const metadata: Metadata = {
  title: {
    default: `${SITE.name} | ${SITE.school}`,
    template: `%s | ${SITE.name}`,
  },
  description: `منصة توثيق مبادرة «${SITE.name}» في ${SITE.school} — ${SITE.directorate}، ضمن برنامج تعزيز القيم ${SITE.year}.`,
  applicationName: SITE.name,
  appleWebApp: { capable: true, title: "قيمة التعاون", statusBarStyle: "default" },
  icons: { apple: "/icons/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Aref+Ruqaa:wght@400;700&family=Cairo:wght@400;500;600;700;800;900&family=Tajawal:wght@400;500;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="site-cursor min-h-screen">
        {children}
        <CursorLabel />
        <PwaRegister />
      </body>
    </html>
  );
}
