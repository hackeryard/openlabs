"use client";
import React, { Suspense } from "react";
import dynamic from "next/dynamic";
import UniversalLoader from "@/app/components/UniversalLoader";

const Lab = dynamic(() => import("@/app/components/physics/MirrorsShadowsLab"), {
  ssr: false,
  loading: () => <UniversalLoader subject="physics" customMessage="Loading Mirrors, Shadows & Eye Optics Lab..." />,
});

export default function Page() {
  return (
    <Suspense fallback={<UniversalLoader subject="physics" customMessage="Loading Mirrors, Shadows & Eye Optics Lab..." />}>
      <Lab />
    </Suspense>
  );
}
