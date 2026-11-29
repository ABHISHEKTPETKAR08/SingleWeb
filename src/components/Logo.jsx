export default function Logo({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="logo-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#60A5FA" />
          <stop offset="1" stopColor="#22D3EE" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="rgba(59,130,246,0.12)" stroke="rgba(96,165,250,0.35)" />
      <path
        d="M20 42h25a9 9 0 0 0 1.5-17.9A12 12 0 0 0 23.6 22 10 10 0 0 0 20 42z"
        fill="none"
        stroke="url(#logo-g)"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path d="M26 34h14m-5-5 5 5-5 5" fill="none" stroke="#F8FAFC" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
