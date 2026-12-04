interface PharmacyOrdersIllustrationProps {
  className?: string;
}

export function PharmacyOrdersIllustration({
  className,
}: PharmacyOrdersIllustrationProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 180 180"
      fill="none"
      className={className}
    >
      {/* Background circles */}

      <circle cx="90" cy="90" r="78" fill="#7dd3fc" opacity=".2" />

      <circle cx="90" cy="90" r="62" fill="#bae6fd" opacity=".5" />

      {/* Clipboard shadow */}

      <rect
        x="47"
        y="39"
        width="98"
        height="116"
        rx="16"
        fill="#1679ae"
        opacity=".15"
      />

      {/* Clipboard body */}

      <rect
        x="38"
        y="31"
        width="98"
        height="116"
        rx="16"
        strokeWidth="2"
        className="
          fill-white stroke-sky-200
          dark:fill-slate-800 dark:stroke-sky-800
        "
      />

      {/* Clipboard clip */}

      <rect x="65" y="23" width="44" height="20" rx="7" fill="#1679ae" />

      <rect x="78" y="28" width="18" height="4" rx="2" fill="#bae6fd" />

      {/* Checklist */}

      {[60, 85, 110].map((y) => (
        <g key={y}>
          <rect
            x="52"
            y={y}
            width="19"
            height="19"
            rx="5"
            className="
              fill-sky-100
              dark:fill-sky-950
            "
          />

          <path
            d={`M56 ${y + 9} l4 4 l7 -8`}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="stroke-brand-text"
          />

          <path
            d={`M81 ${y + 6} H121`}
            strokeWidth="5"
            strokeLinecap="round"
            className="
              stroke-sky-200
              dark:stroke-sky-800
            "
          />

          <path
            d={`M81 ${y + 14} H108`}
            strokeWidth="4"
            strokeLinecap="round"
            className="
              stroke-slate-100
              dark:stroke-slate-700
            "
          />
        </g>
      ))}

      {/* Confirmation circle */}

      <circle
        cx="136"
        cy="137"
        r="23"
        fill="#1679ae"
        strokeWidth="3"
        className="stroke-white dark:stroke-slate-800"
      />

      <path
        d="m125 137 8 8 15 -16"
        stroke="white"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Decorative elements */}

      <path
        d="M19 59h12m-6-6v12"
        stroke="#1679ae"
        strokeWidth="3"
        strokeLinecap="round"
      />

      <path
        d="M143 40h12m-6-6v12"
        stroke="#1679ae"
        strokeWidth="3"
        strokeLinecap="round"
      />

      <circle cx="26" cy="114" r="4" fill="#38bdf8" />

      <circle cx="151" cy="87" r="4" fill="#38bdf8" />

      <circle cx="58" cy="163" r="3" fill="#7dd3fc" />
    </svg>
  );
}
