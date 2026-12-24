"use client";

import dynamic from "next/dynamic";

const ExperimentHarness = dynamic(
  () =>
    import(
      "@/components/river/experiments/phase-3/experiment-harness"
    ).then((mod) => mod.ExperimentHarness),
  { ssr: false },
);

export default function Phase3ExperimentsPage() {
  return <ExperimentHarness />;
}
