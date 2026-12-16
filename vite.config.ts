import { readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vitest/config';

/** Gera sw.js com a lista de ficheiros do build, para funcionar offline desde a 1.ª visita. */
function swPlugin(): Plugin {
  return {
    name: 'gerar-service-worker',
    apply: 'build',
    generateBundle(_o, bundle) {
      const files = Object.keys(bundle).filter((f) => !f.endsWith('.woff')).map((f) => './' + f);
      const extra = ['./', './manifest.webmanifest', './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png'];
      const tpl = readFileSync('src/sw.template.js', 'utf8');
      const src = tpl.replace('__VERSION__', Date.now().toString(36)).replace('__PRECACHE__', JSON.stringify([...extra, ...files]));
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: src });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [swPlugin()],
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 1500,
    rollupOptions: { output: { manualChunks: { phaser: ['phaser'] } } },
  },
  test: { include: ['tests/unit/**/*.test.ts'] },
});
