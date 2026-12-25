const http = require('http');
const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

// ============================================================================
// 1. DATABASE: Open 'todos.db' on disk and make sure the 'tasks' table exists
// ============================================================================
const db = new DatabaseSync(path.join(__dirname, 'todos.db'));
db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    text TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Helper: Send JSON data back to the browser
function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

// Helper: Collect incoming JSON data sent by the browser
function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => (body += chunk));
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

// ============================================================================
// 2. BACKEND SERVER: Handle every request coming from the browser
// ============================================================================
const server = http.createServer(async (req, res) => {
  const url = req.url.split('?')[0];

  // Route 1: Send the frontend webpage when user visits http://localhost:3000/
  if (req.method === 'GET' && url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    return res.end(fs.readFileSync(path.join(__dirname, 'index.html')));
  }

  // Route 2: Read all tasks from the database
  if (req.method === 'GET' && url === '/tasks') {
    const tasks = db.prepare('SELECT * FROM tasks ORDER BY id DESC').all();
    return sendJson(res, 200, tasks);
  }

  // Route 3: Save a new task into the database
  if (req.method === 'POST' && url === '/tasks') {
    try {
      const { text } = await readBody(req);
      if (!text || !text.trim()) {
        return sendJson(res, 400, { error: 'Task text cannot be empty' });
      }
      const result = db.prepare('INSERT INTO tasks (text) VALUES (?)').run(text.trim());
      return sendJson(res, 201, { id: Number(result.lastInsertRowid), text: text.trim() });
    } catch {
      return sendJson(res, 400, { error: 'Invalid JSON' });
    }
  }

  // Route 4: Delete a task by ID (example: DELETE /tasks/3)
  if (req.method === 'DELETE' && url.startsWith('/tasks/')) {
    const id = Number(url.split('/')[2]);
    if (!Number.isInteger(id) || id <= 0) {
      return sendJson(res, 400, { error: 'Invalid task ID' });
    }
    const result = db.prepare('DELETE FROM tasks WHERE id = ?').run(id);
    if (result.changes === 0) {
      return sendJson(res, 404, { error: 'Task not found' });
    }
    return sendJson(res, 200, { deletedId: id });
  }

  // Fallback for any unknown path
  res.writeHead(404);
  res.end('Not Found');
});

server.listen(3000, () => {
  console.log('Server running at http://localhost:3000');
});
