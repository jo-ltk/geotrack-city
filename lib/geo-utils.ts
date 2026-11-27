import type { Zone } from "@/types/asset";

type Position = [longitude: number, latitude: number];

/** Ray casting; `ring` and `point` are both [lng, lat]. */
export function pointInRing(point: Position, ring: Position[]): boolean {
  const [x, y] = point;
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

export function pointInPolygon(point: Position, rings: Position[][]): boolean {
  const [outer, ...holes] = rings;
  if (!outer || !pointInRing(point, outer)) return false;
  return !holes.some((hole) => pointInRing(point, hole));
}

export function findZone(point: Position, zones: Zone[]): Zone | null {
  return zones.find((zone) => pointInPolygon(point, zone.rings)) ?? null;
}

export function toLatLng([lng, lat]: Position): [number, number] {
  return [lat, lng];
}
