"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { useScrollLinked } from "./useScrollLinked";

type ParallaxProps = {
  children: ReactNode;
  className?: string;
  /** Pixels moved from entering to leaving the viewport (± half each way). */
  distance?: number;
  /** Scale while entering, easing to 1 by the middle of the viewport. */
  scaleFrom?: number;
};

/**
 * Drifts its content slightly against the scroll while it passes through the
 * viewport. Rest position (no JS, reduced motion) is untransformed.
 */
export function Parallax({ children, className, distance = 24, scaleFrom = 1 }: ParallaxProps) {
  const ref = useRef<HTMLDivElement>(null);
  useScrollLinked(ref);

  const style = {
    "--parallax-distance": `${distance}px`,
    "--parallax-scale": scaleFrom - 1,
  } as CSSProperties;

  return (
    <div ref={ref} className={`parallax${className ? ` ${className}` : ""}`} style={style}>
      {children}
    </div>
  );
}
