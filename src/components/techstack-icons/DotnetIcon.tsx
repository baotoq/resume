import { resolveSize, type SizedIconProps } from "./icon-props";

export function DotnetIcon({ size }: SizedIconProps) {
  const w = resolveSize(size);
  return (
    <svg
      width={w}
      height={w}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <title>.NET</title>
      <rect width="40" height="40" rx="8" fill="#512BD4" />
      <text
        x="20"
        y="25.5"
        textAnchor="middle"
        fontSize="14"
        fontFamily="Segoe UI, Arial, sans-serif"
        fontWeight="600"
        fill="#fff"
      >
        .NET
      </text>
    </svg>
  );
}
