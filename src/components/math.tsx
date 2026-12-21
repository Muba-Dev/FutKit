"use client";

import katex from "katex";
import { useMemo } from "react";
import { cn } from "@/lib/utils";

type MathProps = {
  expression: string;
  block?: boolean;
  className?: string;
};

/**
 * Renders LaTeX with KaTeX. Use for MTH/PHY/CHM/ENG equations in notes and CBT.
 * Example: <Math expression="\int_0^1 x^2\,dx = \frac{1}{3}" block />
 */
export function Math({ expression, block = false, className }: MathProps) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(expression, {
        throwOnError: false,
        displayMode: block,
        strict: "ignore",
        trust: false,
      });
    } catch {
      return expression;
    }
  }, [expression, block]);

  return (
    <span
      className={cn(block ? "block my-2 overflow-x-auto" : "inline-block", className)}
      dangerouslySetInnerHTML={{ __html: html }}
      aria-label={`Math: ${expression}`}
      role="math"
    />
  );
}
