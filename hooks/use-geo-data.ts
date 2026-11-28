"use client";

import { useCallback, useEffect, useState } from "react";
import { loadGeoData } from "@/lib/data";
import type { GeoData } from "@/types/asset";

export type GeoDataState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | ({ status: "ready" } & GeoData);

export function useGeoData() {
  const [state, setState] = useState<GeoDataState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    loadGeoData().then(
      (data) => {
        if (!cancelled) setState({ status: "ready", ...data });
      },
      (error: unknown) => {
        if (!cancelled) {
          const message = error instanceof Error ? error.message : "Unknown error.";
          setState({ status: "error", message });
        }
      },
    );
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const retry = useCallback(() => {
    setState({ status: "loading" });
    setAttempt((n) => n + 1);
  }, []);

  return [state, retry] as const;
}
