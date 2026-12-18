import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import istanbul from 'vite-plugin-istanbul';
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [tailwindcss(), ...(mode === 'e2e' ? [istanbul({ include: 'src/**/*', extension: ['.js', '.jsx'], requireEnv: false, checkProd: true })] : [])],
  build: { sourcemap: mode === 'e2e' },
  optimizeDeps: { include: ['react/jsx-runtime', 'react/jsx-dev-runtime'] },
  esbuild: { jsx: 'automatic' },
}));
