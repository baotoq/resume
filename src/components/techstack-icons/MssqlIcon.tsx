import type { ReactElement, ReactNode } from "react";
import Microsoftsqlserver from "react-devicons/microsoftsqlserver/plain-wordmark";
import { resolveSize, type SizedIconProps } from "./icon-props";

const artwork = (
  Microsoftsqlserver({}) as ReactElement<{ children: ReactNode }>
).props.children;

export function MssqlIcon({ size }: SizedIconProps) {
  const h = resolveSize(size);
  return (
    <svg
      width={(h * 128) / 98.6}
      height={h}
      viewBox="0 12.2 128 98.6"
      fill="#ee352c"
      overflow="visible"
      xmlns="http://www.w3.org/2000/svg"
    >
      <title>MSSQL</title>
      {artwork}
    </svg>
  );
}
