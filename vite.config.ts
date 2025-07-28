import { defineConfig } from 'vite';

export default defineConfig({
  optimizeDeps: {
    exclude: [
      'ol-ext/dist/ol-ext.css',
      'ol/ol.css'
    ]
  }
}); 