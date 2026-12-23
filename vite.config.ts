import { defineConfig } from 'vite'

export default defineConfig({
  base: './', // caminhos relativos: o mesmo build roda dentro do app no iPhone
  server: { host: true },
  preview: { host: true },
})
