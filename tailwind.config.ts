import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        background: '#000000',
        surface: '#0a0a0a',
        border: '#1a1a1a',
        muted: '#3f3f3f',
        subtle: '#262626',
        foreground: '#fafafa'
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'monospace']
      },
      boxShadow: {
        card: '0 0 0 1px rgba(255, 255, 255, 0.04)'
      }
    }
  },
  plugins: []
}

export default config
