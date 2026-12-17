export default function Home() {
  return (
    <main className="container-page flex min-h-dvh flex-col justify-center gap-4">
      <p className="label-mono">00 / Foundations</p>
      <h1 className="text-display">Michał Gromek</h1>
      <p className="max-w-[68ch] text-fg-muted">
        Foundations in progress. Live status at <a className="underline underline-offset-4" href="/progress">/progress</a>.
      </p>
    </main>
  );
}
