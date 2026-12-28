'use client';

import { useMemo, useState } from 'react';
import { PackageCard } from './Cards';
import type { CatalogCategory } from '@/lib/types';

export default function PackagesGrid({
  catalog,
  initialCategory,
}: {
  catalog: CatalogCategory[];
  initialCategory?: string;
}) {
  const validInitial = catalog.some((c) => c.slug === initialCategory) ? initialCategory! : 'all';
  const [filter, setFilter] = useState<string>(validInitial);

  const cards = useMemo(() => {
    const cats = filter === 'all' ? catalog : catalog.filter((c) => c.slug === filter);
    return cats.flatMap((c) => c.packages.map((p) => ({ category: c, pkg: p })));
  }, [catalog, filter]);

  const totalPackages = catalog.reduce((n, c) => n + c.packages.length, 0);

  return (
    <div className="flex flex-col gap-gutter-xl">
      <div role="tablist" aria-label="Session categories" className="flex flex-wrap items-center gap-gutter-sm">
        <FilterPill active={filter === 'all'} onClick={() => setFilter('all')}>
          All Packages ({totalPackages})
        </FilterPill>
        {catalog.map((c) => (
          <FilterPill key={c.id} active={filter === c.slug} onClick={() => setFilter(c.slug)}>
            {c.name}
          </FilterPill>
        ))}
      </div>

      <p className="font-body text-body-md text-muted-dark" aria-live="polite">
        Showing {cards.length} package{cards.length === 1 ? '' : 's'}
        {filter !== 'all' && <> in {catalog.find((c) => c.slug === filter)?.name}</>} · all rates in Nigerian Naira (₦)
      </p>

      {cards.length === 0 ? (
        <div className="rounded-sm border border-outline-dark bg-charcoal-elevated p-gutter-xl text-center font-body text-body-lg text-muted-dark">
          No packages in this category yet. Check back soon or contact the studio.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-gutter-lg sm:grid-cols-2 lg:grid-cols-3">
          {cards.map(({ category, pkg }) => (
            <PackageCard key={pkg.id} category={category} pkg={pkg} />
          ))}
        </div>
      )}
    </div>
  );
}

function FilterPill({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`cursor-pointer touch-manipulation select-none rounded-full border px-gutter-lg py-gutter-sm font-label text-label-sm uppercase transition-colors duration-state-change ${
        active
          ? 'border-white bg-white text-obsidian'
          : 'border-outline-dark bg-charcoal-elevated text-on-charcoal hover:border-champagne'
      }`}
    >
      {children}
    </button>
  );
}