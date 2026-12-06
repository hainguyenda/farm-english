/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        soil: { 300: '#c99a6b', 500: '#9a6a43', 700: '#6b4529' },
        leaf: { 300: '#a8d672', 500: '#6fb345', 700: '#3f7d2a' },
        cream: '#fff7e6',
        bark: '#5a3a22',
      },
      fontFamily: { cozy: ['"Trebuchet MS"', 'ui-rounded', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
};
