import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const publicDir = fileURLToPath(new URL('./public', import.meta.url))

// Gilroy is licensed and not in the repo (see public/fonts/README.md). Drop each
// url('/fonts/…') source whose file isn't in public/fonts, so the browser doesn't fetch a
// missing file (it gets the HTML page back and logs "Failed to decode downloaded font").
// The local() sources stay; once the licensed files are added they're used automatically.
function optionalFonts() {
  return {
    name: 'optional-fonts',
    enforce: 'pre',
    transform(code, id) {
      if (!id.split('?')[0].endsWith('/src/styles/fonts.css')) return null
      return code.replace(/,\s*url\('(\/fonts\/[^']+)'\)\s*format\('[^']+'\)/g,
        (src, path) => (existsSync(publicDir + path) ? src : ''))
    },
  }
}

// base './' so the built prototype works from any folder or host
export default defineConfig({ plugins: [optionalFonts(), react()], base: './' })
