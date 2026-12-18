import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CaseStudyPage, loadStudy } from "@/components/case-study";
import { projectOrder, projects, type ProjectSlug } from "@/content/profile";

export function generateStaticParams() {
  return projectOrder.map((slug) => ({ slug }));
}

const isSlug = (s: string): s is ProjectSlug => (projectOrder as string[]).includes(s);

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  if (!isSlug(slug)) return {};
  const p = projects[slug];
  return { title: p.title, description: p.oneLiner.text };
}

/**
 * Not an instant-shell route on purpose: every slug comes from generateStaticParams, so the whole study is
 * prerendered, and the named <ViewTransition> elements must be in the first commit of the navigation
 * (behind a Suspense fallback the card → study morph has nothing to pair with).
 */
export const instant = false;

export default async function WorkPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  if (!isSlug(slug)) notFound();
  const study = await loadStudy(slug);
  return <CaseStudyPage slug={slug} study={study} />;
}
