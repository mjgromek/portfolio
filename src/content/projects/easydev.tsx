import type { Study } from "@/components/case-study/types";
import { EasyDevDiagram } from "@/components/diagrams/easydev-diagram";
import { InViewVideo } from "@/components/media";
import { projects } from "@/content/profile";

const hookTestsAlt =
  "Terminal output of the EasyDev hook test suite: 28 cases, each marked PASS, ending with '28 passed, 0 failed'. REFUSED and FAIL rows are the cases the hooks are meant to refuse or fail on.";
const hookTestsCaption =
  "A sped-up replay of a real run of ./hooks/test/run-hook-tests.sh (about 88 s in real time, compressed to 8 s). The suite truncates its own detail column, so some detail text is cut off in the original output. REFUSED and FAIL rows are expected: each is a case the hooks must refuse, and each one passed.";

const testRun = projects.easydev.testRun;

/** EasyDev case-study extras. The warsaw-air test run is part of the study, not its own project. */
export const study: Study = {
  media: {
    // Bento card only: a 16:10 crop (top-left) of the approved hook-tests poster. The study page keeps the full clip.
    card: {
      src: "/projects/easydev/card.webp",
      alt: "Start of a run of the EasyDev hook test suite: REFUSED and ALLOWED cases, each marked PASS.",
      width: 1440,
      height: 900,
    },
  },
  diagram: <EasyDevDiagram />,
  after: {
    outcome: (
      <>
        <figure className="mt-8 flex flex-col gap-3">
          {/* Terminal text is small: on narrow screens keep a readable width and let the clip scroll sideways. */}
          <div
            tabIndex={0}
            role="region"
            aria-label="Hook test replay (scrolls sideways on small screens)"
            className="overflow-x-auto rounded-xl border border-hairline"
          >
            <div className="min-w-[760px]">
              <InViewVideo
                sources={[
                  {
                    src: "/projects/easydev/hook-tests.webm",
                    type: "video/webm",
                  },
                  {
                    src: "/projects/easydev/hook-tests.mp4",
                    type: "video/mp4",
                  },
                ]}
                poster="/projects/easydev/hook-tests-poster.webp"
                width={2400}
                height={1620}
                label={hookTestsAlt}
              />
            </div>
          </div>
          <figcaption className="max-w-[68ch] text-sm text-fg-muted">
            {hookTestsCaption}
          </figcaption>
        </figure>
        {testRun ? (
          <div className="mt-8 flex max-w-[68ch] flex-col gap-3 border-t border-hairline pt-6">
            <h3 className="label-mono">Test run: warsaw-air-pipeline-test</h3>
            <p className="text-fg-muted">{testRun.objective.text}</p>
            <a
              href={testRun.repo}
              className="w-fit text-sm text-fg underline decoration-hairline underline-offset-4 transition-colors duration-[180ms] hover:decoration-fg"
            >
              Test-run repository
            </a>
          </div>
        ) : null}
      </>
    ),
  },
};
