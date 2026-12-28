import Link from 'next/link';
import { formatNaira } from '@/lib/currency';
import { mediaUrl } from '@/lib/media-url';
import type { CatalogCategory, Package } from '@/lib/types';
import { IconArrowRight, IconCamera, IconImage } from './Icons';

export function CategoryCard({ category }: { category: CatalogCategory }) {
  const from = category.packages.length ? Math.min(...category.packages.map((p) => p.price_ngn)) : 0;
  return (
    <article className="group flex flex-col overflow-hidden rounded-sm border border-outline-dark bg-charcoal-elevated text-on-charcoal-elevated">
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-obsidian">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={mediaUrl(category.cover_image)}
          alt={category.name}
          loading="lazy"
          className="h-full w-full object-cover object-top transition-transform duration-image-hover ease-image-hover group-hover:scale-[1.03]"
        />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-obsidian/80 to-transparent" />
        <span className="absolute bottom-gutter-md left-gutter-md font-label text-label-sm uppercase text-champagne">
          {category.packages.length} Package{category.packages.length === 1 ? '' : 's'}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-gutter-md p-gutter-lg">
        <header>
          <h3 className="font-headline text-title-lg uppercase">{category.name}</h3>
          <p className="mt-1 font-body text-body-md text-muted-dark">{category.tagline}</p>
        </header>
        <div className="mt-auto flex items-center justify-between border-t border-outline-dark pt-gutter-md">
          <span className="font-body text-body-md text-muted-dark">From</span>
          <span className="font-headline text-title-md font-semibold tabular-nums text-champagne">
            {formatNaira(from)}
          </span>
        </div>
        <Link
          href={`/packages?category=${category.slug}`}
          className="btn-primary w-full !py-gutter-sm !text-label-sm"
        >
          View Packages <IconArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </article>
  );
}

export function PackageCard({ category, pkg }: { category: CatalogCategory; pkg: Package }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-sm border border-outline-dark bg-charcoal-elevated text-on-charcoal-elevated">
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-obsidian">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={mediaUrl(pkg.image ?? category.cover_image)}
          alt={`${category.name} — ${pkg.name}`}
          loading="lazy"
          className="h-full w-full object-cover object-top transition-transform duration-image-hover ease-image-hover group-hover:scale-[1.03]"
        />
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-obsidian/85 to-transparent" />
        <span className="absolute left-gutter-md top-gutter-md rounded-sm border border-champagne/40 bg-obsidian/70 px-gutter-sm py-gutter-xs font-label text-label-sm uppercase text-champagne backdrop-blur-sm">
          {category.name}
        </span>
        <span className="absolute bottom-gutter-md left-gutter-md font-headline text-headline-md font-semibold tabular-nums text-on-obsidian">
          {formatNaira(pkg.price_ngn)}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-gutter-md p-gutter-lg">
        <h3 className="font-headline text-title-lg uppercase">{pkg.name}</h3>
        <div className="flex flex-wrap gap-gutter-sm">
          <span className="inline-flex items-center gap-gutter-xs rounded-full border border-outline-dark px-gutter-md py-gutter-xs font-label text-label-sm uppercase text-muted-dark">
            <IconCamera className="h-3.5 w-3.5 text-champagne" />
            {pkg.outfit_count} Outfit{pkg.outfit_count > 1 ? 's' : ''}
          </span>
          <span className="inline-flex items-center gap-gutter-xs rounded-full border border-outline-dark px-gutter-md py-gutter-xs font-label text-label-sm uppercase text-muted-dark">
            <IconImage className="h-3.5 w-3.5 text-champagne" />
            {pkg.edited_images} Edited Images
          </span>
        </div>
        <div className="mt-auto border-t border-outline-dark pt-gutter-md">
          <div className="flex items-center justify-between font-body text-body-md">
            <span className="text-muted-dark">70% deposit today</span>
            <span className="font-semibold tabular-nums text-champagne">{formatNaira(Math.round(pkg.price_ngn * 0.7))}</span>
          </div>
        </div>
        <Link
          href={`/book?category=${category.slug}&package=${pkg.id}`}
          className="btn-primary w-full !py-gutter-sm !text-label-sm"
        >
          Book This Package <IconArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </article>
  );
}