"use client";
import React, { Suspense } from "react";
import dynamic from "next/dynamic";
import UniversalLoader from "@/app/components/UniversalLoader";

const Lab = dynamic(() => import("@/app/components/chemistry/AcidsBasesPhLab"), {
  ssr: false,
  loading: () => <UniversalLoader subject="chemistry" customMessage="Loading Acids, Bases & pH Lab..." />,
});

export default function Page() {
  return (
    <Suspense fallback={<UniversalLoader subject="chemistry" customMessage="Loading Acids, Bases & pH Lab..." />}>
      <Lab />
    </Suspense>
  );
}
