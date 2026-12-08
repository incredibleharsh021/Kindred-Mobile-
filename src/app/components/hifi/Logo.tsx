// Kindred logo. Layout is neutral: callers position it (e.g. mx-auto, mb-6).
import { useId } from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'full' | 'icon';
  className?: string;
}

export function Logo({ size = 'md', variant = 'full', className = '' }: LogoProps) {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
    xl: 'w-24 h-24',
  };

  const textSizeClasses = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-3xl',
    xl: 'text-4xl',
  };

  // Unique gradient ids so several logos on one page never collide.
  const uid = useId().replace(/:/g, '');
  const gradId = `logoGrad-${uid}`;
  const shineId = `logoShine-${uid}`;

  return (
    <div className={`flex w-fit items-center gap-3 ${className}`} role="img" aria-label="Kindred">
      {/* Icon - Bold "K" with premium gradient */}
      <div className={`${sizeClasses[size]} relative flex-shrink-0`}>
        <svg className="block w-full h-full" aria-hidden="true" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#8B5CF6" />
              <stop offset="100%" stopColor="#06B6D4" />
            </linearGradient>
            <linearGradient id={shineId} x1="0%" y1="0%" x2="60%" y2="100%">
              <stop offset="0%" stopColor="rgba(255,255,255,0.18)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0)" />
            </linearGradient>
          </defs>

          {/* Background with shine overlay */}
          <rect width="48" height="48" rx="14" fill={`url(#${gradId})`} />
          <rect width="48" height="48" rx="14" fill={`url(#${shineId})`} />

          {/* Bold, clear "K" letter — vertical bar + two diagonal arms */}
          <path
            d="M13 10 L13 38"
            stroke="white"
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          <path
            d="M13 23 L34 10"
            stroke="white"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M13 23 L34 38"
            stroke="white"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Text logo */}
      {variant === 'full' && (
        <div className="flex flex-col leading-none">
          <span className={`${textSizeClasses[size]} font-bold bg-gradient-to-r from-primary-600 to-cyan-600 bg-clip-text text-transparent`}>
            Kindred
          </span>
        </div>
      )}
    </div>
  );
}

// Simple icon-only version for small spaces
export function LogoIcon({ size = 'md', className = '' }: { size?: 'sm' | 'md' | 'lg' | 'xl'; className?: string }) {
  return <Logo size={size} variant="icon" className={className} />;
}