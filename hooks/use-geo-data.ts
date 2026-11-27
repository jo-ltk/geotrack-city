"use client";

import { useEffect, useState } from "react";
import { loadGeoData } from "@/lib/data";
import type { Asset, Zone } from "@/types/asset";

type GeoDataState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; assets: Asset[]; zones: Zone[] };

export function useGeoData(): GeoDataState {
  const [state, setState] = useState<GeoDataState>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    loadGeoData()
      .then((data) => !cancelled && setState({ status: "ready", ...data }))
      .catch(() => !cancelled && setState({ status: "error" }));
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}
