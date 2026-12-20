import type { ReactElement, ReactNode } from "react";
import Vuejs from "react-devicons/vuejs/original-wordmark";
import { resolveSize, type SizedIconProps } from "./icon-props";

const artwork = (Vuejs({}) as ReactElement<{ children: ReactNode }>).props
  .children;

export function VueIcon({ size }: SizedIconProps) {
  const w = resolveSize(size);
  return (
    <svg
      width={w}
      height={w}
      viewBox="0 -6.8 128 128"
      overflow="visible"
      xmlns="http://www.w3.org/2000/svg"
    >
      <title>Vue</title>
      {artwork}
    </svg>
  );
}
