"use client";
import React, { Suspense } from "react";
import dynamic from "next/dynamic";
import UniversalLoader from "@/app/components/UniversalLoader";

const Lab = dynamic(() => import("@/app/components/physics/HeatCalorimetryLab"), {
  ssr: false,
  loading: () => <UniversalLoader subject="physics" customMessage="Loading Heat & Calorimetry Lab..." />,
});

export default function Page() {
  return (
    <Suspense fallback={<UniversalLoader subject="physics" customMessage="Loading Heat & Calorimetry Lab..." />}>
      <Lab />
    </Suspense>
  );
}
