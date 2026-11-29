import "server-only";
import { getActivities, getDocuments } from "./queries";
import { DOMAINS, SECTIONS, SECTION_MAP, type DomainKey, type SectionKey } from "./site";
import { lines } from "./utils";

export type Album = {
  id: number;
  title: string;
  description: string;
  section: string;
  sectionTitle: string;
  sectionIcon: string;
  sectionNum: number;
  domain: string;
  domainTitle: string;
  date: string | null;
  participants: number;
  images: string[];
  videos: string[];
  indicators: string[];
};

export type GalleryDoc = {
  id: number;
  title: string;
  description: string;
  kind: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  activityId: number | null;
  activityTitle: string;
};

const secOrder = Object.fromEntries(SECTIONS.map((s, i) => [s.key, i]));

/** كل نشاط منشور = ألبوم، مرتبة حسب البرامج ثم الأحدث */
export async function getAlbums(): Promise<Album[]> {
  const acts = await getActivities(undefined, 1000);
  return acts
    .map((a) => {
      const s = SECTION_MAP[a.section as SectionKey];
      return {
        id: a.id,
        title: a.title,
        description: a.description,
        section: a.section,
        sectionTitle: s?.title ?? "",
        sectionIcon: s?.icon ?? "📌",
        sectionNum: s?.num ?? 99,
        domain: a.domain,
        domainTitle: DOMAINS[a.domain as DomainKey]?.title ?? "",
        date: a.activityDate,
        participants: a.participantsCount,
        images: a.imageUrls,
        videos: a.videoUrls,
        indicators: lines(a.indicators),
      };
    })
    .sort((x, y) => (secOrder[x.section] ?? 99) - (secOrder[y.section] ?? 99) || (y.date ?? "").localeCompare(x.date ?? "") || y.id - x.id);
}

export async function getPublicDocs(albums: Album[]): Promise<GalleryDoc[]> {
  const docs = await getDocuments({ publicOnly: true });
  const titles = Object.fromEntries(albums.map((a) => [a.id, a.title]));
  return docs.map((d) => ({
    id: d.id,
    title: d.title,
    description: d.description,
    kind: d.kind,
    url: d.url,
    mimeType: d.mimeType,
    sizeBytes: d.sizeBytes,
    activityId: d.activityId,
    activityTitle: d.activityId ? titles[d.activityId] ?? "" : "",
  }));
}
