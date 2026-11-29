/** Glowing shield with a lock whose shackle closes when `locked` is true. */
export default function SecurityShield({ locked }) {
  return (
    <div className={`shield ${locked ? 'is-locked' : 'is-open'}`} aria-hidden="true">
      <div className="shield-rings">
        <span />
        <span />
        <span />
      </div>
      <svg viewBox="0 0 240 280" className="shield-svg">
        <defs>
          <linearGradient id="shield-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1E3A8A" stopOpacity="0.95" />
            <stop offset="1" stopColor="#0B1430" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id="shield-stroke" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#93C5FD" />
            <stop offset="0.5" stopColor="#3B82F6" />
            <stop offset="1" stopColor="#22D3EE" />
          </linearGradient>
          <radialGradient id="shield-shine" cx="0.3" cy="0.2" r="0.7">
            <stop offset="0" stopColor="#BFDBFE" stopOpacity="0.35" />
            <stop offset="1" stopColor="#BFDBFE" stopOpacity="0" />
          </radialGradient>
          <filter id="shield-glow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="14" />
          </filter>
        </defs>
        <path
          d="M120 16 214 52v72c0 64-40 112-94 140C66 236 26 188 26 124V52z"
          fill="#3B82F6"
          opacity="0.45"
          filter="url(#shield-glow)"
        />
        <path d="M120 16 214 52v72c0 64-40 112-94 140C66 236 26 188 26 124V52z" fill="url(#shield-fill)" stroke="url(#shield-stroke)" strokeWidth="3" />
        <path d="M120 16 214 52v72c0 64-40 112-94 140C66 236 26 188 26 124V52z" fill="url(#shield-shine)" />
        <path d="M120 38 194 66v58c0 52-31 92-74 116-43-24-74-64-74-116V66z" fill="none" stroke="rgba(147,197,253,0.25)" strokeWidth="1.5" />

        {/* Lock */}
        <g className="lock">
          <path className="lock-shackle" d="M98 132v-20a22 22 0 0 1 44 0v20" fill="none" stroke="#F8FAFC" strokeWidth="9" strokeLinecap="round" />
          <rect x="84" y="128" width="72" height="58" rx="12" className="lock-body" />
          <circle cx="120" cy="152" r="7" fill="#080D19" />
          <rect x="117" y="152" width="6" height="16" rx="3" fill="#080D19" />
        </g>
      </svg>
    </div>
  );
}
