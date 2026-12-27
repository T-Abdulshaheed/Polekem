tailwind.config = {
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Noto Sans Arabic"', '"Inter"', 'system-ui', '-apple-system', 'Tahoma', 'Arial', 'sans-serif'],
        en: ['"Inter"', '"Noto Sans Arabic"', 'system-ui', 'sans-serif'],
        cert: ['"Noto Sans Arabic"', '"Inter"', 'Tahoma', 'sans-serif']
      },
      colors: {
        saas: {
          blue: '#2563EB',
          blueDark: '#1D4ED8',
          blueSoft: '#EFF6FF',
          navy: '#102A43',
          navyLight: '#1B3A57',
          navyDeep: '#0B1E33',
          teal: '#14B8A6',
          tealDark: '#0D9488',
          tealSoft: '#F0FDFA',
          gold: '#F59E0B',
          goldSoft: '#FFFBEB',
          bg: '#F4F7FB',
          card: '#FFFFFF',
          ink: '#172B4D',
          muted: '#64748B',
          border: '#E2E8F0'
        },
        calm: {
          bg: '#F4F7FB',
          surface: '#FFFFFF',
          ink: '#172B4D',
          muted: '#64748B',
          teal: '#2563EB',
          tealDark: '#1D4ED8',
          tealSoft: '#EFF6FF',
          plum: '#102A43',
          sienna: '#0D9488',
          siennaDark: '#0F766E',
          gold: '#F59E0B',
          beige: '#FFFBEB'
        }
      }
    }
  }
};
