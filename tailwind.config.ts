import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
      },
      backgroundColor: {
        'white/5': 'rgba(255, 255, 255, 0.05)',
        'white/10': 'rgba(255, 255, 255, 0.1)',
        'white/20': 'rgba(255, 255, 255, 0.2)',
        'green-400/20': 'rgba(74, 222, 128, 0.2)',
        'red-400/20': 'rgba(248, 113, 113, 0.2)',
        'gray-400/20': 'rgba(156, 163, 175, 0.2)',
        'purple-500/20': 'rgba(168, 85, 247, 0.2)',
      },
      borderColor: {
        'white/5': 'rgba(255, 255, 255, 0.05)',
        'white/10': 'rgba(255, 255, 255, 0.1)',
        'white/15': 'rgba(255, 255, 255, 0.15)',
        'white/20': 'rgba(255, 255, 255, 0.2)',
        'purple-500/30': 'rgba(168, 85, 247, 0.3)',
        'purple-500/50': 'rgba(168, 85, 247, 0.5)',
      },
      ringColor: {
        'purple-500/50': 'rgba(168, 85, 247, 0.5)',
      },
      backdropBlur: {
        xs: '2px',
      }
    },
  },
  plugins: [],
};
export default config;