/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        burdeo: {
          950: '#2A0C12',
          900: '#531B24',
          700: '#6A2931',
        },
        arena: '#C6B7A2',
        champagne: '#E7D8C3',
        marfil: '#F3ECE2',
        rosa: {
          botanico: '#B86F7A',
          polvo: '#D7B8BC',
        },
        tinta: {
          DEFAULT: '#3A2A2D',
          suave: '#6E5A5E',
        },
      },
      fontFamily: {
        serif: ["'Cormorant Garamond'", 'Georgia', 'serif'],
        sans: ["'Montserrat'", 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        tarjeta: '0 20px 45px -15px rgba(83, 27, 36, 0.28)',
        lacre: '0 10px 25px -5px rgba(83, 27, 36, 0.55)',
        editorial: '0 0 70px rgba(18, 4, 8, 0.72)',
      },
      backgroundImage: {
        'burdeo-radial':
          'radial-gradient(ellipse 85% 45% at 50% 0%, rgba(106, 41, 49, 0.35), transparent 72%)',
      },
    },
  },
  plugins: [],
};
