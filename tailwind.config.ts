export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: { brand: { DEFAULT: "#0277b5", dark: "#075985", soft: "#e0f2fe" }, ink: "#0f2a3d", mute: "#526b7d" },
      boxShadow: { card: "0 1px 2px rgba(7,89,133,.06), 0 6px 20px rgba(7,89,133,.07)" },
    },
  },
  plugins: [],
};
