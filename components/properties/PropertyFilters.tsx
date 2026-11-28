"use client";

import { Select } from "@/components/ui/Input";
import { MultiSelect } from "@/components/ui/MultiSelect";
import { Button } from "@/components/ui/Button";
import { humanize } from "@/lib/utils";
import type { PropertyFilterOptions } from "@/services/properties/properties.service";
import {
  BATHROOM_OPTIONS,
  BEDROOM_OPTIONS,
  PROPERTY_TYPES,
} from "@/schemas/propertySubmission.schema";

export interface PropertyFilterValues {
  offeringType: string;
  category: string;
  type: string[];
  bedrooms: string[];
  bathrooms: string[];
  furnishingType: string;
  emirate: string;
  city: string;
  area: string;
  locality: string;
  building: string;
  developer: string;
  state: string;
  dealStatus: string;
  completionStatus: string;
  verificationStatus: string;
  agent: string;
  priceFrom: string;
  priceTo: string;
  sizeFrom: string;
  sizeTo: string;
}

export const EMPTY_PROPERTY_FILTERS: PropertyFilterValues = {
  offeringType: "",
  category: "",
  type: [],
  bedrooms: [],
  bathrooms: [],
  furnishingType: "",
  emirate: "",
  city: "",
  area: "",
  locality: "",
  building: "",
  developer: "",
  state: "",
  dealStatus: "",
  completionStatus: "",
  verificationStatus: "",
  agent: "",
  priceFrom: "",
  priceTo: "",
  sizeFrom: "",
  sizeTo: "",
};

const EMIRATE_LABELS: Record<string, string> = {
  dubai: "Dubai",
  abu_dhabi: "Abu Dhabi",
  northern_emirates: "Northern Emirates",
};

const STATE_LABELS: Record<string, string> = {
  live: "Live",
  takendown: "Taken down",
  draft: "Draft",
  archived: "Archived",
  unpublished: "Unpublished",
};

const COMPLETION_LABELS: Record<string, string> = {
  completed: "Completed",
  off_plan: "Off-plan",
  off_plan_primary: "Off-plan (primary)",
  completed_primary: "Completed (primary)",
};

const SALE_PRICE_RANGES = [
  { id: "any", label: "Any price", from: "", to: "" },
  { id: "under-500k", label: "Under 500,000", from: "", to: "500000" },
  { id: "500k-1m", label: "500,000 – 1,000,000", from: "500000", to: "1000000" },
  { id: "1m-2m", label: "1,000,000 – 2,000,000", from: "1000000", to: "2000000" },
  { id: "2m-5m", label: "2,000,000 – 5,000,000", from: "2000000", to: "5000000" },
  { id: "5m-10m", label: "5,000,000 – 10,000,000", from: "5000000", to: "10000000" },
  { id: "above-10m", label: "Above 10,000,000", from: "10000000", to: "" },
];

const RENT_PRICE_RANGES = [
  { id: "any", label: "Any price", from: "", to: "" },
  { id: "under-50k", label: "Under 50,000 / year", from: "", to: "50000" },
  { id: "50k-100k", label: "50,000 – 100,000 / year", from: "50000", to: "100000" },
  { id: "100k-200k", label: "100,000 – 200,000 / year", from: "100000", to: "200000" },
  { id: "200k-350k", label: "200,000 – 350,000 / year", from: "200000", to: "350000" },
  { id: "350k-500k", label: "350,000 – 500,000 / year", from: "350000", to: "500000" },
  { id: "above-500k", label: "Above 500,000 / year", from: "500000", to: "" },
];

function priceRanges(offeringType: string) {
  if (offeringType === "rent") return RENT_PRICE_RANGES;
  if (offeringType === "sale") return SALE_PRICE_RANGES;
  return [
    { id: "any", label: "Any price", from: "", to: "" },
    ...SALE_PRICE_RANGES.filter((range) => range.id !== "any").map((range) => ({
      ...range,
      id: `sale-${range.id}`,
      label: `Sale · ${range.label}`,
    })),
    ...RENT_PRICE_RANGES.filter((range) => range.id !== "any").map((range) => ({
      ...range,
      id: `rent-${range.id}`,
      label: `Rent · ${range.label}`,
    })),
  ];
}

function labelFor(value: string, labels: Record<string, string>): string {
  return labels[value] ?? humanize(value.replace(/-/g, " "));
}

