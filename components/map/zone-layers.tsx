"use client";

import { Pane, Polygon, Tooltip } from "react-leaflet";
import { ZONE_BORDER_COLOR } from "@/lib/constants";
import { toLatLng } from "@/lib/geo-utils";
import type { Zone } from "@/types/asset";

export function ZoneLayers({ zones }: { zones: Zone[] }) {
  return (
    <Pane name="zones" style={{ zIndex: 400 }}>
      {zones.map((zone) => (
        <Polygon
          key={zone.slug}
          pane="zones"
          positions={zone.rings.map((ring) => ring.map(toLatLng))}
          pathOptions={{
            color: ZONE_BORDER_COLOR,
            weight: 2,
            fillColor: ZONE_BORDER_COLOR,
            fillOpacity: 0.06,
          }}
        >
          <Tooltip permanent direction="center" className="zone-label">
            {zone.name}
          </Tooltip>
        </Polygon>
      ))}
    </Pane>
  );
}
