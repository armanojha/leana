import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const root = process.cwd();
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.lrc': 'text/plain' };

async function handleRequest(request, response) {
  const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  const file = join(root, normalize(pathname === '/' ? '/index.html' : pathname).replace(/^[/\\]+/, ''));
  if (!file.startsWith(root)) {
    response.writeHead(403).end();
    return;
  }
  try {
    const content = await readFile(file);
    response.writeHead(200, { 'content-type': `${types[extname(file)] || 'application/octet-stream'}; charset=utf-8` });
    response.end(content);
  } catch {
    response.writeHead(404).end('Not found');
  }
}

const firstPort = Number(process.env.PORT) || 4173;
function start(port) {
  const server = createServer(handleRequest);
  server.once('error', error => {
    if (error.code === 'EADDRINUSE' && port < firstPort + 19) {
      start(port + 1);
      return;
    }
    console.error(`Could not start Leana: ${error.message}`);
    process.exitCode = 1;
  });
  server.listen(port, '127.0.0.1', () => console.log(`Preview: http://localhost:${port}`));
}
start(firstPort);
