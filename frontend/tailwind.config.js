/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.js",
    "./src/**/*.html"
  ],
  theme: {
    extend: {
      colors: {
        space: {
          black: '#000000',
          dark: '#0a0a0a',
          blue: '#4a9eff'
        }
      },
      animation: {
        'spin-slow': 'spin 3s linear infinite',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'follow-pulse': 'followPulse 2s infinite',
        'widget-entrance': 'widgetEntrance 0.6s cubic-bezier(0.4, 0, 0.2, 1) forwards'
      },
      keyframes: {
        followPulse: {
          '0%': { opacity: '0.8' },
          '50%': { opacity: '1' },
          '100%': { opacity: '0.8' }
        },
        widgetEntrance: {
          'to': {
            opacity: '1',
            transform: 'translateY(0) scale(1)'
          }
        }
      },
      backdropBlur: {
        xs: '2px',
      }
    },
  },
  plugins: [],
}