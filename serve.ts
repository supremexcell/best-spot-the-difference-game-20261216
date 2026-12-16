// Preview server for Kartu Pos Kembar. Serves the game/ folder on
// http://127.0.0.1:8123 for desktop play-testing. Node 22 standard
// library only, async file reads, and every request path is checked
// to stay inside game/ before a byte is sent.

import { readFile } from 'node:fs/promises';
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const GAME_DIR = resolve(fileURLToPath(new URL('./game/', import.meta.url)));
const PORT = 8123;

const CONTENT_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

function contentTypeFor(file: string): string {
  return CONTENT_TYPES[extname(file).toLowerCase()] ?? 'application/octet-stream';
}

// Turn a request URL into a file inside GAME_DIR, or null when the
// path escapes the folder or cannot be decoded.
function resolveRequestPath(url: string): string | null {
  let pathname: string;
  try {
    pathname = decodeURIComponent(new URL(url, 'http://localhost').pathname);
  } catch {
    return null;
  }
  const relative = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const file = resolve(join(GAME_DIR, relative));
  if (file !== GAME_DIR && !file.startsWith(GAME_DIR + sep)) return null;
  return file;
}

async function handleRequest(request: IncomingMessage, response: ServerResponse): Promise<void> {
  const file = resolveRequestPath(request.url ?? '/');
  if (file === null) {
    response.writeHead(403, { 'content-type': 'text/plain' }).end('forbidden');
    return;
  }
  try {
    const body = await readFile(file);
    response.writeHead(200, {
      'content-type': contentTypeFor(file),
      'content-length': body.length,
      'cache-control': 'no-store',
    });
    response.end(body);
  } catch {
    response.writeHead(404, { 'content-type': 'text/plain' }).end('not found');
  }
}

createServer((request, response) => {
  void handleRequest(request, response);
}).listen(PORT, '127.0.0.1', () => {
  console.log(`Kartu Pos Kembar preview at http://127.0.0.1:${PORT} (serving ${GAME_DIR})`);
});
