import type { Metadata } from "next";

import { guidesFor } from "@/lib/category-guides";

import { CategoryGuidePage, categoryMetadata } from "../../category-guide";

export const dynamicParams = false;

export function generateStaticParams() {
  return guidesFor("USAT").map((g) => ({ category: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  return categoryMetadata((await params).category, "USAT");
}

export default async function Page({ params }: { params: Promise<{ category: string }> }) {
  return <CategoryGuidePage slug={(await params).category} exam="USAT" />;
}
