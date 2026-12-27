import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/** Genera dist/sw.js con la lista de archivos que se guardan para usar la web sin conexión. */
function offline() {
  let dist;
  return {
    name: 'offline',
    apply: 'build',
    configResolved(config) {
      dist = join(config.root, config.build.outDir);
    },
    closeBundle() {
      const files = readdirSync(dist, { recursive: true, withFileTypes: true })
        .filter((f) => f.isFile())
        .map((f) => join(f.parentPath, f.name).slice(dist.length + 1).replaceAll('\\', '/'))
        // Los .woff son la versión antigua de los .woff2: ningún móvil actual los pide.
        .filter((f) => f !== 'sw.js' && !f.endsWith('.woff'))
        .sort();
      const source = readFileSync(new URL('./src/sw.js', import.meta.url), 'utf8');
      const hash = createHash('sha256').update(source);
      files.forEach((f) => hash.update(f).update(readFileSync(join(dist, f))));
      const version = hash.digest('hex').slice(0, 12);
      writeFileSync(join(dist, 'sw.js'), source.replace("'__VERSION__'", `'${version}'`).replace('= __FILES__', `= ${JSON.stringify(files)}`));
    },
  };
}

export default defineConfig({
  plugins: [react(), offline()],
  base: './',
  server: { port: 5180, host: true },
});
