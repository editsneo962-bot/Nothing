# Minimal Full-Stack App

Zero external packages (`no node_modules`, `no package.json`) — just **2 code files** and **1 database file** using built-in Node.js modules.

## Files

```text
toy/
├── index.html   # FRONTEND: What runs in the browser (HTML + CSS + fetch JS)
├── server.js    # BACKEND + DATABASE: Node.js HTTP server + SQLite queries
├── todos.db     # DATABASE FILE: Saved permanently on disk
└── README.md    # This guide
```

## Run It

```bash
node server.js
```

Open `http://localhost:3000` in your browser.

## How the Flow Works

1. **Page loads (`GET /`)**: Browser asks `server.js` for `/` -> server sends `index.html`.
2. **Load tasks (`GET /tasks`)**: `index.html` runs `fetch('/tasks')` -> `server.js` runs `SELECT * FROM tasks` on `todos.db` -> returns JSON array -> browser creates `<li>` elements.
3. **Add task (`POST /tasks`)**: Form submit runs `fetch('/tasks', { method: 'POST', body: ... })` -> `server.js` parses JSON and runs `INSERT INTO tasks` -> `todos.db` saves it -> browser reloads list.
4. **Delete task (`DELETE /tasks/:id`)**: Clicking Delete runs `fetch('/tasks/3', { method: 'DELETE' })` -> `server.js` runs `DELETE FROM tasks WHERE id = ?` -> browser reloads list.
