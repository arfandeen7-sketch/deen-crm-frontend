"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Building2, SlidersHorizontal, Plus, ClipboardList } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Pagination } from "@/components/ui/Pagination";
import { ErrorState, EmptyState } from "@/components/ui/States";
import { PropertyCard } from "@/components/properties/PropertyCard";
import {
  EMPTY_PROPERTY_FILTERS,
  PropertyFilters,
  countActivePropertyFilters,
  type PropertyFilterValues,
} from "@/components/properties/PropertyFilters";
import { usePropertiesList, usePropertyFilterOptions } from "@/hooks/useProperties";
import { usePropertySubmissionsList } from "@/hooks/usePropertySubmissions";
import { useAuth } from "@/hooks/useAuth";
import { AccessGuard } from "@/components/shared/Guards";
import { SearchInput } from "@/components/ui/SearchInput";
import { Button } from "@/components/ui/Button";
import { DEFAULT_PAGE_SIZE } from "@/constants";

export default function PropertiesPage() {
  return (
    <AccessGuard module="properties" page="all_properties" action="view">
      <PropertiesContent />
    </AccessGuard>
  );
}

function PropertiesContent() {
  const { isMaster } = useAuth();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<PropertyFilterValues>(EMPTY_PROPERTY_FILTERS);
  const [showFilters, setShowFilters] = useState(false);
  const { data: filterOptions, isLoading: filtersLoading } = usePropertyFilterOptions();

  // Pending submissions count for the badge on the "Submissions" button
  const { data: pendingData } = usePropertySubmissionsList(
    isMaster ? { status: "pending", pageSize: 1 } : { pageSize: 1 },
  );
  const pendingCount = isMaster ? (pendingData?.meta.total ?? 0) : 0;

  const params = useMemo(
    () => ({
      page,
      perPage: pageSize,
      ...(search && { search }),
      ...(filters.offeringType && { offeringType: filters.offeringType }),
      ...(filters.category && { category: filters.category }),
      ...(filters.type.length && { type: filters.type.join(",") }),
      ...(filters.bedrooms.length && { bedrooms: filters.bedrooms.join(",") }),
      ...(filters.bathrooms.length && { bathrooms: filters.bathrooms.join(",") }),
      ...(filters.furnishingType && { furnishingType: filters.furnishingType }),
      ...(filters.emirate && { emirate: filters.emirate }),
      ...(filters.city && { city: filters.city }),
      ...(filters.area && { area: filters.area }),
      ...(filters.locality && { locality: filters.locality }),
      ...(filters.building && { building: filters.building }),
      ...(filters.developer && { developer: filters.developer }),
      ...(filters.state && { state: filters.state }),
      ...(filters.dealStatus && { dealStatus: filters.dealStatus }),
      ...(filters.completionStatus && { completionStatus: filters.completionStatus }),
      ...(filters.verificationStatus && { verificationStatus: filters.verificationStatus }),
      ...(filters.agent && { agent: filters.agent }),
      ...(filters.priceFrom && { priceFrom: Number(filters.priceFrom) }),
      ...(filters.priceTo && { priceTo: Number(filters.priceTo) }),
      ...(filters.sizeFrom && { sizeFrom: Number(filters.sizeFrom) }),
      ...(filters.sizeTo && { sizeTo: Number(filters.sizeTo) }),
      orderBy: "-createdAt",
    }),
    [page, pageSize, search, filters],
  );

  const { data, isLoading, isError, refetch } = usePropertiesList(params);

  const properties = data?.data ?? [];
  const meta = data?.meta;

  function resetFilters() {
    setSearch("");
    setFilters(EMPTY_PROPERTY_FILTERS);
    setPage(1);
  }

  const activeFilterCount = countActivePropertyFilters(filters);
  const hasActiveFilters = activeFilterCount > 0 || !!search;

  return (
    <div>
      <PageHeader
        title="Properties"
        subtitle="All listings from your Property Finder portal"
        actions={
          <div className="flex items-center gap-2">
            {isMaster && (
              <Link href="/properties/submissions">
                <Button variant="secondary" size="md">
                  <ClipboardList className="h-3.5 w-3.5" />
                  Submissions
                  {pendingCount > 0 && (
                    <span className="ml-1 rounded-full bg-red-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                      {pendingCount}
                    </span>
                  )}
                </Button>
              </Link>
            )}
            <Link href="/properties/create">
              <Button variant="primary" size="md">
                <Plus className="h-3.5 w-3.5" />
                Add Property
              </Button>
            </Link>
          </div>
        }
      />

      {/* Search + Filter bar */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Search by title, reference, or location..."
          className="flex-1"
        />
        <Button
          variant="outline"
          onClick={() => setShowFilters(!showFilters)}
          className="shrink-0"
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filters
          {activeFilterCount > 0 && (
            <span className="ml-1 rounded-full bg-black px-1.5 py-0.5 text-[10px] font-bold text-white">
              {activeFilterCount}
            </span>
          )}
        </Button>
      </div>

      {showFilters && (
        <PropertyFilters
          filters={filters}
          options={filterOptions}
          loading={filtersLoading}
          onChange={(next) => {
            setFilters(next);
            setPage(1);
          }}
          onClear={resetFilters}
        />
      )}

      {/* Content */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="animate-pulse overflow-hidden rounded-xl border border-neutral-200/80 bg-white shadow-2xs"
            >
              <div className="aspect-[4/3] bg-neutral-200/80" />
              <div className="space-y-3 p-4">
                <div className="h-5 w-24 rounded bg-neutral-200/80" />
                <div className="h-4 w-full rounded bg-neutral-200/80" />
                <div className="h-3 w-2/3 rounded bg-neutral-200/80" />
                <div className="flex gap-4 pt-2">
                  <div className="h-3 w-16 rounded bg-neutral-200/80" />
                  <div className="h-3 w-16 rounded bg-neutral-200/80" />
                  <div className="h-3 w-16 rounded bg-neutral-200/80" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : isError ? (
        <ErrorState
          message="Failed to load properties from Property Finder. Please try again."
          onRetry={() => refetch()}
        />
      ) : properties.length === 0 ? (
        <EmptyState
          title="No properties found"
          message={
            hasActiveFilters
              ? "Try adjusting your search or filters."
              : "No listings are available on your Property Finder portal yet."
          }
          icon={<Building2 className="h-5 w-5" />}
          action={
            hasActiveFilters ? (
              <Button variant="outline" onClick={resetFilters}>
                Clear filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <div className="mb-4 text-xs font-medium text-neutral-500">
            Showing{" "}
            <span className="font-semibold text-neutral-800">{properties.length}</span>{" "}
            of{" "}
            <span className="font-semibold text-neutral-800">
              {meta?.total ?? properties.length}
            </span>{" "}
            properties
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {properties.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>

          {meta && meta.total > 0 && (
            <div className="mt-6 overflow-hidden rounded-xl border border-neutral-200/80 bg-white shadow-2xs">
              <Pagination
                page={page}
                pageSize={pageSize}
                total={meta.total}
                totalPages={meta.totalPages}
                onPageChange={setPage}
                onPageSizeChange={(size) => {
                  setPageSize(size);
                  setPage(1);
                }}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}
