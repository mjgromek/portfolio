import { ogImage, ogSize } from "@/components/media/og";
import { projectOrder, projects, type ProjectSlug } from "@/content/profile";

export const size = ogSize;
export const contentType = "image/png";
export const alt = "Case study by Michał Gromek";

export function generateStaticParams() {
  return projectOrder.map((slug) => ({ slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = projects[slug as ProjectSlug];
  if (!p) return ogImage({ eyebrow: "Michał Gromek", title: "Case study", body: "" });
  return ogImage({
    eyebrow: `Case study ${String(p.index).padStart(2, "0")} · Michał Gromek`,
    title: p.title,
    body: p.oneLiner.text,
    chips: p.stack.slice(0, 5),
  });
}
