/**
 * Activity (PLAN.md §4.2, §5.4). Owner: ripple-grid.
 * Server component: the committed snapshot renders instantly as the Suspense fallback (same
 * layout, real data, no CLS), then the live calendar streams in from the 6 h remote cache.
 */

import { Suspense } from "react";

import { Section } from "@/components/ui/section";
import { lastDate, type ContributionCalendar } from "@/lib/github/calendar";
import {
  getContributions,
  getSnapshotContributions,
} from "@/lib/github/contributions";
import { seasonFor } from "@/lib/github/seasons";

import { ContributionGrid } from "./contribution-grid";

function Graph({ calendar }: { calendar: ContributionCalendar }) {
  return (
    <ContributionGrid
      calendar={calendar}
      season={seasonFor(lastDate(calendar))}
    />
  );
}

async function LiveGraph() {
  return <Graph calendar={await getContributions()} />;
}

export function Activity() {
  return (
    <Section id="activity" index={2} label="Activity" heading="GitHub activity">
      <div data-reveal>
        <Suspense fallback={<Graph calendar={getSnapshotContributions()} />}>
          <LiveGraph />
        </Suspense>
      </div>
    </Section>
  );
}
