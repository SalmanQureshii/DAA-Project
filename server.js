// server.js — static server + node position saver (no dependencies)
const http = require('http');
const fs   = require('fs');
const path = require('path');

const PORT     = 3000;
const ROOT     = __dirname;
const APP_FILE = path.join(ROOT, 'app.js');

const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
  '.bin': 'application/octet-stream'
};

function saveNode(id, x, y) {
  if (!/^[A-Za-z0-9_]+$/.test(id)) throw new Error('Invalid node id');
  if (!Number.isFinite(x) || !Number.isFinite(y)) throw new Error('Invalid coordinates');

  let src = fs.readFileSync(APP_FILE, 'utf8');

  // matches:  id:'E_PHTL', ... f:4, x:38, y:18
  const re = new RegExp(`(id:\\s*'${id}'[^}]*?f:\\s*\\d+\\s*,\\s*x:\\s*)-?[\\d.]+(\\s*,\\s*y:\\s*)-?[\\d.]+`);
  if (!re.test(src)) throw new Error(`Node ${id} not found in app.js`);

  // one-time backup
  const bak = APP_FILE + '.bak';
  if (!fs.existsSync(bak)) fs.copyFileSync(APP_FILE, bak);

  src = src.replace(re, (m, a, b) => a + x + b + y);

  // write to temp file then rename, so app.js is never left half-written
  const tmp = APP_FILE + '.tmp';
  fs.writeFileSync(tmp, src);
  fs.renameSync(tmp, APP_FILE);
}

const server = http.createServer((req, res) => {
  // ── Save endpoint ──
  if (req.method === 'POST' && req.url === '/api/save-node') {
    let body = '';
    req.on('data', c => { body += c; if (body.length > 10000) req.destroy(); });
    req.on('end', () => {
      try {
        const { id, x, y } = JSON.parse(body);
        saveNode(id, Number(x), Number(y));
        console.log(`✓ Saved ${id}  x:${x}  y:${y}`);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true }));
      } catch (err) {
        console.error('✕', err.message);
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: false, error: err.message }));
      }
    });
    return;
  }

  // ── Static files ──
  let urlPath = decodeURIComponent(req.url.split('?')[0]);
  if (urlPath === '/') urlPath = '/index.html';
  const filePath = path.join(ROOT, urlPath);

  if (!filePath.startsWith(ROOT)) { res.writeHead(403); return res.end('Forbidden'); }

  fs.readFile(filePath, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-store'
    });
    res.end(data);
  });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`SHU Campus Navigation running at http://localhost:${PORT}`);
  console.log('Shift + drag a node → position is written to app.js automatically.');
});