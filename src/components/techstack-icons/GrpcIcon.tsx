import { useId } from "react";
import { resolveSize, type SizedIconProps } from "./icon-props";

export function GrpcIcon({ size }: SizedIconProps) {
  const w = resolveSize(size);
  const id = useId();
  return (
    <svg
      width={w}
      height={w}
      viewBox="0 0 128 128"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <title>gRPC</title>
      <svg
        x="4"
        y="21"
        width="120"
        height="54.5"
        viewBox="0 3.5 88 40"
        aria-hidden="true"
      >
        <defs>
          <linearGradient
            id={`${id}l`}
            x1="2.8"
            x2="41.7"
            y1="0"
            y2="0"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0" stopColor="#74cbcb" />
            <stop offset="1" stopColor="#00b0ad" />
          </linearGradient>
          <linearGradient
            id={`${id}r`}
            x1="86.9"
            x2="64"
            y1="0"
            y2="0"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0" stopColor="#74cbcb" />
            <stop offset="1" stopColor="#00b5b2" />
          </linearGradient>
          <clipPath id={`${id}cl`}>
            <path
              transform="rotate(-135.2127 22.2272 23.47)"
              d="M8.4598 9.7025h27.535v27.535H8.4598z"
            />
          </clipPath>
          <clipPath id={`${id}cr`}>
            <path
              transform="rotate(-135.2127 75.4332 23.2399)"
              d="M67.3578 15.1645h16.1509v16.1509H67.3578z"
            />
          </clipPath>
        </defs>
        <rect
          x="2"
          y="3"
          width="41"
          height="41"
          fill={`url(#${id}l)`}
          clipPath={`url(#${id}cl)`}
        />
        <rect
          x="63"
          y="11"
          width="25"
          height="25"
          fill={`url(#${id}r)`}
          clipPath={`url(#${id}cr)`}
        />
        <path
          fill="#244B5A"
          d="M23.0105 11.6979 11.2639 23.5324l11.8342 11.7468 10.0115-.0372-10.4982-10.4145 51.842-.1923-4.5437 4.5747 5.0057-.0186 5.8734-5.9171-5.917-5.8733-5.0057.0186 4.5776 4.5412-51.8418.1922 10.4203-10.492z"
        />
      </svg>
      <text
        x="64"
        y="122"
        textAnchor="middle"
        fontSize="30"
        fontFamily="Arial, sans-serif"
        fontWeight="700"
        fill="currentColor"
      >
        gRPC
      </text>
    </svg>
  );
}
