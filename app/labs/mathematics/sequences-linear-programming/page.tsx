"use client";
import React, { Suspense } from "react";
import dynamic from "next/dynamic";
import UniversalLoader from "@/app/components/UniversalLoader";

const Lab = dynamic(() => import("@/app/components/mathematics/SequencesLinearProgrammingLab"), {
  ssr: false,
  loading: () => <UniversalLoader subject="mathematics" customMessage="Loading Sequences & Linear Programming Studio..." />,
});

export default function Page() {
  return (
    <Suspense fallback={<UniversalLoader subject="mathematics" customMessage="Loading Sequences & Linear Programming Studio..." />}>
      <Lab />
    </Suspense>
  );
}
