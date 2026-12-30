/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Montserrat"', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
        display: ['"Montserrat"', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
      },
      colors: {
        brand: {
          primary: '#005CA2',
          primaryHover: '#004982',
          accent: '#0D6EFD',
          canvas: '#F6F6F6',
          surface: '#FFFFFF',
          nav: '#F8F9FA',
          ink: '#232324',
          body: '#383636',
          muted: '#666666',
          border: '#DDDDDD',
          inputBorder: '#D3D3D3',
        },
        clinicalDark: {
          bg: '#0A1015',
          surface: '#191E23',
          surfaceRaised: '#252A2F',
          text: '#F5F8FB',
          textMuted: '#9CA0A4',
          border: '#31363A',
          accent: '#007FDF',
        },
      },
      boxShadow: {
        card: '0px 6px 20px 0px rgba(0, 0, 0, 0.12)',
        nav: '0px 2px 4px 0px rgba(0, 0, 0, 0.1)',
        btn: '0px 4px 8px 0px rgba(0, 0, 0, 0.1)',
        iconBtn: '0px 4px 12px 0px rgba(0, 0, 0, 0.12)',
        modal: '0px 2px 10px 0px rgba(0, 0, 0, 0.1)',
        focusRing: '0px 0px 0px 0.25rem rgba(13, 110, 253, 0.25)',
      },
      borderRadius: {
        xs: '5px',
        sm: '6px',
        md: '8px',
        lg: '10px',
        xl: '12px',
        xxl: '20px',
      },
    },
  },
  plugins: [],
}
