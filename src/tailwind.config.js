/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './sidepanel.tsx',
    './App.tsx',
    './background/**/*.{ts,tsx}',
    './contents/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx,js,jsx}',
    './sidepanel/**/*.{html,tsx}'
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: []
};
