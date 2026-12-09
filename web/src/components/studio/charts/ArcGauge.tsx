// The hero readiness gauge: a wide arc with a gold stroke that grows to the value,
// plus a soft glow. Geometry follows DST-Overview (380 × 150, radius 260).

const W = 380;
const H = 150;
const R = 260;
const X0 = 14;
const X1 = 366;
const YE = 108.6;
const CX = (X0 + X1) / 2;
const CY = YE + Math.sqrt(R * R - ((X1 - X0) / 2) ** 2);
const A0 = Math.atan2(YE - CY, X0 - CX);
const A1 = Math.atan2(YE - CY, X1 - CX);
const PATH = `M ${X0} ${YE} A ${R} ${R} 0 0 1 ${X1} ${YE}`;

/** x of the point at `pct` % along the arc, for the gradient end. */
function xAt(pct: number): number {
  const a = A0 + (A1 - A0) * (pct / 100);
  return CX + R * Math.cos(a);
}

export function ArcGauge({ value, id }: { value: number; id: string }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMin meet" aria-hidden style={{ display: "block", overflow: "visible" }}>
      <defs>
        <linearGradient id={`${id}-track`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={W} y2="0">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="0.16" stopColor="#ffffff" stopOpacity="0.46" />
          <stop offset="0.84" stopColor="#ffffff" stopOpacity="0.46" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-val`} gradientUnits="userSpaceOnUse" x1={X0} y1="0" x2={xAt(v)} y2="0">
          <stop offset="0" stopColor="#e8b530" stopOpacity="0" />
          <stop offset="0.45" stopColor="#f0c24a" stopOpacity="0.6" />
          <stop offset="1" stopColor="#f9df9b" />
        </linearGradient>
        <filter id={`${id}-blur`} filterUnits="userSpaceOnUse" x="-30" y="-30" width="440" height="240">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>
      <path d={PATH} fill="none" stroke={`url(#${id}-track)`} strokeWidth="1" />
      <path
        d={PATH}
        fill="none"
        stroke={`url(#${id}-val)`}
        strokeWidth="16"
        strokeLinecap="round"
        pathLength={100}
        strokeDasharray={`${v} 100`}
        filter={`url(#${id}-blur)`}
        opacity="0.5"
      />
      <path d={PATH} fill="none" stroke={`url(#${id}-val)`} strokeWidth="5" strokeLinecap="round" pathLength={100} strokeDasharray={`${v} 100`} />
    </svg>
  );
}
