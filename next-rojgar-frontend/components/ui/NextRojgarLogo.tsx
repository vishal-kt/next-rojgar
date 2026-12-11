interface NextRojgarLogoProps {
  variant?: "light" | "dark";
  className?: string;
}

export function NextRojgarLogo({
  variant = "light",
  className = "h-9 w-auto",
}: NextRojgarLogoProps) {
  const isDark = variant === "dark";
  const primaryColor = isDark ? "#FFFFFF" : "#0B2545";
  const accentOrange = isDark ? "#FB923C" : "#FF6B00";
  const accentGreen = isDark ? "#22C55E" : "#138808";
  const wheelColor = isDark ? "#CBD5E1" : "#94A3B8";
  const wheelOpacity = isDark ? 0.45 : 0.55;
  const claspColor = isDark ? "#0B2545" : "#FFFFFF";

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 280 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Subtle Ashoka-inspired wheel motif */}
      <g stroke={wheelColor} strokeWidth="1.4" opacity={wheelOpacity}>
        <circle cx="46" cy="28" r="12" />
        <circle cx="46" cy="28" r="2.2" fill={wheelColor} />
        <line x1="46" y1="16" x2="46" y2="40" />
        <line x1="34" y1="28" x2="58" y2="28" />
        <line x1="37.5" y1="19.5" x2="54.5" y2="36.5" />
        <line x1="54.5" y1="19.5" x2="37.5" y2="36.5" />
        <line x1="40" y1="17.6" x2="52" y2="38.4" />
        <line x1="52" y1="17.6" x2="40" y2="38.4" />
        <line x1="35.6" y1="22" x2="56.4" y2="34" />
        <line x1="35.6" y1="34" x2="56.4" y2="22" />
      </g>

      {/* Upper Saffron Arc */}
      <path
        d="M 11 38 C 5 22, 16 6, 36 8 C 22 11, 14 22, 16 35 Z"
        fill={accentOrange}
      />

      {/* Lower Saffron Swoosh */}
      <path
        d="M 5 49 C 19 52, 35 45, 43 30 C 37 47, 21 56, 5 49 Z"
        fill={accentOrange}
      />

      {/* Lower Green Swoosh */}
      <path
        d="M 11 55 C 24 58, 39 50, 45 36 C 40 52, 25 61, 11 55 Z"
        fill={accentGreen}
      />

      {/* Candidate / Graduate Figure */}
      <g fill={primaryColor}>
        {/* Graduation Cap */}
        <path d="M 19 13.5 L 27 9.5 L 35 13.5 L 27 17.5 Z" />
        <path d="M 22 15.5 V 18.2 C 22 19.5, 32 19.5, 32 18.2 V 15.5 L 27 18 Z" />
        <path
          d="M 20 14 V 20.5"
          stroke={primaryColor}
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <circle cx="20" cy="21" r="1.2" />

        {/* Head */}
        <circle cx="27" cy="23" r="4.4" />

        {/* Reaching Torso & Arm */}
        <path d="M 17 42 C 18.5 33, 22.5 29, 29.5 28 C 34.5 26.5, 38.5 21, 41.5 14 C 42.6 13.5, 43.2 15.2, 41.5 20.5 C 38.5 28, 33 34, 23 41 Z" />

        {/* Left Arm to Briefcase */}
        <path
          d="M 22 31 C 17 31.5, 14.5 33.5, 13.5 36"
          stroke={primaryColor}
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />

        {/* Briefcase */}
        <rect x="6.5" y="35.5" width="12.5" height="9.5" rx="2" />
        <path
          d="M 10.5 35.5 V 33.8 C 10.5 33.1, 15 33.1, 15 33.8 V 35.5"
          stroke={primaryColor}
          strokeWidth="1.4"
          fill="none"
        />
        <rect x="11.8" y="39.2" width="2" height="2" rx="0.4" fill={claspColor} />
      </g>

      {/* Wordmark: NextRojgar */}
      <text
        x="66"
        y="42"
        fontFamily="system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
        fontSize="34"
        fontWeight="800"
        letterSpacing="-0.8"
      >
        <tspan fill={primaryColor}>Next</tspan>
        <tspan fill={accentOrange}>Rojgar</tspan>
      </text>
    </svg>
  );
}
