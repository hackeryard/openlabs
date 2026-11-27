"use client";
import React, { Suspense } from "react";
import dynamic from "next/dynamic";
import UniversalLoader from "@/app/components/UniversalLoader";

const Lab = dynamic(() => import("@/app/components/physics/ForceFrictionNewtonLab"), {
  ssr: false,
  loading: () => <UniversalLoader subject="physics" customMessage="Loading Force, Friction & Newton Lab..." />,
});

export default function Page() {
  return (
    <Suspense fallback={<UniversalLoader subject="physics" customMessage="Loading Force, Friction & Newton Lab..." />}>
      <Lab />
    </Suspense>
  );
}
