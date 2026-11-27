"use client";
import React, { Suspense } from "react";
import dynamic from "next/dynamic";
import UniversalLoader from "@/app/components/UniversalLoader";

const Lab = dynamic(() => import("@/app/components/chemistry/StoichiometryKineticsLab"), {
  ssr: false,
  loading: () => <UniversalLoader subject="chemistry" customMessage="Loading Stoichiometry & Kinetics Studio..." />,
});

export default function Page() {
  return (
    <Suspense fallback={<UniversalLoader subject="chemistry" customMessage="Loading Stoichiometry & Kinetics Studio..." />}>
      <Lab />
    </Suspense>
  );
}
