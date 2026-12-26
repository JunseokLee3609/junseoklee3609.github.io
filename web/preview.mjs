import { createServer } from 'node:http';
import { extname } from 'node:path';
import { readFile } from 'node:fs/promises';

const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.gif': 'image/gif',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf',
  '.json': 'application/json', '.pdf': 'application/pdf', '.ico': 'image/x-icon'
};

// Resolve only the files and directory trees included in the static export.
function assetPath(path, files, directories) {
  if (files.has(path)) return files.get(path);
  for (const [prefix, source] of directories) {
    if (path.startsWith(prefix + '/')) return source + path.slice(prefix.length);
  }
}

export function servePreview(routes, files, directories, port) {
  const cache = new Map();
  function generate(path) {
    if (!cache.has(path)) cache.set(path, routes.get(path)());
    return cache.get(path);
  }

  // Keep the interactive detector article ready for the first reader.
  generate('notes/cms-hardware.html');
  generate('hardware.js');

  const server = createServer(async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, {Allow: 'GET, HEAD'}).end();
      return;
    }
    let path;
    try {
      path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname.slice(1));
    } catch {
      res.writeHead(400).end();
      return;
    }
    if (!path || path.endsWith('/')) path += 'index.html';
    if (path.includes('\\') || path.includes('\0') || path.split('/').some(part => part.startsWith('.'))) {
      res.writeHead(404).end();
      return;
    }
    try {
      const source = assetPath(path, files, directories);
      if (!routes.has(path) && !source) {
        res.writeHead(404).end();
        return;
      }
      const body = routes.has(path) ? generate(path) : await readFile(source);
      res.writeHead(200, {'Content-Type': types[extname(path)] || 'application/octet-stream'});
      res.end(req.method === 'HEAD' ? undefined : body);
    } catch (error) {
      if (['ENOENT', 'ENOTDIR', 'EISDIR'].includes(error.code)) {
        res.writeHead(404).end();
        return;
      }
      console.error(path, error);
      res.writeHead(500).end();
    }
  });
  server.listen(port, '127.0.0.1', () => {
    console.log('RAM preview: http://127.0.0.1:' + port + '/ · ' + [...cache.keys()].join(', '));
  });
}
