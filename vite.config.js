import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// BASE_PATH is set by the deploy workflow (GitHub Pages serves the site from /<repo>/).
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  plugins: [react()],
})
