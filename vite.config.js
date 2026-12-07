import { defineConfig } from 'vite';

// base './' → todas las rutas del build son relativas, así funciona en
// https://usuario.github.io/<cualquier-repo>/ sin configurar nada más.
export default defineConfig({
  base: './',
  build: {
    target: 'es2020',
    outDir: 'dist',
    assetsInlineLimit: 0,
  },
});
