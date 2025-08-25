module.exports = {
  content: ['./src/**/*.{html,ts}'],
  theme: {
    extend: {
      colors: {
        primary: 'var(--primary)',
        error: 'var(--error)',
        'primary-background': 'var(--primary-background)',
        'primary-background-light': 'var(--primary-background-light)',
        'navbar-background': 'var(--navbar-background)',
      },
      padding: {
        'safe-top': 'var(--ion-safe-area-top)',
        'safe-bottom': 'var(--ion-safe-area-bottom)'
      }
    }
  },
  plugins: [
    require('@tailwindcss/aspect-ratio'),
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography')
  ]
}
