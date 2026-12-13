/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        canvas: '#f7f7f5',
        panel: '#ffffff',
        ink: '#141416',
        muted: '#414147',
        line: '#c5c5c3',
        accent: '#2545ce',
        wash: '#e9ecf8',
      },
      fontFamily: {
        body: ['Inter_400Regular', 'Arial', 'sans-serif'],
        'body-medium': ['Inter_500Medium', 'Arial', 'sans-serif'],
        'body-semibold': ['Inter_600SemiBold', 'Arial', 'sans-serif'],
        mono: ['JetBrainsMono_400Regular', 'monospace'],
        'mono-medium': ['JetBrainsMono_500Medium', 'monospace'],
      },
      boxShadow: {
        soft: '0 18px 60px rgba(25, 21, 18, 0.08)',
      },
      letterSpacing: {
        whisper: '0.24em',
        tight: '-0.02em',
      },
    },
  },
  plugins: [],
};
