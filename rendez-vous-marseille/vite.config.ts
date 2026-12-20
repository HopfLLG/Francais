import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  // Relative Pfade: Der Ordner „dist“ läuft in jedem Unterverzeichnis, auch auf GitHub Pages.
  base: './',
  // Bilder bleiben eigene Dateien; Phaser lädt sie über ihre Adresse. Phaser allein ist etwa 1,2 MB groß.
  build: { assetsInlineLimit: 0, chunkSizeWarningLimit: 1400 },
})
