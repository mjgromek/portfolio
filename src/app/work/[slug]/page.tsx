import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { CaseStudyPage, loadStudy } from "@/components/case-study";
import { Footer } from "@/components/footer/footer";
import { Nav } from "@/components/nav/nav";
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

export default function WorkPage({ params }: PageProps<"/work/[slug]">) {
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1}>
        <Suspense fallback={null}>
          <StudyBody params={params} />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}

async function StudyBody({ params }: { params: PageProps<"/work/[slug]">["params"] }) {
  const { slug } = await params;
  if (!isSlug(slug)) notFound();
  const study = await loadStudy(slug);
  return <CaseStudyPage slug={slug} study={study} />;
}
