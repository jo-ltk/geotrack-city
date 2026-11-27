"use client";

import type { CSSProperties } from "react";
import { Search, X } from "lucide-react";
import { Button } from "@ui-sdk/react/button";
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
}

function FilterSelect<T extends string>({
  label,
  allLabel,
  options,
  value,
  onChange,
}: FilterSelectProps<T>) {
  const items = [{ value: "all", label: allLabel }, ...options];

  return (
    <Field className="min-w-0">
      <FieldLabel>{label}</FieldLabel>
      <Select
        items={items}
        value={value}
        onValueChange={(next) => next && onChange(next as T | "all")}
      >
        <SelectTrigger>
          <SelectValue />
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
    <div className="grid grid-cols-2 items-end gap-3 md:grid-cols-4 lg:grid-cols-2">
      <Field className="col-span-full">
        <FieldLabel>Search</FieldLabel>
        <InputGroup>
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
      <FilterSelect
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
      <Button
        data-variant="outline"
        onClick={onClear}
        disabled={!hasActiveFilters}
      >
        <X aria-hidden="true" />
        Clear filters
      </Button>
    </div>
  );
}
