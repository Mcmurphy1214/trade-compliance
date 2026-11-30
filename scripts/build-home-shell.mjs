// Render only the anonymous landing page, with this build's own hydration
// assets. The browser loads live articles and session data from the APIs.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { Miniflare } from 'miniflare';

const root = path.resolve('dist/server');
const config = JSON.parse(await readFile(path.join(root, 'wrangler.json'), 'utf8'));
const entry = path.resolve(root, config.main);
const files = await readdir(root, { recursive: true });
const dependencies = files.filter(file => /\.m?js$/.test(file))
  .map(file => path.join(root, file)).filter(file => file !== entry);
const runtime = new Miniflare({
  modulesRoot: root,
  modules: [entry, ...dependencies].map(file => ({ type: 'ESModule', path: file })),
  compatibilityDate: config.compatibility_date,
  compatibilityFlags: config.compatibility_flags,
  d1Databases: ['DB'],
});
try {
  const response = await runtime.dispatchFetch('https://build.invalid/', {
    headers: { Accept: 'text/html' },
  });
  const html = await response.text();
  if (!response.ok || response.headers.has('set-cookie') || html.includes('build.invalid')
      || !html.includes('COMPLIANCE WORKSPACE') || !html.includes('/_next/static/')) {
    throw new Error('Failed to render the anonymous workbench home page');
  }
  await writeFile(path.resolve(root, config.assets.directory, 'workbench-home.bin'), html);
} finally {
  await runtime.dispose();
}
