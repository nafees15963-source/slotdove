import Link from 'next/link';
/** Two folded sheets that read as an S and as a pair of wings, printed in one ink. */
export function BrandMark({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 44 44" fill="none" aria-hidden="true">
      <path d="M18 6c2-2 4-3 7-3h14c2 0 3 2 2 4l-8 11H23c-2 0-3 1-4 2l-5 7H3c-2 0-3-2-2-4L18 6Z" fill="var(--accent)" />
      <path d="M26 18c2-2 4-3 6-3h9c2 0 3 2 2 4L27 38c-2 2-5 3-8 3H4c-2 0-3-2-2-4l8-11h10c2 0 3-1 4-2l2-6Z" fill="currentColor" />
    </svg>
  );
}
export function Brand({ compact = false, href = '/' }: { compact?: boolean; href?: string }) {
  return (
    <Link href={href} className="brand" aria-label="Slotdove">
      <BrandMark />
      {!compact && <span>slotdove</span>}
    </Link>
  );
}
