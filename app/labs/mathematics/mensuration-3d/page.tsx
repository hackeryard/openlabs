"use client";
import React, { Suspense } from "react";
import dynamic from "next/dynamic";
import UniversalLoader from "@/app/components/UniversalLoader";

const Lab = dynamic(() => import("@/app/components/mathematics/Mensuration3DLab"), {
  ssr: false,
  loading: () => <UniversalLoader subject="mathematics" customMessage="Loading 3D Mensuration & Nets Lab..." />,
});

export default function Page() {
  return (
    <Suspense fallback={<UniversalLoader subject="mathematics" customMessage="Loading 3D Mensuration & Nets Lab..." />}>
      <Lab />
    </Suspense>
  );
}
