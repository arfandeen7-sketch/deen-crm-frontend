"use client";

import type { OwnerListingType, OwnerPortfolioItem } from "@/types";

const PREVIEW_COUNT = 2;

const LISTING_LABEL: Record<OwnerListingType, string> = {
  rent: "Rent",
  sale: "Sale",
  buy: "Buy",
};

const LISTING_CLASS: Record<OwnerListingType, string> = {
  rent: "bg-blue-50 text-blue-700 ring-blue-600/20",
  sale: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  buy: "bg-amber-50 text-amber-800 ring-amber-600/20",
};

function previewItems(items: OwnerPortfolioItem[], expanded: boolean) {
  if (expanded || items.length <= PREVIEW_COUNT) {
    return { visible: items, hiddenCount: 0 };
  }
  return {
    visible: items.slice(0, PREVIEW_COUNT),
    hiddenCount: items.length - PREVIEW_COUNT,
  };
}

function ListingTypeBadges({ types }: { types: OwnerListingType[] }) {
  if (types.length === 0) return <span className="text-sm text-slate-400">—</span>;
  return (
    <div className="flex flex-wrap items-center gap-1">
      {types.map((type) => (
        <span
          key={type}
          className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${LISTING_CLASS[type]}`}
        >
          {LISTING_LABEL[type]}
        </span>
      ))}
    </div>
  );
}

export function OwnerPropertyNames({
  items,
  expanded,
  onToggle,
}: {
  items: OwnerPortfolioItem[];
  expanded: boolean;
  onToggle: () => void;
}) {
  if (items.length === 0) return <span className="text-sm text-slate-400">—</span>;

  const { visible, hiddenCount } = previewItems(items, expanded);
  const hiddenNames = items
    .slice(PREVIEW_COUNT)
    .map((item) => item.name)
    .join(", ");

  return (
    <div className="flex max-w-[240px] flex-col gap-1.5 py-0.5">
      {visible.map((item) => (
        <p key={item.id} className="min-h-5 truncate text-sm leading-5 text-slate-800" title={item.name}>
          {item.name}
        </p>
      ))}
      {items.length > PREVIEW_COUNT && (
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onToggle();
          }}
          className="self-start text-xs font-medium text-slate-500 hover:text-slate-900"
          title={expanded ? undefined : hiddenNames}
        >
          {expanded ? "Show less" : `+${hiddenCount} more`}
        </button>
      )}
    </div>
  );
}

export function OwnerListingTypes({
  items,
  expanded,
}: {
  items: OwnerPortfolioItem[];
  expanded: boolean;
}) {
  if (items.length === 0) return <span className="text-sm text-slate-400">—</span>;

  const { visible } = previewItems(items, expanded);
  return (
    <div className="flex flex-col gap-1.5 py-0.5">
      {visible.map((item) => (
        <div key={item.id} className="flex min-h-5 items-center">
          <ListingTypeBadges types={item.listingTypes} />
        </div>
      ))}
    </div>
  );
}
