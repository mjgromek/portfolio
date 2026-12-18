/**
 * Project name as a wordmark, and a claim sentence with the name in full white (shared by the
 * Selected Work rows and the hero git-log preview). Pure: no profile import, safe in client bundles.
 */

import Image from "next/image";

/** The claim with the project's name in full white and the rest muted (the hero's two-tone voice). */
export function Claim({ text, name }: { text: string; name: string }) {
  const i = text.indexOf(name);
  if (i < 0) return <>{text}</>;
  return (
    <>
      <span className="text-fg-muted">{text.slice(0, i)}</span>
      {name}
      <span className="text-fg-muted">{text.slice(i + name.length)}</span>
    </>
  );
}

/**
 * The project's name as a wordmark. Only real identity is used: EasyDev's mark comes from its repo
 * (assets/easydev-logo.png, MIT); AutoStyler++'s "++" is part of its name. No invented logos.
 */
export function Wordmark({ slug, name }: { slug: string; name: string }) {
  if (slug === "easydev") {
    return (
      <span className="inline-flex items-center gap-[0.28em]">
        <Image src="/projects/easydev/mark.webp" alt="" width={188} height={120} className="h-[0.86em] w-auto" />
        {name}
      </span>
    );
  }
  if (name.endsWith("++")) {
    return (
      <>
        {name.slice(0, -2)}
        <span className="text-accent">++</span>
      </>
    );
  }
  return <>{name}</>;
}