function bedroomLabel(value: string): string {
  if (value.toLowerCase() === "studio") return "Studio";
  if (/^\d+$/.test(value)) return `${value} BR`;
  return labelFor(value, {});
}

function bathroomLabel(value: string): string {
  if (value.toLowerCase() === "none") return "None";
  if (/^\d+$/.test(value)) return value;
  return labelFor(value, {});
}

function digits(value: string): string {
  return value.replace(/[^\d]/g, "");
}

export function countActivePropertyFilters(filters: PropertyFilterValues): number {
  let count = 0;
  if (filters.offeringType) count += 1;
  if (filters.category) count += 1;
  if (filters.type.length) count += 1;
  if (filters.bedrooms.length) count += 1;
  if (filters.bathrooms.length) count += 1;
  if (filters.furnishingType) count += 1;
  if (filters.emirate) count += 1;
  if (filters.city) count += 1;
  if (filters.area) count += 1;
  if (filters.locality) count += 1;
  if (filters.building) count += 1;
  if (filters.developer) count += 1;
  if (filters.state) count += 1;
  if (filters.dealStatus) count += 1;
  if (filters.completionStatus) count += 1;
  if (filters.verificationStatus) count += 1;
  if (filters.agent) count += 1;
  if (filters.priceFrom || filters.priceTo) count += 1;
  if (filters.sizeFrom || filters.sizeTo) count += 1;
  return count;
}

function FieldLabel({ children }: { children: string }) {
  return (
    <label className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
      {children}
    </label>
  );
}

function SectionTitle({ children }: { children: string }) {
  return (
    <p className="col-span-full mt-1 text-[10px] font-semibold uppercase tracking-wider text-neutral-500 first:mt-0">
      {children}
    </p>
  );
}

function toOptions(values: string[], label: (value: string) => string) {
  return values.map((value) => ({ value, label: label(value) }));
}

