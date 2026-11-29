/* eslint-disable @next/next/no-img-element */
import { SITE } from "@/lib/site";
import { formatDate } from "@/lib/utils";
import Logo from "@/components/Logo";

export type CertData = {
  serial: string;
  recipientName: string;
  recipientRole: string;
  title: string;
  reason: string;
  template: string;
  issuedAt: string;
};

const THEMES: Record<string, { frame: string; accent: string; soft: string; ink: string }> = {
  royal: { frame: "#1f2f80", accent: "#c9921f", soft: "#eef3ff", ink: "#121a3d" },
  emerald: { frame: "#065f46", accent: "#c9921f", soft: "#ecfdf5", ink: "#022c22" },
  gold: { frame: "#875416", accent: "#1f2f80", soft: "#fdf9ec", ink: "#3b2410" },
};

function Corner({ color, style }: { color: string; style: React.CSSProperties }) {
  return (
    <svg width="120" height="120" viewBox="0 0 120 120" style={{ position: "absolute", ...style }}>
      <g fill="none" stroke={color} strokeWidth="2">
        <path d="M5 60 Q5 5 60 5" />
        <path d="M18 60 Q18 18 60 18" />
        <path d="M5 5 L40 40" strokeWidth="1.5" />
        <circle cx="40" cy="40" r="7" fill={color} fillOpacity="0.25" />
        <path d="M60 5 q10 8 20 0 q10 -8 20 0" />
        <path d="M5 60 q-8 10 0 20 q8 10 0 20" />
      </g>
    </svg>
  );
}

/** شهادة بقياس A4 أفقي (1123×794 بكسل) */
export default function Certificate({ data, qr }: { data: CertData; qr?: string }) {
  const t = THEMES[data.template] ?? THEMES.royal;
  return (
    <div
      dir="rtl"
      style={{
        width: 1123,
        height: 794,
        background: `radial-gradient(circle at 50% 45%, #ffffff 0%, ${t.soft} 85%)`,
        position: "relative",
        fontFamily: "Amiri, serif",
        color: t.ink,
        overflow: "hidden",
      }}
    >
      {/* الإطارات */}
      <div style={{ position: "absolute", inset: 18, border: `10px solid ${t.frame}` }} />
      <div style={{ position: "absolute", inset: 34, border: `2px solid ${t.accent}` }} />
      <div style={{ position: "absolute", inset: 42, border: `1px dashed ${t.accent}` }} />
      <Corner color={t.accent} style={{ top: 30, right: 30, transform: "scaleX(-1)" }} />
      <Corner color={t.accent} style={{ top: 30, left: 30 }} />
      <Corner color={t.accent} style={{ bottom: 30, right: 30, transform: "scale(-1,-1)" }} />
      <Corner color={t.accent} style={{ bottom: 30, left: 30, transform: "scaleY(-1)" }} />

      {/* علامة مائية */}
      <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", opacity: 0.05 }}>
        <Logo large className="h-[460px] w-[460px]" />
      </div>

      <div style={{ position: "relative", padding: "64px 96px 0", textAlign: "center" }}>
        {/* الترويسة */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: "Cairo, sans-serif", fontSize: 15, fontWeight: 700, lineHeight: 1.7 }}>
          <div style={{ textAlign: "right" }}>
            <div>دولة فلسطين</div>
            <div>{SITE.ministry}</div>
            <div>{SITE.directorate}</div>
          </div>
          <Logo large className="h-24 w-24" />
          <div style={{ textAlign: "left" }}>
            <div>{SITE.school}</div>
            <div>مبادرة «{SITE.name}»</div>
            <div>العام الدراسي {SITE.year}</div>
          </div>
        </div>

        <div style={{ fontFamily: "'Aref Ruqaa', serif", fontSize: 72, color: t.frame, marginTop: 10, lineHeight: 1.3 }}>{data.title}</div>
        <div style={{ width: 260, height: 3, margin: "6px auto 0", background: `linear-gradient(90deg, transparent, ${t.accent}, transparent)` }} />

        <p style={{ fontSize: 26, marginTop: 26, lineHeight: 1.8 }}>
          تتقدّم إدارة {SITE.school} بخالص الشكر وعظيم التقدير إلى
        </p>
        <div style={{ fontSize: 22, marginTop: 4 }}>{data.recipientRole}</div>
        <div
          style={{
            fontFamily: "'Aref Ruqaa', serif",
            fontSize: 60,
            color: t.accent,
            lineHeight: 1.35,
            marginTop: 2,
            textShadow: "0 1px 0 rgba(0,0,0,0.08)",
          }}
        >
          {data.recipientName}
        </div>
        <p style={{ fontSize: 25, lineHeight: 1.9, marginTop: 8, maxWidth: 860, marginInline: "auto" }}>
          {data.reason || "تقديراً لروحه التعاونية المتميزة وإسهامه الفاعل في إنجاح مبادرة قيمة التعاون داخل المدرسة"}
          ، متمنّين له دوام التميز والعطاء.
        </p>
      </div>

      {/* التذييل */}
      <div
        style={{
          position: "absolute",
          bottom: 66,
          left: 96,
          right: 96,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
        }}
      >
        <div style={{ textAlign: "center", fontFamily: "Cairo, sans-serif", fontSize: 13 }}>
          {qr && <img src={qr} alt="" style={{ width: 92, height: 92, margin: "0 auto" }} />}
          <div style={{ marginTop: 4, direction: "ltr", fontWeight: 700 }}>{data.serial}</div>
          <div style={{ color: "#64748b" }}>امسح للتحقق</div>
        </div>
        <div style={{ textAlign: "center", fontSize: 22 }}>
          <div style={{ fontFamily: "Cairo, sans-serif", fontSize: 15, color: "#64748b" }}>تحريراً في</div>
          <div>{formatDate(data.issuedAt)}</div>
        </div>
        <div style={{ textAlign: "center", minWidth: 240 }}>
          <div style={{ fontSize: 24, fontWeight: 700 }}>{SITE.principalTitle}</div>
          <div style={{ fontFamily: "'Aref Ruqaa', serif", fontSize: 36, color: t.frame, lineHeight: 1.4 }}>{SITE.principal}</div>
          <div style={{ width: 220, height: 1, margin: "4px auto 0", background: t.ink, opacity: 0.4 }} />
        </div>
      </div>
    </div>
  );
}
