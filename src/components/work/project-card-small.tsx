import Image from "next/image";
import { Tag } from "@/components/ui/tag";
import { Todo } from "@/components/ui/todo";
import { isTodo, type ProjectCard } from "@/content/profile";

/**
 * Smaller Selected Work card (no case study): screenshot, one-liner, stack, repo link.
 * The live link renders only once `card.live` stops being a Todo.
 * `image` comes from the visuals workstream (public/projects/…); until then a labelled placeholder shows.
 */
export function ProjectCardSmall({
  card,
  image,
  className = "",
}: {
  card: ProjectCard;
  image?: { src: string; alt: string; width: number; height: number };
  className?: string;
}) {
  const live = card.live && !isTodo(card.live) ? card.live : null;
  return (
    <article
      className={`edge-highlight grid gap-6 rounded-card border border-hairline bg-surface-1 p-5 sm:grid-cols-[1fr_1.1fr] sm:items-center sm:p-6 ${className}`}
    >
      <div className="flex flex-col gap-4">
        <p className="label-mono">Also built</p>
        <h3 className="text-xl leading-tight font-medium tracking-tight text-fg">{card.title}</h3>
        <p className="text-fg-muted">{card.oneLiner.text}</p>
        <ul className="flex flex-wrap gap-2" aria-label="Stack">
          {card.stack.map((s) => (
            <li key={s}>
              <Tag>{s}</Tag>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-sm">
          <a
            href={card.repo}
            className="text-fg underline decoration-hairline underline-offset-4 transition-colors duration-[180ms] hover:decoration-fg"
          >
            Repository
          </a>
          {live ? (
            <a
              href={live}
              className="text-fg underline decoration-hairline underline-offset-4 transition-colors duration-[180ms] hover:decoration-fg"
            >
              Live demo
            </a>
          ) : null}
        </div>
        {!live && isTodo(card.live) ? <Todo note={card.live.todo} /> : null}
      </div>
      {image ? (
        <Image
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          sizes="(min-width: 1024px) 480px, 90vw"
          className="w-full rounded-xl border border-hairline"
        />
      ) : (
        <div className="flex aspect-[16/10] items-center justify-center rounded-xl border border-dashed border-hairline p-4">
          <Todo note="Ile zostaje screenshot from visuals (after contact-sheet approval)" />
        </div>
      )}
    </article>
  );
}
