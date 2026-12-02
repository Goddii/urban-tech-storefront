/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        cream: "#F6F4F2",
        tan: "#EADCCF",
        sand: "#D9B48F",
        cocoa: "#8F5A26",
        ink: "#17150F",
        mist: "#55514A",
      },
      fontFamily: {
        display: ["Anton", "sans-serif"],
        body: ['"Hanken Grotesk Variable"', "sans-serif"],
      },
    },
  },
  plugins: [],
};
