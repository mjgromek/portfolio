import type { Study } from "@/components/case-study/types";
import { EasyDevDiagram } from "@/components/diagrams/easydev-diagram";
import { projects } from "@/content/profile";

const testRun = projects.easydev.testRun;

/** EasyDev case-study extras. The warsaw-air test run is part of the study, not its own project. */
export const study: Study = {
  diagram: <EasyDevDiagram />,
  after: {
    outcome: testRun ? (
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
    ) : null,
  },
};
