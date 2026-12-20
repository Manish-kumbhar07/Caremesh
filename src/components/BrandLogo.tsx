import { HeartPulse } from 'lucide-react';
import { Link } from 'react-router-dom';

interface BrandLogoProps {
  to?: string;
  size?: 'sm' | 'md';
}

export function BrandLogo({ to = '/', size = 'md' }: BrandLogoProps) {
  const iconBox = size === 'sm' ? 'h-7 w-7' : 'h-8 w-8';
  const textSize = size === 'sm' ? 'text-xl' : 'text-[22px]';

  return (
    <Link
      to={to}
      className={`inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-sm font-serif ${textSize} font-bold tracking-[-0.025em] text-[#252627] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF7F2]`}
    >
      <span
        className={`flex ${iconBox} items-center justify-center rounded-md bg-emerald-700 text-white`}
      >
        <HeartPulse className="h-4 w-4" aria-hidden="true" />
      </span>
      <span>CareMesh</span>
    </Link>
  );
}
