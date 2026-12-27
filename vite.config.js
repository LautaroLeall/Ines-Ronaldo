import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;
          if (id.includes('framer-motion')) return 'vendor-motion';
          if (id.includes('swiper')) return 'vendor-swiper';
          if (id.includes('lucide-react') || id.includes('sonner') || id.includes('lenis')) {
            return 'vendor-ui';
          }
          return 'vendor';
        },
      },
    },
  },
});
