import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return;

          // React inti dipisah agar cache lintas halaman stabil
          if (
            id.includes('/node_modules/react/') ||
            id.includes('/node_modules/react-dom/') ||
            id.includes('/node_modules/scheduler/')
          ) {
            return 'vendor-react';
          }

          // Pecah Firebase per modul agar auth/storage tidak ikut saat iklan dibuka
          if (id.includes('/node_modules/firebase/firestore') || id.includes('/node_modules/@firebase/firestore')) {
            return 'firebase-firestore';
          }
          if (id.includes('/node_modules/firebase/auth') || id.includes('/node_modules/@firebase/auth')) {
            return 'firebase-auth';
          }
          if (id.includes('/node_modules/firebase/storage') || id.includes('/node_modules/@firebase/storage')) {
            return 'firebase-storage';
          }
          if (id.includes('/node_modules/firebase/') || id.includes('/node_modules/@firebase/')) {
            return 'firebase-core';
          }

          // Library lain dibiarkan mengikuti code-splitting rute / dynamic import
          return undefined;
        },
      },
    },
    chunkSizeWarningLimit: 1000,
  },
  esbuild: {},
});