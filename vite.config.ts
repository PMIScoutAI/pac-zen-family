import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    exclude: ['lucide-react'],
    include: ['xlsx'] // Aggiungo xlsx per il pre-bundling
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          xlsx: ['xlsx'] // Separa xlsx in un chunk dedicato
        }
      }
    }
  },
  resolve: {
    alias: {
      // Fix per compatibilità xlsx
      './cptable': './cptable.js'
    }
  }
});
