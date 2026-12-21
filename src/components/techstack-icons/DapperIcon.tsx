import { resolveSize, type SizedIconProps } from "./icon-props";

export function DapperIcon({ size }: SizedIconProps) {
  const w = resolveSize(size);
  return (
    <svg
      width={(w * 91.64) / 122.24}
      height={w}
      viewBox="19.25 0 91.64 122.24"
      overflow="visible"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <title>Dapper</title>
      <image href="/dapper-logo.png" x="26.7" y="7" width="74.6" height="82" />
      <text
        x="64"
        y="122"
        textAnchor="middle"
        fontSize="27"
        fontFamily="Arial, sans-serif"
        fontWeight="700"
        fill="currentColor"
      >
        Dapper
      </text>
    </svg>
  );
}
