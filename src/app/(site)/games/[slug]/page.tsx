import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getStudent } from "@/lib/auth";
import { GAME_MAP } from "@/games/registry";
import GamePlayer from "@/components/games/GamePlayer";
import PageHero from "@/components/PageHero";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = GAME_MAP[(await params).slug];
  return { title: g?.title ?? "لعبة" };
}

export default async function GamePage({ params }: Props) {
  const { slug } = await params;
  const game = GAME_MAP[slug];
  if (!game || !game.available) notFound();
  const student = await getStudent();
  return (
    <>
      <PageHero
        icon={game.icon}
        title={game.title}
        subtitle={game.description}
        tone={game.color}
        crumbs={[{ href: "/games", label: "الألعاب" }, { href: `/games/${slug}`, label: game.title }]}
      />
      <div className="mx-auto max-w-4xl px-4 py-10">
        <GamePlayer slug={slug} title={game.title} student={student ? { name: student.name } : null} />
      </div>
    </>
  );
}
