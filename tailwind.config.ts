import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#102338",
        sand: "#f5f1e8",
        pine: "#0f5b50",
        rust: "#c76a32",
        fog: "#dde6eb"
      },
      boxShadow: {
        panel: "0 12px 40px rgba(16, 35, 56, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
