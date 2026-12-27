import type { Metadata } from "next";
import Link from "next/link";
import { History } from "lucide-react";

import { PageHeader } from "@/components/shared/page-header";
import { Pagination } from "@/components/shared/pagination";
import { Badge, Card, EmptyState } from "@/components/ui/card";
import { LinkButton } from "@/components/ui/button";
import { pageApi } from "@/lib/api/server";
import type { HistoryItem, Page } from "@/lib/api/types";
import { scoreTone } from "@/lib/palette";
import { MODE_LABEL, cn, formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Test history" };

export default async function HistoryPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const page = Math.max(1, Number((await searchParams).page) || 1);
  const data = await pageApi<Page<HistoryItem>>(`/me/history?page=${page}&page_size=20`, {}, "/history");

  return (
    <>
      <PageHeader eyebrow="History" title="Your attempts" description="Every practice session and mock test you have taken." />
      <Card className="overflow-hidden">
        {data.items.length === 0 ? (
          <EmptyState
            icon={<History className="h-5 w-5" />}
            title="No attempts yet"
            description="Your practice sessions and mock tests will appear here."
            action={<LinkButton href="/dashboard">Start preparing</LinkButton>}
          />
        ) : (
          <div className="@container">
            <table className="block w-full text-sm @2xl:table">
              <thead className="sr-only hero-navy text-left text-xs text-white @2xl:not-sr-only">
                <tr>
                  <th className="px-5 py-3 font-semibold">Attempt</th>
                  <th className="px-5 py-3 font-semibold">Type</th>
                  <th className="px-5 py-3 font-semibold">Date</th>
                  <th className="px-5 py-3 text-right font-semibold">Score</th>
                </tr>
              </thead>
              <tbody className="block divide-y divide-line @2xl:table-row-group">
                {data.items.map((h) => {
                  const href =
                    h.status === "in_progress"
                      ? `/attempt/${h.id}`
                      : h.essay_status === "pending" || h.essay_status === "in_progress"
                        ? `/attempt/${h.id}/essays`
                        : `/results/${h.id}`;
                  const percent = h.total_marks ? Math.round(((h.score ?? 0) / h.total_marks) * 100) : 0;
                  const tone = scoreTone(percent);
                  return (
                    <tr key={h.id} className="grid grid-cols-[1fr_auto] items-center gap-2 p-4 hover:bg-forest-50 @2xl:table-row [&>td]:@2xl:px-5 [&>td]:@2xl:py-4">
                      <td className="col-span-2 [overflow-wrap:anywhere]">
                        <Link href={href} className="font-bold text-forest-950 hover:text-forest-800 hover:underline">
                          {h.title}
                        </Link>
                      </td>
                      <td><span className="inline-block rounded-lg bg-forest-50 px-2 py-1 text-xs font-semibold text-forest-800">{MODE_LABEL[h.mode]}</span></td>
                      <td className="text-xs text-muted">{formatDate(h.started_at)}</td>
                      <td className="tabular col-start-2 row-start-2 row-end-4 text-right">
                        {h.status === "in_progress" ? (
                          <Badge tone="gold">In progress</Badge>
                        ) : h.total_marks ? (
                          <span className="inline-flex items-center gap-2 font-bold text-forest-950">
                            {h.score}/{h.total_marks}
                            <span className={cn("rounded-lg px-2 py-1 text-xs", tone.soft, tone.text)}>
                              {percent}%
                            </span>
                          </span>
                        ) : (
                          <Badge tone="forest">Essays</Badge>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      <Pagination page={data.page} pageSize={data.page_size} total={data.total} basePath="/history" />
    </>
  );
}
