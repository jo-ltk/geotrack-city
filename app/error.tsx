"use client";

import { useEffect } from "react";
import { RotateCw } from "lucide-react";
import { Button } from "@ui-sdk/react/button";

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="terrain-hero flex flex-1 items-center justify-center px-4 py-16">
      <div role="alert" className="glass max-w-md space-y-4 rounded-[1.75rem] p-6 sm:p-8">
        <p className="eyebrow">GeoTrack</p>
        <h1 className="font-display text-2xl font-semibold">Something went wrong</h1>
        <p className="text-sm text-muted-foreground">
          The dashboard hit an unexpected error and stopped rendering. Try again, or reload the page
          if the problem continues.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button type="button" onClick={retry}>
            <RotateCw aria-hidden="true" />
            Try again
          </Button>
          <Button type="button" data-variant="ghost" onClick={() => window.location.reload()}>
            Reload page
          </Button>
        </div>
      </div>
    </main>
  );
}
