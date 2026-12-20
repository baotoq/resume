import {
  Children,
  cloneElement,
  type ReactElement,
  type ReactNode,
} from "react";
import Vuejs from "react-devicons/vuejs/original-wordmark";
import { resolveSize, type SizedIconProps } from "./icon-props";

const [wordmark, ...mark] = Children.toArray(
  (Vuejs({}) as ReactElement<{ children: ReactNode }>).props.children,
) as ReactElement<Record<string, unknown>>[];

const boldWordmark = cloneElement(wordmark, {
  className: "vue-wordmark",
  strokeWidth: 1.4,
  strokeLinejoin: "round",
});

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
      {boldWordmark}
      {mark}
    </svg>
  );
}
