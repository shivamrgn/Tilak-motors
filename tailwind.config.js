/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#0B1F3A',
          50: '#EEF2F8',
          100: '#D4DFEE',
          700: '#133159',
          800: '#0F2849',
          900: '#0B1F3A',
          950: '#071528',
        },
        amber: {
          DEFAULT: '#F5A623',
          50: '#FEF7E6',
          100: '#FDEBC2',
          400: '#F7B94B',
          500: '#F5A623',
          600: '#D98C0F',
          700: '#B36F09',
        },
        slate: {
          DEFAULT: '#475569',
        },
        surface: '#F8FAFC',
        success: '#16A34A',
        danger: '#DC2626',
      },
      fontFamily: {
        heading: ['Poppins', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 4px 20px -2px rgba(11, 31, 58, 0.08)',
        card: '0 8px 30px -4px rgba(11, 31, 58, 0.10)',
      },
    },
  },
  plugins: [],
};
