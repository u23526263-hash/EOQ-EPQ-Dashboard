import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// GitHub Pages project site. Netlify (and any domain-root host) sets BASE_PATH=/.
const base = process.env.BASE_PATH ?? '/EOQ-EPQ-Dashboard/'

export default defineConfig({
  plugins: [react()],
  base,
  build: {
    chunkSizeWarningLimit: 1200,
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
  },
})
