import "server-only";
import { headers } from "next/headers";
import QRCode from "qrcode";
import { toImageUrl } from "./utils";

/** أصل الموقع الحالي (https://example.vercel.app) لبناء روابط QR المطلقة */
export async function siteOrigin() {
  const env = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  if (env) return env;
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

/** رمز QR بصيغة SVG (حاد عند الطباعة بأي حجم) */
export async function qrSvg(url: string, dark = "#121a3d") {
  return QRCode.toString(url, {
    type: "svg",
    margin: 0,
    errorCorrectionLevel: "M",
    color: { dark, light: "#ffffff" },
  });
}

/**
 * صورة للطباعة. الصور المستضافة على جوجل (درايف) تُحمَّل مباشرة من متصفح المستخدم بحجم مناسب،
 * لأن جلبها من خوادم Vercel عبر مُحسِّن Next تحجبه جوجل (429/403) عند كثرة الطلبات فتظهر المجلة بلا صور.
 * بقية الصور تمر عبر مُحسِّن Next لتقليل حجم ملف PDF.
 */
export function printImg(src: string, w = 640) {
  const u = toImageUrl(src);
  if (!/^https?:\/\//.test(u)) return u;
  if (/^https:\/\/lh3\.googleusercontent\.com\//.test(u)) return u.replace(/=w\d+$/, `=w${Math.max(w, 1000)}`);
  return `/_next/image?url=${encodeURIComponent(u)}&w=${w}&q=75`; // Next 16 يقبل افتراضياً الجودة 75 فقط
}
