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
  first?: boolean;
}

/*
  One pill in the joined filter row. Unfiltered, it reads as the field's name ("Status"); once
  set, it shows the chosen value with the header's live dot, so active filters stand out.
*/
function FilterSelect<T extends string>({
  label,
  allLabel,
  options,
  value,
  onChange,
  first = false,
}: FilterSelectProps<T>) {
  const items = [{ value: "all", label: allLabel }, ...options];
  const active = value !== "all";

  return (
    <Field className={`relative min-w-0 flex-1 ${first ? "" : "-ms-3"}`}>
      <FieldLabel className="sr-only">{label}</FieldLabel>
      <Select
        items={items}
        value={value}
        onValueChange={(next) => next && onChange(next as T | "all")}
      >
        <SelectTrigger
          className={`${pill} w-full min-w-0 justify-between pe-3 min-[400px]:pe-4 data-open:border-accent/70 ${
            first ? "ps-3 min-[400px]:ps-5" : "ps-5 min-[400px]:ps-6"
          } ${active ? "" : "text-muted-foreground"}`}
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
            className="hidden size-3.5 shrink-0 text-muted-foreground min-[400px]:block"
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
      {/* Search with Clear joined to its end, like the header's data pill and Sync. */}
      <div className="flex items-center">
        <Field className="min-w-0 flex-1">
          <FieldLabel className="sr-only">Search</FieldLabel>
          <InputGroup className="h-11 rounded-xl border-white/15 bg-[#171717] ps-4 pe-7">
            <Search aria-hidden="true" />
            <Input
              type="search"
              placeholder="Search assets by name or ID"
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
          className={`${pillCta} disabled:cursor-not-allowed disabled:border disabled:border-white/15 disabled:bg-[#171717] disabled:text-muted-foreground`}
        >
          <X className="size-4" aria-hidden="true" />
          <span className="max-[359px]:sr-only">Clear</span>
        </button>
      </div>

      <div className="flex">
        <FilterSelect
          first
          label="Category"
          allLabel="All categories"
          options={CATEGORY_OPTIONS}
          value={filters.category}
          onChange={(category) => onFiltersChange({ ...filters, category })}
        />
        <FilterSelect
          label="Status"
          allLabel="All statuses"
          options={STATUS_OPTIONS}
          value={filters.status}
          onChange={(status) => onFiltersChange({ ...filters, status })}
        />
        <FilterSelect
          label="Zone"
          allLabel="All zones"
          options={ZONE_OPTIONS}
          value={filters.zone}
          onChange={(zone) => onFiltersChange({ ...filters, zone })}
        />
      </div>
    </div>
  );
}
