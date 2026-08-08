import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--brand-primary)",
        foreground: "var(--brand-white)",
        brand: {
          primary: "var(--brand-primary)",
          accent: "var(--brand-accent)",
          goldenrod: "var(--brand-goldenrod)",
          offwhite: "var(--brand-offwhite)",
          white: "var(--brand-white)",
          black: "var(--brand-black)",
          pink: "var(--brand-pink)",
        },
      },
      fontFamily: {
        heading: ["var(--font-imbue)", "serif"],
        mono: ["var(--font-victor-mono)", "monospace"],
        body: ["var(--font-victor-mono)", "monospace"],
      },
      boxShadow: {
        "paper-sm": "4px 5px 0 rgba(0, 0, 0, 0.2)",
        "paper-md": "6px 8px 0 rgba(0, 0, 0, 0.25)",
        "paper-lg": "8px 10px 0 rgba(0, 0, 0, 0.25)",
        "paper-xl": "10px 12px 0 rgba(0, 0, 0, 0.25)",
        "pin": "0 2px 3px rgba(0, 0, 0, 0.35)",
        "badge": "0 2px 4px rgba(0, 0, 0, 0.25)",
        "chevron": "3px 3px 0 rgba(0, 0, 0, 0.15)",
      },
      borderRadius: {
        none: "0px",
        sm: "2px",
        md: "6px",
        lg: "8px",
        full: "9999px",
      },
      letterSpacing: {
        tracked: "0.1em",
      },
      keyframes: {
        ctaGlow: {
          "0%, 100%": { boxShadow: "0 0 0 rgba(254, 225, 1, 0)" },
          "50%": { boxShadow: "0 0 24px rgba(254, 225, 1, 0.6)" },
        },
        accordionSlide: {
          from: { height: "0px", opacity: "0", transform: "translateY(-4px)" },
          to: { height: "var(--radix-accordion-content-height)", opacity: "1", transform: "translateY(0)" },
        },
        accordionSlideUp: {
          from: { height: "var(--radix-accordion-content-height)", opacity: "1", transform: "translateY(0)" },
          to: { height: "0px", opacity: "0", transform: "translateY(-4px)" },
        }
      },
      animation: {
        "cta-glow": "ctaGlow 2.4s ease-in-out infinite",
        "accordion-down": "accordionSlide 300ms ease-out",
        "accordion-up": "accordionSlideUp 300ms ease-out",
      }
    },
  },
  plugins: [],
};
export default config;
