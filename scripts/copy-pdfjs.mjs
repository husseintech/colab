// ينسخ ملفات pdf.js (العامل والخطوط) إلى public/pdfjs لعرض صفحات ملف الخطة داخل المجلة
import { cpSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
let root;
try {
  root = dirname(require.resolve("pdfjs-dist/package.json"));
} catch {
  console.warn("pdfjs-dist غير مثبت — تخطي النسخ");
  process.exit(0);
}
const out = join(process.cwd(), "public", "pdfjs");
mkdirSync(out, { recursive: true });
cpSync(join(root, "build", "pdf.worker.min.mjs"), join(out, "pdf.worker.min.mjs"));
for (const d of ["standard_fonts", "cmaps", "wasm"]) {
  if (existsSync(join(root, d))) cpSync(join(root, d), join(out, d), { recursive: true });
}
console.log("✓ pdf.js assets copied to public/pdfjs");
