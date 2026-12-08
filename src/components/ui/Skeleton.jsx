/** A loading block in the photo-tile colour. Size it with className. */
export default function Skeleton({ className = "" }) {
  return <div aria-hidden="true" className={`animate-pulse bg-photo ${className}`} />;
}

/** Placeholder with the same shape as a ProductItem card. */
export function ProductCardSkeleton() {
  return (
    <div aria-hidden="true">
      <Skeleton className="aspect-[4/5] w-full" />
      <Skeleton className="mt-3 h-3 w-3/4" />
      <Skeleton className="mt-2 h-3 w-1/3" />
    </div>
  );
}
