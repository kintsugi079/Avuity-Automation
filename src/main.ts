import { enableProdMode } from '@angular/core';
import { platformBrowser } from '@angular/platform-browser';
import { AppModule } from './app/app.module';
import { environment as env } from './environments/environment';

// Ensure all 2D canvases enable willReadFrequently for faster readbacks
(function () {
  const originalGetContext = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (contextId: any, options?: any) {
    if (contextId === '2d') {
      const opts = options && typeof options === 'object' ? { ...options, willReadFrequently: true } : { willReadFrequently: true };
      try {
        return originalGetContext.call(this, contextId, opts);
      } catch (_e) {
        // Fallback to original options if browser rejects unknown fields
        return originalGetContext.call(this, contextId, options);
      }
    }
    return originalGetContext.call(this, contextId, options);
  };
})();

if (env.production) {
  enableProdMode();
}

platformBrowser()
  .bootstrapModule(AppModule)
  .catch(err => console.error(err));
