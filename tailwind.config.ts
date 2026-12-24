import type { Config } from "tailwindcss";

export default {
  darkMode: ["class", '[data-theme="dark"]'],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "var(--color-canvas)",
        paper: "var(--color-paper)",
        soft: "var(--color-soft)",
        ink: "var(--color-ink)",
        brand: "var(--color-brand)",
        "brand-active": "var(--color-brand-active)",
        muted: "var(--color-muted)",
        line: "var(--color-line)",
        gold: "var(--color-gold)",
        emerald: "var(--color-emerald)",
        warm: "var(--color-warm)",
        "warm-ink": "var(--color-warm-ink)",
        success: "var(--color-success)",
        "success-ink": "var(--color-success-ink)",
        error: "var(--color-error)",
        "error-ink": "var(--color-error-ink)",
        "class-indigo": "var(--color-class-indigo)",
        "class-indigo-ink": "var(--color-class-indigo-ink)",
        "class-slate": "var(--color-class-slate)",
        "class-slate-ink": "var(--color-class-slate-ink)",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        "3xl": "1.75rem",
      },
    },
  },
  plugins: [require("@tailwindcss/container-queries")],
} satisfies Config;
