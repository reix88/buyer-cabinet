import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Относительные пути: сборка работает и на GitHub Pages (/<repo>/), и в корне любого статического хостинга.
  base: './',
})
