import { toEmbedUrl } from "@/lib/utils";

export default function VideoEmbed({ url, title = "فيديو" }: { url: string; title?: string }) {
  const e = toEmbedUrl(url);
  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black shadow-lg">
      {e.type === "iframe" ? (
        <iframe
          src={e.src}
          title={title}
          className="absolute inset-0 h-full w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          loading="lazy"
        />
      ) : (
        <video src={e.src} controls className="absolute inset-0 h-full w-full" preload="metadata" />
      )}
    </div>
  );
}
