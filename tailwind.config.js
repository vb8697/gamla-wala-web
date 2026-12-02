/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/features/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          forest: '#1B5E3B',
          sage: '#6BAF7B',
          cream: '#F8F6EE',
          terracotta: '#D98B5A',
          dark: '#0F3D28',
          50: '#effaf3',
          100: '#d7f1e1',
          200: '#b1e3c7',
          300: '#82cfa8',
          400: '#4fb585',
          500: '#2c9a69',
          600: '#1e7b54',
          700: '#186245',
          800: '#154e39',
          900: '#10402f',
          950: '#0a261c',
        },
        gold: {
          50: '#fbf7ea',
          100: '#f5ecc9',
          200: '#ecd994',
          300: '#e0c062',
          400: '#d3a843',
          500: '#bf8c2e',
          600: '#a06d25',
        },
        ink: {
          900: '#101a15',
          800: '#1b2820',
          700: '#33433a',
          600: '#4d5d54',
          500: '#6b7a70',
          400: '#8f9c93',
          300: '#b6c0b9',
        },
        line: '#e9e7de',
        canvas: '#f7f6f1',
        forest: {
          950: '#082316',
          900: '#0F3D28', // Dark Green
          800: '#1B5E3B', // Forest Green
          700: '#23734a',
          600: '#2d8c5b',
        },
        sage: {
          500: '#6BAF7B', // Sage Green
          400: '#84c192',
          300: '#a3d4ae',
          200: '#c5e6cc',
          100: '#e3f4e8',
          50: '#f2faf4',
        },
        cream: {
          50: '#F8F6EE', // Official Cream
          100: '#f3efdf',
          200: '#ebe4ce',
          300: '#ded3b6',
        },
        terracotta: {
          700: '#823f1b',
          600: '#9e4f24',
          500: '#D98B5A', // Official Terracotta
          400: '#e29e74',
          100: '#f8e6dc',
          50: '#fdf7f3',
        },
      },
      fontFamily: {
        heading: ['var(--font-poppins)', 'Georgia', 'serif'],
        body: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        sans: ['var(--font-inter)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(16,26,21,0.04), 0 4px 16px -6px rgba(16,26,21,0.06)',
        lift: '0 2px 4px rgba(16,26,21,0.05), 0 18px 40px -16px rgba(16,26,21,0.22)',
        ring: '0 0 0 4px rgba(44,154,105,0.14)',
      },
      keyframes: {
        fadeIn: { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp: {
          from: { opacity: 0, transform: 'translateY(8px)' },
          to: { opacity: 1, transform: 'translateY(0)' },
        },
        slideIn: {
          from: { transform: 'translateX(100%)' },
          to: { transform: 'translateX(0)' },
        },
        drawerIn: {
          from: { transform: 'translateX(-100%)' },
          to: { transform: 'translateX(0)' },
        },
      },
      animation: {
        fadeIn: 'fadeIn .18s ease-out',
        slideUp: 'slideUp .25s ease-out',
        slideIn: 'slideIn .28s cubic-bezier(.2,.8,.2,1)',
        drawerIn: 'drawerIn .25s cubic-bezier(.2,.8,.2,1)',
      },
    },
  },
  plugins: [],
};
