import type { ReactNode, Ref } from "react";
import { MapPin, MousePointerClick } from "lucide-react";
import { Button } from "@ui-sdk/react/button";
import { Panel } from "@/components/ui/panel";
import {
  CATEGORY_OPTIONS,
  STATUS_COLORS,
  STATUS_OPTIONS,
  ZONE_OPTIONS,
  labelFor,
} from "@/lib/constants";
import { formatCoordinates, formatDate } from "@/lib/format";
import type { Asset } from "@/types/asset";
import { AssetEmptyState } from "./asset-empty-state";

interface AssetDetailsProps {
  asset: Asset | null;
  ref?: Ref<HTMLElement>;
  className?: string;
  onShowOnMap: () => void;
}

function Detail({
  term,
  children,
  wide = false,
}: {
  term: string;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <div className={`min-w-0 space-y-0.5 ${wide ? "col-span-full" : ""}`}>
      <dt className="font-mono text-[0.625rem] tracking-[0.12em] text-muted-foreground uppercase">
        {term}
      </dt>
      <dd className="text-sm break-words text-foreground">{children}</dd>
    </div>
  );
}

function orNotRecorded(value: string | null) {
  return value ?? <span className="text-muted-foreground">Not recorded</span>;
}

export function AssetDetails({ asset, ref, className = "", onShowOnMap }: AssetDetailsProps) {
  return (
    <Panel
      ref={ref}
      title="Asset Details"
      titleId="asset-details-heading"
      eyebrow="Selection"
      className={`${className} ${asset ? "" : "max-lg:hidden"}`}
      headerClassName={asset ? "" : "lg:sr-only"}
      aside={
        asset ? (
          <Button type="button" data-size="sm" onClick={onShowOnMap} className="shrink-0 lg:hidden">
            <MapPin aria-hidden="true" />
            Show on map
          </Button>
        ) : undefined
      }
    >
      {asset ? (
        // Container queries: the card is full width below lg and a variable-width bar from lg.
        // Focusable so keyboard users can scroll it when the record overflows the floating bar.
        <div
          key={asset.id}
          tabIndex={0}
          role="group"
          aria-label={`${asset.name} record`}
          className="@container animate-rise focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-4 sm:px-5 sm:pb-5 [animation-duration:0.5s]"
        >
          <div className="space-y-4 @xl:grid @xl:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] @xl:items-start @xl:gap-x-6 @xl:space-y-0 @3xl:grid-cols-[minmax(0,16rem)_minmax(0,1fr)]">
            <div className="space-y-2 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4 @xl:sticky @xl:top-0">
              <h3 className="font-display text-lg leading-snug font-semibold">
                {asset.name}
              </h3>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-md border border-white/10 px-2 py-0.5 font-mono text-muted-foreground">
                  <span className="sr-only">Asset ID </span>
                  {asset.id}
                </span>
                <span className="flex items-center gap-1.5 rounded-full border border-white/10 px-2.5 py-0.5">
                  <span
                    aria-hidden="true"
                    className="size-2 rounded-full"
                    style={{ backgroundColor: STATUS_COLORS[asset.status] }}
                  />
                  <span className="sr-only">Status </span>
                  {labelFor(STATUS_OPTIONS, asset.status)}
                </span>
              </div>
              <dl className="mt-4! grid grid-cols-2 gap-x-4 gap-y-3 border-t border-white/[0.08] pt-3.5 @md:grid-cols-3 @xl:grid-cols-1">
                <Detail term="Category">
                  {labelFor(CATEGORY_OPTIONS, asset.category)}
                </Detail>
                <Detail term="Zone">{labelFor(ZONE_OPTIONS, asset.zone)}</Detail>
                <Detail term="Installed">
                  {orNotRecorded(asset.installationDate && formatDate(asset.installationDate))}
                </Detail>
              </dl>
            </div>
            {/* Side by side, the top padding matches the card's (1rem + 1px border) to align rows. */}
            <dl className="grid grid-cols-1 items-start gap-x-5 gap-y-3.5 @md:grid-cols-2 @xl:grid-cols-1 @xl:pt-[calc(1rem+1px)] @4xl:grid-cols-2">
              <Detail term="Coordinates">
                <span className="font-mono text-[0.8125rem]">
                  {formatCoordinates(asset.coordinates)}
                </span>
              </Detail>
              <Detail term="Address">{orNotRecorded(asset.address)}</Detail>
              <Detail term="Description" wide>
                <span className="text-white/80">{orNotRecorded(asset.description)}</span>
              </Detail>
            </dl>
          </div>
        </div>
      ) : (
        <AssetEmptyState
          icon={MousePointerClick}
          className="lg:flex-row lg:items-center lg:justify-start lg:gap-4 lg:px-4 lg:py-3 lg:text-left [&_p+p]:lg:max-w-none"
          title="Select an asset"
          description="Asset information will appear here after selecting a map marker or asset record."
        />
      )}
    </Panel>
  );
}
