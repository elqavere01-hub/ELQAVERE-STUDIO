interface BrandLogoProps {
  variant?: 'dark' | 'light';
  showDescriptor?: boolean;
  compact?: boolean;
}

export function BrandLogo({
  variant = 'dark',
  showDescriptor = false,
  compact = false,
}: BrandLogoProps) {
  const isLight = variant === 'light';
  const wordmarkColor = isLight ? 'text-[#F3EFE5]' : 'text-[#29352D]';
  const descriptorColor = isLight ? 'text-[#DED5C5]/80' : 'text-[#777B62]';
  const monogramBg = isLight ? '#F3EFE5' : '#29352D';
  const monogramStroke = isLight ? '#29352D' : '#F3EFE5';

  return (
    <span className="inline-flex items-center gap-2.5 shrink-0 whitespace-nowrap select-none">
      <svg
        width={compact ? 26 : 30}
        height={compact ? 26 : 30}
        viewBox="0 0 36 36"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="36" height="36" rx="2" fill={monogramBg} />
        <rect
          x="3"
          y="3"
          width="30"
          height="30"
          rx="1"
          stroke="#B59A6C"
          strokeWidth="0.9"
          strokeOpacity="0.7"
        />
        <path
          d="M12 10H24.5V12.4H14.8V16.8H22.2V19.2H14.8V23.6H24.5V26H12V10Z"
          fill={monogramStroke}
        />
        <rect x="10.6" y="10" width="1.6" height="16" fill="#B59A6C" />
      </svg>
      <span className="flex flex-col leading-none">
        <span
          className={`font-editorial font-semibold tracking-[0.16em] ${compact ? 'text-[17px]' : 'text-[20px]'} ${wordmarkColor}`}
        >
          ELQAVERE
        </span>
        {showDescriptor && (
          <span
            className={`mt-1 text-[9.5px] font-medium tracking-[0.26em] ${descriptorColor}`}
          >
            DIGITAL STUDIO
          </span>
        )}
      </span>
    </span>
  );
}
