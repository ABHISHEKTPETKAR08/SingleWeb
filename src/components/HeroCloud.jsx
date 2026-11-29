/**
 * The luminous 3D-style cloud, built from layered SVG shapes:
 * a soft outer bloom, a volumetric body lit from the upper left,
 * a cyan rim light and internal "data" lines. Static SVG, animated only
 * through transforms on wrapper elements (GPU friendly).
 */
const lobes = [
  { cx: 205, cy: 222, r: 84 },
  { cx: 300, cy: 168, r: 116 },
  { cx: 412, cy: 196, r: 92 },
  { cx: 484, cy: 250, r: 62 },
  { cx: 132, cy: 262, r: 54 },
];

function CloudShape() {
  return (
    <>
      {lobes.map((l) => (
        <circle key={`${l.cx}-${l.cy}`} cx={l.cx} cy={l.cy} r={l.r} />
      ))}
      <rect x="100" y="216" width="420" height="96" rx="48" />
    </>
  );
}

export default function HeroCloud() {
  return (
    <div className="hero-cloud" aria-hidden="true">
      <div className="hero-cloud-halo" />
      <div className="orbit orbit-a">
        <div className="orbit-carrier">
          <span className="orbit-dot" />
        </div>
      </div>
      <div className="orbit orbit-b">
        <div className="orbit-carrier">
          <span className="orbit-dot orbit-dot-cyan" />
        </div>
      </div>

      <svg className="hero-cloud-svg" viewBox="0 0 620 380" role="presentation">
        <defs>
          <radialGradient id="cloud-body" cx="0.34" cy="0.22" r="0.95" gradientUnits="objectBoundingBox">
            <stop offset="0" stopColor="#DBEAFE" />
            <stop offset="0.22" stopColor="#93C5FD" />
            <stop offset="0.52" stopColor="#3B82F6" />
            <stop offset="0.82" stopColor="#1D4ED8" />
            <stop offset="1" stopColor="#172554" />
          </radialGradient>
          <linearGradient id="cloud-rim" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#22D3EE" stopOpacity="0.9" />
            <stop offset="0.5" stopColor="#60A5FA" stopOpacity="0.2" />
            <stop offset="1" stopColor="#F8FAFC" stopOpacity="0.8" />
          </linearGradient>
          <radialGradient id="cloud-shine" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.75" />
            <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="cloud-core" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#22D3EE" stopOpacity="0.55" />
            <stop offset="1" stopColor="#22D3EE" stopOpacity="0" />
          </radialGradient>
          <clipPath id="cloud-clip">
            <CloudShape />
          </clipPath>
          <filter id="cloud-bloom" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="26" />
          </filter>
          <filter id="cloud-soft" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="10" />
          </filter>
        </defs>

        {/* Outer bloom */}
        <g fill="#3B82F6" opacity="0.55" filter="url(#cloud-bloom)">
          <CloudShape />
        </g>

        {/* Rim light: stroked under the body, so only the outer silhouette edge shows */}
        <g fill="none" stroke="url(#cloud-rim)" strokeWidth="5">
          <CloudShape />
        </g>

        {/* Volumetric body */}
        <g clipPath="url(#cloud-clip)">
          <rect x="0" y="0" width="620" height="380" fill="url(#cloud-body)" />
          {/* lower ambient occlusion */}
          <ellipse cx="320" cy="345" rx="260" ry="70" fill="#0B1E4A" opacity="0.55" filter="url(#cloud-soft)" />
          {/* inner core light */}
          <ellipse cx="330" cy="235" rx="150" ry="70" fill="url(#cloud-core)" />
          {/* specular highlights on lobes */}
          <ellipse cx="262" cy="104" rx="62" ry="34" fill="url(#cloud-shine)" />
          <ellipse cx="178" cy="172" rx="38" ry="22" fill="url(#cloud-shine)" opacity="0.7" />
          <ellipse cx="400" cy="136" rx="40" ry="22" fill="url(#cloud-shine)" opacity="0.55" />
          {/* data streams inside the cloud */}
          <g className="cloud-streams" stroke="#E0F2FE" strokeWidth="1.4" strokeLinecap="round" fill="none" opacity="0.35">
            <path d="M150 262 H300 l18 -18 H440" />
            <path d="M190 288 H360 l14 -14 H470" />
            <path d="M240 214 H330 l12 12 H420" />
          </g>
        </g>

      </svg>

      <div className="hero-cloud-shadow" />
    </div>
  );
}
