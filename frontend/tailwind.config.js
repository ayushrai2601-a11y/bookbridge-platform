/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#F0F4FA',
          100: '#DCE5F2',
          200: '#B8CBE5',
          300: '#8BAAD4',
          400: '#5C85BE',
          500: '#35619F',
          600: '#24487D',
          700: '#1B3763',
          800: '#142A4E',
          900: '#0F2547',
          950: '#09172E',
        },
        beige: {
          50: '#FBF9F5',
          100: '#F7F3EB',
          200: '#EFE7D6',
          300: '#E5DAC3',
          400: '#D4C29E',
          500: '#BEA476',
        },
        brass: {
          400: '#D9AE52',
          500: '#C89B3C',
          600: '#A87D27',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      boxShadow: {
        card: '0 4px 20px -2px rgba(15, 37, 71, 0.06), 0 2px 6px -1px rgba(15, 37, 71, 0.04)',
        'card-hover': '0 14px 32px -4px rgba(15, 37, 71, 0.12), 0 4px 12px -2px rgba(15, 37, 71, 0.06)',
      },
    },
  },
  plugins: [],
};
