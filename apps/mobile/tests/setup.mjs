// Lets Node run the app's own TypeScript: resolves aliases, JSON and the two native modules the stores touch.
import { registerHooks } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const root = path.resolve(import.meta.dirname, '..');
const stubs = {
  '@react-native-async-storage/async-storage':
    'const m=globalThis.__storage??=new Map();export default{getItem:async k=>m.get(k)??null,setItem:async(k,v)=>void m.set(k,v),removeItem:async k=>void m.delete(k)}',
};
registerHooks({
  resolve(specifier, context, next) {
    if (stubs[specifier]) return { url: `stub:${specifier}`, format: 'module', shortCircuit: true };
    if (specifier === 'zustand/index.js') return next('zustand', context);
    if (specifier === 'zustand/middleware.js') return next('zustand/middleware', context);
    let base = null;
    if (specifier.startsWith('@/')) base = path.join(root, specifier.slice(2));
    else if (specifier.startsWith('.') && context.parentURL?.startsWith('file:') && !context.parentURL.includes('node_modules'))
      base = path.resolve(path.dirname(fileURLToPath(context.parentURL)), specifier);
    if (base) for (const file of [base, `${base}.ts`, `${base}/index.ts`])
      if (fs.existsSync(file) && fs.statSync(file).isFile())
        return { url: pathToFileURL(file).href, format: file.endsWith('.json') ? 'json-module' : 'module-typescript', shortCircuit: true };
    return next(specifier, context);
  },
  load(url, context, next) {
    if (url.startsWith('stub:')) return { format: 'module', source: stubs[url.slice(5)], shortCircuit: true };
    if (url.endsWith('.json') && url.startsWith('file:') && !url.includes('node_modules'))
      return { format: 'module', source: `export default ${fs.readFileSync(fileURLToPath(url), 'utf8')}`, shortCircuit: true };
    return next(url, context);
  },
});
