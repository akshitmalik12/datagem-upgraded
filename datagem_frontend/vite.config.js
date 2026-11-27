import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5188,
    strictPort: true,
    host: true,
  },
  build: {
    sourcemap: false, // Strictly remove production source maps
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('plotly.js') || id.includes('react-plotly.js')) {
            return 'vendor-plotly';
          }
          if (id.includes('recharts')) {
            return 'vendor-recharts';
          }
          if (id.includes('framer-motion') || id.includes('gsap')) {
            return 'vendor-motion';
          }
          if (id.includes('@hugeicons') || id.includes('lucide-react')) {
            return 'vendor-icons';
          }
          if (id.includes('prismjs') || id.includes('refractor') || id.includes('highlight.js') || id.includes('lowlight') || id.includes('react-syntax-highlighter')) {
            return 'vendor-syntax';
          }
          if (id.includes('node_modules/react/') || id.includes('node_modules/react-dom/') || id.includes('node_modules/react-router-dom/')) {
            return 'vendor-react';
          }
        },
      },
    },
  },
});
