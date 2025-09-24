import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    exclude: ['lucide-react'],
    include: ['xlsx']
  },
  build: {
    commonjsOptions: {
      // Fix per librerie CommonJS come xlsx
      transformMixedEsModules: true,
      include: [/xlsx/, /node_modules/]
    },
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          // Mette xlsx in un chunk separato per evitare conflitti
          if (id.includes('xlsx')) {
            return 'xlsx';
          }
          if (id.includes('node_modules')) {
            return 'vendor';
          }
        }
      }
    }
  },
  define: {
    // Fix per variabili globali richieste da xlsx
    global: 'globalThis'
  }
});
