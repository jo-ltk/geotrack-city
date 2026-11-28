"use client";

import type { CSSProperties } from "react";
import { ChevronDown, Search, X } from "lucide-react";
import { Field, FieldLabel } from "@ui-sdk/react/field";
import { Input, InputClear, InputGroup } from "@ui-sdk/react/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectTrigger,
  SelectValue,
} from "@ui-sdk/react/select";
import { liveDot, pill, pillCta } from "@/components/ui/pill";
import {
  CATEGORY_OPTIONS,
  STATUS_OPTIONS,
  ZONE_OPTIONS,
} from "@/lib/constants";
import type { AssetFilters } from "@/types/asset";

interface AssetFiltersProps {
  filters: AssetFilters;
  hasActiveFilters: boolean;
  onFiltersChange: (filters: AssetFilters) => void;
  onClear: () => void;
}

interface FilterSelectProps<T extends string> {
  label: string;
  allLabel: string;
  options: { value: T; label: string }[];
  value: T | "all";
  onChange: (value: T | "all") => void;
  className?: string;
}

// Unfiltered, a pill shows the field's name ("Status"); once set, the chosen value and a dot.
function FilterSelect<T extends string>({
  label,
  allLabel,
  options,
  value,
  onChange,
  className = "",
}: FilterSelectProps<T>) {
  const items: { value: T | "all"; label: string }[] = [{ value: "all", label: allLabel }, ...options];
  const active = value !== "all";

  return (
    <Field className={`relative min-w-0 ${className}`}>
      <FieldLabel className="sr-only">{label}</FieldLabel>
      <Select
        items={items}
        value={value}
        onValueChange={(next) => {
          // Map the select's plain value back to one of our typed options instead of casting it.
          const item = items.find((option) => option.value === next);
          if (item) onChange(item.value);
        }}
      >
        <SelectTrigger
          className={`${pill} w-full min-w-0 justify-between ps-5 pe-3 sm:pe-4 data-open:border-accent/70 ${
            active ? "" : "text-muted-foreground"
          }`}
        >
          <span className="flex min-w-0 items-center gap-2">
            {active && (
              <span aria-hidden="true" className={liveDot} />
            )}
            <SelectValue className="truncate">
              {(state) => (active ? state.label : label)}
            </SelectValue>
          </span>
          <ChevronDown
            className="hidden size-3.5 shrink-0 text-muted-foreground sm:block"
            aria-hidden="true"
          />
        </SelectTrigger>
        <SelectContent sideOffset={8} collisionPadding={8}>
          {items.map((item, index) => (
            <SelectItem
              key={item.value}
              value={item.value}
              style={{ "--i": index } as CSSProperties}
            >
              {item.label}
              <SelectItemIndicator />
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}

export function AssetFilterControls({
  filters,
  hasActiveFilters,
  onFiltersChange,
  onClear,
}: AssetFiltersProps) {
  return (
    <div className="flex flex-col gap-2.5">
      {/* Clear resets the search and all three filters. */}
      <div className="flex items-center">
        <Field className="min-w-0 flex-1">
          <FieldLabel className="sr-only">Search assets by name, ID or address</FieldLabel>
          <InputGroup className="h-11 rounded-xl border-white/15 bg-pill ps-3 pe-5 sm:ps-4 sm:pe-6">
            <Search aria-hidden="true" />
            <Input
              type="search"
              placeholder="Name, ID or address"
              className="text-ellipsis placeholder:text-sm"
              value={filters.query}
              onValueChange={(query) => onFiltersChange({ ...filters, query })}
            />
            <InputClear aria-label="Clear search" />
          </InputGroup>
        </Field>
        <button
          type="button"
          onClick={onClear}
          disabled={!hasActiveFilters}
          aria-label="Clear filters"
          className={`${pillCta} disabled:cursor-not-allowed disabled:border disabled:border-white/15 disabled:bg-pill disabled:text-muted-foreground`}
        >
          <X className="size-4" aria-hidden="true" />
          <span className="max-sm:sr-only">Clear</span>
        </button>
      </div>

      {/*
        In a narrow explorer, Category takes its own row and Status and Zone share the next, so long
        values like "Waste Collection Point" have room. From 36rem the three join in one row.
      */}
      <div className="@container">
        <div className="flex flex-col gap-2 @xl:flex-row @xl:gap-0">
          <FilterSelect
            className="@xl:flex-auto"
            label="Category"
            allLabel="All categories"
            options={CATEGORY_OPTIONS}
            value={filters.category}
            onChange={(category) => onFiltersChange({ ...filters, category })}
          />
          <div className="flex min-w-0 @xl:contents">
            <FilterSelect
              className="flex-auto @xl:-ms-3"
              label="Status"
              allLabel="All statuses"
              options={STATUS_OPTIONS}
              value={filters.status}
              onChange={(status) => onFiltersChange({ ...filters, status })}
            />
            <FilterSelect
              className="-ms-3 flex-auto"
              label="Zone"
              allLabel="All zones"
              options={ZONE_OPTIONS}
              value={filters.zone}
              onChange={(zone) => onFiltersChange({ ...filters, zone })}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
