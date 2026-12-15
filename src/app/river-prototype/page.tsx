"use client";

import dynamic from "next/dynamic";

const R3FRiverPrototype = dynamic(
  () =>
    import("@/components/river/r3f-prototype/r3f-prototype").then(
      (mod) => mod.R3FRiverPrototype,
    ),
  { ssr: false },
);

export default function RiverPrototypePage() {
  return <R3FRiverPrototype />;
}
