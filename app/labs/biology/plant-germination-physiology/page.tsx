"use client";
import React, { Suspense } from "react";
import dynamic from "next/dynamic";
import UniversalLoader from "@/app/components/UniversalLoader";

const Lab = dynamic(() => import("@/app/components/biology/PlantGerminationPhysiologyLab"), {
  ssr: false,
  loading: () => <UniversalLoader subject="biology" customMessage="Loading Plant Germination & Transpiration Lab..." />,
});

export default function Page() {
  return (
    <Suspense fallback={<UniversalLoader subject="biology" customMessage="Loading Plant Germination & Transpiration Lab..." />}>
      <Lab />
    </Suspense>
  );
}
