"use client";

import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import Certificate, { type CertData } from "./Certificate";

/** عرض شهادة واحدة للطالب مع تنزيلها PDF */
export default function CertificateView({ data }: { data: CertData }) {
  const box = useRef<HTMLDivElement>(null);
  const full = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.3);
  const [qr, setQr] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    QRCode.toDataURL(`${window.location.origin}/verify?serial=${data.serial}`, { margin: 0, width: 220 }).then(setQr);
    const el = box.current!;
    const ro = new ResizeObserver(() => setScale(el.clientWidth / 1123));
    ro.observe(el);
    return () => ro.disconnect();
  }, [data.serial]);

  async function download() {
    setBusy(true);
    setErr("");
    try {
      const [{ toPng }, { jsPDF }] = await Promise.all([import("html-to-image"), import("jspdf")]);
      await document.fonts.ready;
      const img = await toPng(full.current!, { pixelRatio: 2, cacheBust: true, width: 1123, height: 794 });
      const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
      pdf.addImage(img, "PNG", 0, 0, 297, 210);
      pdf.save(`شهادة-${data.recipientName}.pdf`);
    } catch (e) {
      setErr("تعذّر إنشاء الملف: " + (e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <div ref={box} dir="ltr" className="w-full overflow-hidden rounded-xl shadow-xl" style={{ height: 794 * scale }}>
        <div style={{ width: 1123, height: 794, transform: `scale(${scale})`, transformOrigin: "top left" }}>
          <Certificate data={data} qr={qr} />
        </div>
      </div>
      <div className="text-center">
        <button className="btn-gold px-8 py-3" onClick={download} disabled={busy || !qr}>{busy ? "جارٍ التجهيز..." : "⬇ تنزيل الشهادة PDF"}</button>
        {err && <p className="mt-2 font-bold text-rose-700">{err}</p>}
      </div>
      <div style={{ position: "fixed", left: -99999, top: 0 }}>
        <div ref={full} style={{ width: 1123, height: 794 }}>
          <Certificate data={data} qr={qr} />
        </div>
      </div>
    </div>
  );
}
