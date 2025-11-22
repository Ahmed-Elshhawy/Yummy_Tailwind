/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./js/**/*.js"],
  theme: {
    extend: {
      colors: {
        yummyBg: "#0d0d0d",
        yummyText: "#f9f6f6",
        yummyLayer: "#f9f6f6ca",
      },
    },
  },
  plugins: [],
};
