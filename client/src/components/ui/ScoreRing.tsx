"use client";

interface ScoreRingProps {
  score: number; // 0–100
  size?: number;
  strokeWidth?: number;
}

export function ScoreRing({ score, size = 128, strokeWidth = 10 }: ScoreRingProps) {
  const r = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * r;
  const filled = (score / 100) * circumference;
  const gap = circumference - filled;

  const color =
    score >= 70
      ? "var(--success)"
      : score >= 40
      ? "var(--warning)"
      : "var(--danger)";

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      aria-label={`Match score: ${score}%`}
      role="img"
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="var(--surface-3)"
        strokeWidth={strokeWidth}
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeDasharray={`${filled} ${gap}`}
        strokeLinecap="round"
        strokeDashoffset={circumference / 4}
        style={{ transition: "stroke-dasharray 0.6s ease" }}
      />
      <text
        x="50%"
        y="50%"
        textAnchor="middle"
        dominantBaseline="central"
        fill={color}
        fontSize={size * 0.22}
        fontWeight="700"
        fontFamily="var(--font-inter), system-ui, sans-serif"
      >
        {score}%
      </text>
    </svg>
  );
}