export function PropertyFilters({
  filters,
  options,
  loading,
  onChange,
  onClear,
}: {
  filters: PropertyFilterValues;
  options: PropertyFilterOptions | undefined;
  loading: boolean;
  onChange: (next: PropertyFilterValues) => void;
  onClear: () => void;
}) {
  const patch = (partial: Partial<PropertyFilterValues>) => onChange({ ...filters, ...partial });
  const pick = (live: string[] | undefined, fallback: string[]) =>
    options ? (live ?? []) : fallback;
  const types = pick(options?.types, PROPERTY_TYPES);
  const bedrooms = pick(options?.bedrooms, BEDROOM_OPTIONS);
  const bathrooms = pick(options?.bathrooms, BATHROOM_OPTIONS);
  const categories = pick(options?.categories, ["residential", "commercial"]);
  const furnishingTypes = pick(options?.furnishingTypes, ["furnished", "unfurnished", "semi-furnished"]);
  const states = pick(options?.states, ["live", "draft", "takendown", "archived", "unpublished"]);
  const completionStatuses = pick(options?.completionStatuses, [
    "completed",
    "off_plan",
    "off_plan_primary",
    "completed_primary",
  ]);
  const verificationStatuses = options?.verificationStatuses ?? [];
  const emirates = pick(options?.emirates, ["dubai", "abu_dhabi", "northern_emirates"]);
  const cities = options?.cities ?? [];
  const areas = options?.areas ?? [];
  const localities = options?.localities ?? [];
  const buildings = options?.buildings ?? [];
  const developers = options?.developers ?? [];
  const agents = options?.agents ?? [];
  const ranges = priceRanges(filters.offeringType);
  const matchedRange = ranges.find(
    (range) => range.from === filters.priceFrom && range.to === filters.priceTo,
  );
  const pricePreset = matchedRange?.id ?? (filters.priceFrom || filters.priceTo ? "custom" : "any");
  const activeCount = countActivePropertyFilters(filters);

  const show = (values: string[]) => values.length > 0;

  return (
    <div className="mb-6 rounded-xl border border-neutral-200/80 bg-white p-4 shadow-2xs">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <SectionTitle>Listing</SectionTitle>
        <div>
          <FieldLabel>Rent or sale</FieldLabel>
          <Select
            value={filters.offeringType}
            onChange={(e) => patch({ offeringType: e.target.value })}
          >
            <option value="">All</option>
            <option value="sale">For sale</option>
            <option value="rent">For rent</option>
          </Select>
        </div>
        {show(types) && (
          <div>
            <FieldLabel>Property type</FieldLabel>
            <MultiSelect
              values={filters.type}
              options={toOptions(types, (value) => labelFor(value, {}))}
              onChange={(type) => patch({ type })}
              placeholder="All types"
            />
          </div>
        )}
        {show(bedrooms) && (
          <div>
            <FieldLabel>Bedrooms</FieldLabel>
            <MultiSelect
              values={filters.bedrooms}
              options={toOptions(bedrooms, bedroomLabel)}
              onChange={(bedrooms) => patch({ bedrooms })}
              placeholder="All bedrooms"
            />
          </div>
        )}
        {show(bathrooms) && (
          <div>
            <FieldLabel>Bathrooms</FieldLabel>
            <MultiSelect
              values={filters.bathrooms}
              options={toOptions(bathrooms, bathroomLabel)}
              onChange={(bathrooms) => patch({ bathrooms })}
              placeholder="All bathrooms"
            />
          </div>
        )}
        {show(categories) && (
          <div>
            <FieldLabel>Category</FieldLabel>
            <Select value={filters.category} onChange={(e) => patch({ category: e.target.value })}>
              <option value="">All</option>
              {categories.map((value) => (
                <option key={value} value={value}>
                  {labelFor(value, {})}
                </option>
              ))}
            </Select>
          </div>
        )}
        {show(furnishingTypes) && (
          <div>
            <FieldLabel>Furnishing</FieldLabel>
            <Select
              value={filters.furnishingType}
              onChange={(e) => patch({ furnishingType: e.target.value })}
            >
              <option value="">All</option>
              {furnishingTypes.map((value) => (
                <option key={value} value={value}>
                  {labelFor(value, {})}
                </option>
              ))}
            </Select>
          </div>
        )}
        <div>
          <FieldLabel>Min size (sqft)</FieldLabel>
          <input
            inputMode="numeric"
            value={filters.sizeFrom}
            onChange={(e) => patch({ sizeFrom: digits(e.target.value) })}
            placeholder={options?.sizeMin != null ? String(options.sizeMin) : "Any"}
            className="h-10 w-full rounded-lg border border-neutral-200 bg-white px-3.5 text-sm text-neutral-900 shadow-2xs placeholder:text-neutral-400 focus:border-black focus:outline-none focus:ring-1 focus:ring-black"
          />
        </div>
        <div>
          <FieldLabel>Max size (sqft)</FieldLabel>
          <input
            inputMode="numeric"
            value={filters.sizeTo}
            onChange={(e) => patch({ sizeTo: digits(e.target.value) })}
            placeholder={options?.sizeMax != null ? String(options.sizeMax) : "Any"}
            className="h-10 w-full rounded-lg border border-neutral-200 bg-white px-3.5 text-sm text-neutral-900 shadow-2xs placeholder:text-neutral-400 focus:border-black focus:outline-none focus:ring-1 focus:ring-black"
          />
        </div>

        <SectionTitle>Price</SectionTitle>
        <div>
          <FieldLabel>Price range (AED)</FieldLabel>
          <Select
            value={pricePreset}
            onChange={(e) => {
              const range = ranges.find((item) => item.id === e.target.value);
              if (!range) return;
              patch({ priceFrom: range.from, priceTo: range.to });
            }}
          >
            {pricePreset === "custom" && <option value="custom">Custom range</option>}
            {ranges.map((range) => (
              <option key={range.id} value={range.id}>
                {range.label}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <FieldLabel>Min price</FieldLabel>
          <input
            inputMode="numeric"
            value={filters.priceFrom}
            onChange={(e) => patch({ priceFrom: digits(e.target.value) })}
            placeholder={options?.priceMin != null ? String(options.priceMin) : "Any"}
            className="h-10 w-full rounded-lg border border-neutral-200 bg-white px-3.5 text-sm text-neutral-900 shadow-2xs placeholder:text-neutral-400 focus:border-black focus:outline-none focus:ring-1 focus:ring-black"
          />
        </div>
        <div>
          <FieldLabel>Max price</FieldLabel>
          <input
            inputMode="numeric"
            value={filters.priceTo}
            onChange={(e) => patch({ priceTo: digits(e.target.value) })}
            placeholder={options?.priceMax != null ? String(options.priceMax) : "Any"}
            className="h-10 w-full rounded-lg border border-neutral-200 bg-white px-3.5 text-sm text-neutral-900 shadow-2xs placeholder:text-neutral-400 focus:border-black focus:outline-none focus:ring-1 focus:ring-black"
          />
        </div>

        {(loading ||
          show(emirates) ||
          show(cities) ||
          show(areas) ||
          show(localities) ||
          show(buildings) ||
          show(developers)) && <SectionTitle>Location</SectionTitle>}
        {loading && !options && (
          <p className="col-span-full text-xs text-neutral-400">
            Loading areas, localities, and buildings from current listings…
          </p>
        )}
        {show(emirates) && (
          <div>
            <FieldLabel>Emirate</FieldLabel>
            <Select value={filters.emirate} onChange={(e) => patch({ emirate: e.target.value })}>
              <option value="">All</option>
              {emirates.map((value) => (
                <option key={value} value={value}>
                  {labelFor(value, EMIRATE_LABELS)}
                </option>
              ))}
            </Select>
          </div>
        )}
        {show(cities) && (
          <div>
            <FieldLabel>City</FieldLabel>
            <Select value={filters.city} onChange={(e) => patch({ city: e.target.value })}>
              <option value="">All</option>
              {cities.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </Select>
          </div>
        )}
        {show(areas) && (
          <div>
            <FieldLabel>Area</FieldLabel>
            <Select value={filters.area} onChange={(e) => patch({ area: e.target.value })}>
              <option value="">All</option>
              {areas.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </Select>
          </div>
        )}
        {show(localities) && (
          <div>
            <FieldLabel>Locality</FieldLabel>
            <Select value={filters.locality} onChange={(e) => patch({ locality: e.target.value })}>
              <option value="">All</option>
              {localities.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </Select>
          </div>
        )}
        {show(buildings) && (
          <div>
            <FieldLabel>Building / project</FieldLabel>
            <Select value={filters.building} onChange={(e) => patch({ building: e.target.value })}>
              <option value="">All</option>
              {buildings.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </Select>
          </div>
        )}
        {show(developers) && (
          <div>
            <FieldLabel>Developer</FieldLabel>
            <Select value={filters.developer} onChange={(e) => patch({ developer: e.target.value })}>
              <option value="">All</option>
              {developers.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </Select>
          </div>
        )}

        <SectionTitle>Status</SectionTitle>
        {show(states) && (
          <div>
            <FieldLabel>Property status</FieldLabel>
            <Select value={filters.state} onChange={(e) => patch({ state: e.target.value })}>
              <option value="">All</option>
              {states.map((value) => (
                <option key={value} value={value}>
                  {labelFor(value, STATE_LABELS)}
                </option>
              ))}
            </Select>
          </div>
        )}
        <div>
          <FieldLabel>Deal status</FieldLabel>
          <Select value={filters.dealStatus} onChange={(e) => patch({ dealStatus: e.target.value })}>
            <option value="">All</option>
            <option value="available">Available</option>
            <option value="sold">Sold</option>
            <option value="rented">Rented</option>
          </Select>
        </div>
        {show(completionStatuses) && (
          <div>
            <FieldLabel>Completion</FieldLabel>
            <Select
              value={filters.completionStatus}
              onChange={(e) => patch({ completionStatus: e.target.value })}
            >
              <option value="">All</option>
              {completionStatuses.map((value) => (
                <option key={value} value={value}>
                  {labelFor(value, COMPLETION_LABELS)}
                </option>
              ))}
            </Select>
          </div>
        )}
        {show(verificationStatuses) && (
          <div>
            <FieldLabel>Verification</FieldLabel>
            <Select
              value={filters.verificationStatus}
              onChange={(e) => patch({ verificationStatus: e.target.value })}
            >
              <option value="">All</option>
              {verificationStatuses.map((value) => (
                <option key={value} value={value}>
                  {labelFor(value, {})}
                </option>
              ))}
            </Select>
          </div>
        )}
        {show(agents) && (
          <div>
            <FieldLabel>Agent</FieldLabel>
            <Select value={filters.agent} onChange={(e) => patch({ agent: e.target.value })}>
              <option value="">All</option>
              {agents.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </Select>
          </div>
        )}

        {activeCount > 0 && (
          <div className="col-span-full">
            <Button variant="ghost" onClick={onClear} className="text-xs">
              Clear all filters
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
