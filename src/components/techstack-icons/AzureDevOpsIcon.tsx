import { useId } from "react";
import { resolveSize, type SizedIconProps } from "./icon-props";

export function AzureDevOpsIcon({ size }: SizedIconProps) {
  const h = resolveSize(size);
  const id = useId();
  return (
    <svg
      width={(h * 183.4) / 128}
      height={h}
      viewBox="0.6 0 183.4 128"
      overflow="visible"
      xmlns="http://www.w3.org/2000/svg"
    >
      <title>Azure DevOps</title>
      <defs>
        <linearGradient
          id={id}
          x1="9"
          y1="16.97"
          x2="9"
          y2="1.03"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#0078d4" />
          <stop offset="0.16" stopColor="#1380da" />
          <stop offset="0.53" stopColor="#3c91e5" />
          <stop offset="0.82" stopColor="#559cec" />
          <stop offset="1" stopColor="#5ea0ef" />
        </linearGradient>
      </defs>
      <path
        transform="translate(35.625 -6.375) scale(6.375)"
        fill={`url(#${id})`}
        d="M17,4v9.74l-4,3.28-6.2-2.26V17L3.29,12.41l10.23.8V4.44Zm-3.41.49L7.85,1V3.29L2.58,4.84,1,6.87v4.61l2.26,1V6.57Z"
      />
      <text
        x="93"
        y="128"
        textAnchor="middle"
        fontSize="27"
        fontFamily="Arial, sans-serif"
        fontWeight="700"
        fill="currentColor"
      >
        Azure DevOps
      </text>
    </svg>
  );
}
