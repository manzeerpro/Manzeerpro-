interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES: Record<NonNullable<BrandLogoProps['size']>, { outer: string; inner: string; svg: string }> = {
  sm: { outer: 'w-9 h-9 rounded-xl p-[2px]', inner: 'rounded-[10px]', svg: 'w-5 h-5' },
  md: { outer: 'w-14 h-14 rounded-2xl p-[2.5px]', inner: 'rounded-[13px]', svg: 'w-9 h-9' },
  lg: { outer: 'w-20 h-20 sm:w-24 sm:h-24 rounded-[22px] p-[3px]', inner: 'rounded-[19px]', svg: 'w-14 h-14 sm:w-16 sm:h-16' },
};

export function BrandLogo({ size = 'sm' }: BrandLogoProps) {
  const s = SIZE_CLASSES[size];
  return (
    <span className={`inline-flex shrink-0 app-logo-border ${s.outer}`}>
      <span className={`w-full h-full bg-[#080c14] flex items-center justify-center relative overflow-hidden ${s.inner}`}>
        {size === 'lg' && (
          <span
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-tr from-blue-500/20 via-transparent to-pink-500/20"
          />
        )}
        <svg viewBox="0 0 64 64" className={`${s.svg} relative z-10`} fill="none" aria-hidden="true">
          <text
            x="10"
            y="45"
            fill="#FFFFFF"
            fontFamily="Plus Jakarta Sans, sans-serif"
            fontWeight="800"
            fontSize="38"
          >
            A
          </text>
          <path
            d="M39 34L52 21M52 21H42.5M52 21V30.5"
            stroke="#38bdf8"
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    </span>
  );
}
