import Link from "next/link";

import { buttonClasses } from "@/components/ui/button-classes";

export default function NotFound() {
  return (
    <main id="main" className="container-page flex min-h-dvh flex-col justify-center gap-6">
      <p className="label-mono">404</p>
      <h1 className="text-h2 text-fg">This page doesn&apos;t exist.</h1>
      <p className="max-w-[48ch] text-fg-muted">The link may be old, or the page hasn&apos;t been built yet.</p>
      <div>
        <Link href="/" className={buttonClasses({ variant: "outline", size: "sm" })}>
          Back home
        </Link>
      </div>
    </main>
  );
}
