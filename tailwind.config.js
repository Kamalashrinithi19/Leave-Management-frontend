module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#122033",
      },
      boxShadow: {
        soft: "0 10px 40px -10px rgba(0,0,0,0.05)",
      },
      animation: {
        'float-in': 'float-in 0.6s ease-out forwards',
      },
      keyframes: {
        'float-in': {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        }
      }
    },
  },
  plugins: [],
}
