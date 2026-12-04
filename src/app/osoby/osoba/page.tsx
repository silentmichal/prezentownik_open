"use client";

import { Suspense } from "react";
import { PageLoader } from "@/components/ui";
import { PersonDetail } from "./PersonDetail";

export default function PersonDetailPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <PersonDetail />
    </Suspense>
  );
}
