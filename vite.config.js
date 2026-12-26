import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  // Относительные пути к JS и CSS: сборка работает на GitHub Pages при любом имени репозитория.
  base: './',
});
