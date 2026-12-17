/**
 * /lab: Day 1 design checkpoint (PLAN.md §6 step 7). Michał picks layout × accent × headline here,
 * then the lead records the choice and deletes this folder. 404 in production; never indexed.
 */

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Nav } from "@/components/nav/nav";
import { SelectedWork } from "@/components/work/selected-work";

import { LabHarness } from "./picker";

export const metadata: Metadata = {
  title: "Lab",
  robots: { index: false, follow: false },
};

export default function LabPage() {
  if (process.env.VERCEL_ENV === "production") notFound();
  return (
    <Suspense fallback={null}>
      <LabHarness nav={<Nav />} below={<SelectedWork />} />
    </Suspense>
  );
}
