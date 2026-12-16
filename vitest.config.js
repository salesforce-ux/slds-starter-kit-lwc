import { defineConfig, mergeConfig } from 'vitest/config';
import viteConfig from './vite.config.js';

export default mergeConfig(viteConfig, defineConfig({
  // Keep decorators intact until the LWC compiler runs.
  esbuild: { target: 'esnext' },
  test: {
    include: ['tests/**/*.test.{js,ts}'],
    environment: 'jsdom',
  },
}));
