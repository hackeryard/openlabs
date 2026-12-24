"use client";
import React, { Suspense } from "react";
import dynamic from "next/dynamic";
import UniversalLoader from "@/app/components/UniversalLoader";

const Lab = dynamic(() => import("@/app/components/biology/EcologyEvolutionLab"), {
  ssr: false,
  loading: () => <UniversalLoader subject="biology" customMessage="Loading Ecology & Evolution Lab..." />,
});

export default function Page() {
  return (
    <Suspense fallback={<UniversalLoader subject="biology" customMessage="Loading Ecology & Evolution Lab..." />}>
      <Lab />
    </Suspense>
  );
}
