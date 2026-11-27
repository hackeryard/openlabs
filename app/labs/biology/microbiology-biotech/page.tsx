"use client";
import React, { Suspense } from "react";
import dynamic from "next/dynamic";
import UniversalLoader from "@/app/components/UniversalLoader";

const Lab = dynamic(() => import("@/app/components/biology/MicrobiologyBiotechLab"), {
  ssr: false,
  loading: () => <UniversalLoader subject="biology" customMessage="Loading Microbiology, PCR & Gel Lab..." />,
});

export default function Page() {
  return (
    <Suspense fallback={<UniversalLoader subject="biology" customMessage="Loading Microbiology, PCR & Gel Lab..." />}>
      <Lab />
    </Suspense>
  );
}
