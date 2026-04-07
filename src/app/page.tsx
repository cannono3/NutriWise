"use client";

import dynamic from "next/dynamic";

const NutriWise = dynamic(() => import("./NutriWise"), { ssr: false });

export default function Page() {
  return <NutriWise />;
}
