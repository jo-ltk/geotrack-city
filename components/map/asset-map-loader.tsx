"use client";

import dynamic from "next/dynamic";

export const AssetMapLoader = dynamic(() => import("./asset-map"), {
  ssr: false,
  loading: () => (
    <p className="absolute inset-0 flex items-center justify-center">
      <span className="glass eyebrow rounded-full px-4 py-2">Loading map…</span>
    </p>
  ),
});
