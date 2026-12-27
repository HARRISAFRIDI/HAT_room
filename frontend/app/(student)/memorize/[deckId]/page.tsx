import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Play } from "lucide-react";

import { Breadcrumbs, PageHeader } from "@/components/shared/page-header";
import { LinkButton } from "@/components/ui/button";
import { RelevanceNote } from "@/features/memorize/relevance-note";
import { pageApi } from "@/lib/api/server";
import type { CardStatus, DeckDetail } from "@/lib/api/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Deck" };

const STATUS: Record<CardStatus, string> = {
  new: "bg-sky-50 text-sky-800",
  learning: "bg-indigo-50 text-indigo-800",
  mastered: "bg-emerald-50 text-emerald-800",
};

export default async function DeckPage({ params }: { params: Promise<{ deckId: string }> }) {
  const { deckId } = await params;
  if (!/^\d+$/.test(deckId)) notFound();
  const deck = await pageApi<DeckDetail>(`/memorize/decks/${deckId}`);
  const formula = deck.kind === "formula";
  return (
    <>
      <Breadcrumbs items={[{ href: "/memorize", label: "Memorize" }, { label: deck.title }]} />
      <PageHeader
        eyebrow={`${deck.subject ?? "All subjects"} · ${deck.cards.length} cards`}
        title={deck.title}
        description={deck.description ?? undefined}
        action={
          <LinkButton href={`/memorize/review?deck=${deck.id}`}>
            <Play className="h-4 w-4" aria-hidden /> Review this deck
          </LinkButton>
        }
      />
      <ul className={cn("grid gap-3", formula ? "md:grid-cols-2" : "")}>
        {deck.cards.map((c, i) => (
          <li key={c.id} className="min-w-0 overflow-hidden rounded-2xl border border-line bg-surface shadow-card [overflow-wrap:anywhere]">
            <div className={cn("flex flex-wrap items-center gap-3 px-4 py-3", STATUS[c.status])}>
              <span className="tabular grid min-h-8 min-w-8 place-items-center rounded-lg bg-surface px-1 text-xs font-bold shadow-sm">{i + 1}</span>
              <p className="flex-[1_1_8rem] font-bold text-forest-950">{c.front}</p>
              <span className="text-xs font-bold capitalize">{c.status}</span>
            </div>
            <div className="p-4">
              <p className={cn("text-ink-soft", formula && "font-semibold text-blue-800")}>{c.back}</p>
              {c.example && <p className="mt-3 border-l-2 border-forest-100 pl-3 text-sm italic text-muted">{c.example}</p>}
              {deck.relevance && <div className="mt-3"><RelevanceNote text={deck.relevance} /></div>}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
