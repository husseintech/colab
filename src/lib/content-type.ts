/** نوع الملف للرفع: بعض المتصفحات/الهواتف تترك file.type فارغاً فيُرسل application/octet-stream ويرفضه مخزن Vercel Blob */
const BY_EXT: Record<string, string> = {
  jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif",
  mp4: "video/mp4", m4v: "video/mp4", webm: "video/webm", mov: "video/quicktime",
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xls: "application/vnd.ms-excel",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ppt: "application/vnd.ms-powerpoint",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
};

export function fileContentType(f: { name: string; type?: string }): string {
  if (f.type && f.type !== "application/octet-stream") return f.type;
  const ext = f.name.split(".").pop()?.toLowerCase() ?? "";
  return BY_EXT[ext] ?? f.type ?? "application/octet-stream";
}
