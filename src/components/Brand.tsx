type Props = { size?: number; className?: string };

/** ZV monogram — hand-drawn vector: serif Z and V, sweeping flourish and sparkle accents. */
export function ZVMonogram({ size = 44, className = "" }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      role="img"
      aria-label="ZVPRODUCTS monogram"
      className={className}
    >
      <defs>
        <linearGradient id="zvgold" x1="12" y1="18" x2="108" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#D9B877" />
          <stop offset="0.45" stopColor="#A8823C" />
          <stop offset="1" stopColor="#6E5222" />
        </linearGradient>
        <path
          id="spark"
          d="M0 -7 C 0.9 -2.1 2.1 -0.9 7 0 C 2.1 0.9 0.9 2.1 0 7 C -0.9 2.1 -2.1 0.9 -7 0 C -2.1 -0.9 -0.9 -2.1 0 -7 Z"
        />
      </defs>

      {/* Z — high contrast didone stroke with bracket serifs */}
      <path
        d="M20 30 L62 30 L62 36.5 L37 81.5 L63 81.5 L63 90 L17 90 L17 83.5 L42 38.5 L20 38.5 Z"
        fill="url(#zvgold)"
      />
      <path d="M14.5 27.5 H30 V30.6 H14.5 Z M56 87 H71.5 V90.1 H56 Z" fill="url(#zvgold)" />

      {/* V — thick left stroke, hairline right stroke */}
      <path d="M63 30 L75 30 L92 83.5 L101 30 L111.5 30 L93 90 L79.5 90 Z" fill="url(#zvgold)" />
      <path d="M60 27.5 H78 V30.6 H60 Z" fill="url(#zvgold)" />

      {/* sweeping flourish */}
      <path
        d="M12 104 C 34 116.5, 78 117, 106 100 C 112 96.4, 116.5 98.6, 113 103.2 C 110.4 106.6, 105.4 105.6, 104.6 101.8"
        stroke="url(#zvgold)"
        strokeWidth="1.9"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M22 99.4 C 30 92, 36.5 88, 44.5 87"
        stroke="url(#zvgold)"
        strokeWidth="1.4"
        strokeLinecap="round"
        fill="none"
        opacity="0.75"
      />

      {/* sparkle accents */}
      <use href="#spark" transform="translate(101 22) scale(0.62)" fill="url(#zvgold)" opacity="0.9" />
      <use href="#spark" transform="translate(15 52) scale(0.42)" fill="url(#zvgold)" opacity="0.7" />
      <use href="#spark" transform="translate(110 60) scale(0.3)" fill="url(#zvgold)" opacity="0.6" />
    </svg>
  );
}

/** Thin gold divider rule with a central diamond ornament. */
export function GoldDivider({ className = "", width = 220 }: { className?: string; width?: number }) {
  return (
    <svg
      width={width}
      height="12"
      viewBox="0 0 220 12"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path d="M0 6 H92" stroke="#A8823C" strokeWidth="1" opacity="0.55" />
      <path d="M128 6 H220" stroke="#A8823C" strokeWidth="1" opacity="0.55" />
      <path d="M110 0.6 L117.4 6 L110 11.4 L102.6 6 Z" stroke="#A8823C" strokeWidth="1" fill="none" />
      <path d="M110 3 L114.4 6 L110 9 L105.6 6 Z" fill="#A8823C" opacity="0.75" />
    </svg>
  );
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span
      className={`font-display text-ink uppercase leading-none ${className}`}
      style={{ letterSpacing: "0.26em", fontWeight: 500 }}
    >
      ZV<span className="text-gold">products</span>
    </span>
  );
}

export function Lockup({
  size = 40,
  wordmarkClass = "text-[17px]",
  divider = false,
}: {
  size?: number;
  wordmarkClass?: string;
  divider?: boolean;
}) {
  return (
    <span className="flex items-center gap-3">
      <ZVMonogram size={size} />
      <span className="flex flex-col justify-center">
        <Wordmark className={wordmarkClass} />
        {divider ? <GoldDivider width={140} className="mt-1" /> : null}
      </span>
    </span>
  );
}
