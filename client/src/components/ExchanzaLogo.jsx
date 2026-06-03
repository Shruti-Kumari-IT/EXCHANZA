// Unique EXCHANZA logo — two interlocked arrows forming an exchange symbol
export default function ExchanzaLogo({ size = 32, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="EXCHANZA logo"
    >
      {/* Gradient defs */}
      <defs>
        <linearGradient id="exchLogo1" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6366f1" />
          <stop offset="50%" stopColor="#8b5cf6" />
          <stop offset="100%" stopColor="#ec4899" />
        </linearGradient>
        <linearGradient id="exchLogo2" x1="40" y1="0" x2="0" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#06b6d4" />
          <stop offset="100%" stopColor="#6366f1" />
        </linearGradient>
      </defs>

      {/* Circular background */}
      <circle cx="20" cy="20" r="19" fill="url(#exchLogo1)" opacity="0.15" />
      <circle cx="20" cy="20" r="19" stroke="url(#exchLogo1)" strokeWidth="1.5" />

      {/* Top arrow → (left to right, upper arc) */}
      <path
        d="M8 15 Q20 8 32 15"
        stroke="url(#exchLogo1)"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />
      <polygon points="32,15 27,11 27,19" fill="url(#exchLogo1)" />

      {/* Bottom arrow ← (right to left, lower arc) */}
      <path
        d="M32 25 Q20 32 8 25"
        stroke="url(#exchLogo2)"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />
      <polygon points="8,25 13,21 13,29" fill="url(#exchLogo2)" />

      {/* Centre dot */}
      <circle cx="20" cy="20" r="3" fill="url(#exchLogo1)" />
    </svg>
  );
}
