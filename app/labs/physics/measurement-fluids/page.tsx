"use client";
import React, { Suspense } from "react";
import dynamic from "next/dynamic";
import UniversalLoader from "@/app/components/UniversalLoader";

const Lab = dynamic(() => import("@/app/components/physics/MeasurementFluidsLab"), {
  ssr: false,
  loading: () => <UniversalLoader subject="physics" customMessage="Loading Measurement & Fluids Lab..." />,
});

export default function Page() {
  return (
    <Suspense fallback={<UniversalLoader subject="physics" customMessage="Loading Measurement & Fluids Lab..." />}>
      <Lab />
    </Suspense>
  );
}
