"use client";

import type { CSSProperties } from "react";
import { Layers } from "lucide-react";
import { Field, FieldLabel } from "@ui-sdk/react/field";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@ui-sdk/react/popover";
import { Switch, SwitchThumb } from "@ui-sdk/react/switch";
import { ASSET_LAYERS, GEOGRAPHIC_LAYERS } from "@/lib/constants";
import type { LayerId, LayerVisibility } from "@/types/asset";

interface LayerControlsProps {
  visibility: LayerVisibility;
  onVisibilityChange: (id: LayerId, visible: boolean) => void;
}

interface LayerGroupProps extends LayerControlsProps {
  title: string;
  layers: { id: LayerId; label: string }[];
  order: number;
}

function LayerGroup({
  title,
  layers,
  order,
  visibility,
  onVisibilityChange,
}: LayerGroupProps) {
  return (
    <fieldset
      className="space-y-0.5"
      style={{ "--i": order } as CSSProperties}
    >
      <legend className="eyebrow mb-1.5 text-[0.625rem] text-muted-foreground">
        {title}
      </legend>
      {layers.map((layer) => (
        <Field
          key={layer.id}
          className="flex-row items-center justify-between gap-4 rounded-xl px-1 py-1.5"
        >
          <FieldLabel>{layer.label}</FieldLabel>
          <Switch
            checked={visibility[layer.id]}
            onCheckedChange={(checked) => onVisibilityChange(layer.id, checked)}
          >
            <SwitchThumb />
          </Switch>
        </Field>
      ))}
    </fieldset>
  );
}

export function LayerControls(props: LayerControlsProps) {
  return (
    <Popover>
      <PopoverTrigger data-variant="glass">
        <Layers aria-hidden="true" />
        Layers
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={10}
        className="w-[min(19rem,calc(100vw-2rem))]"
      >
        <div data-stagger className="flex flex-col gap-4">
          <div style={{ "--i": 0 } as CSSProperties}>
            <PopoverTitle>Map layers</PopoverTitle>
            <PopoverDescription>Choose what appears on the map.</PopoverDescription>
          </div>
          <LayerGroup
            title="Asset categories"
            layers={ASSET_LAYERS}
            order={1}
            {...props}
          />
          <LayerGroup
            title="Geographic layers"
            layers={GEOGRAPHIC_LAYERS}
            order={2}
            {...props}
          />
        </div>
      </PopoverContent>
    </Popover>
  );
}
