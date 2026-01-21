const express = require("express");
const cors = require("cors");
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const app = express();
const db = new sqlite3.Database("./db.sqlite");

// Настройки
app.use(cors()); // Чтобы фронтенд мог делать запросы к бэку
app.use(express.json()); // Чтобы сервер понимал JSON в теле запроса (req.body)

// --- РОУТЫ ДЛЯ ХОСТОВ ---

// Получить все хосты
app.get("/api/hosts", (req, res) => {
  db.all("SELECT * FROM hosts", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Добавить новый хост
app.post("/api/hosts", (req, res) => {
  const { name, ip, status } = req.body;
  db.run(
    "INSERT INTO hosts (name, ip, status) VALUES (?, ?, ?)",
    [name, ip, status || 'online'],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID, ok: true });
    }
  );
});

// Удалить хост
app.delete("/api/hosts/:id", (req, res) => {
  db.run("DELETE FROM hosts WHERE id = ?", [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ ok: true });
  });
});

// --- РОУТЫ ДЛЯ МЕТРИК ---

// Получить метрики для конкретного хоста (последние 20)
app.get("/api/metrics/:host_id", (req, res) => {
  db.all(
    "SELECT cpu_load, ram_usage, timestamp FROM metrics WHERE host_id = ? ORDER BY timestamp DESC LIMIT 20",
    [req.params.host_id],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows.reverse()); // Переворачиваем для правильного порядка на графике
    }
  );
});

// Принять метрики от агента
app.post("/api/metrics", (req, res) => {
  const { host_id, cpu_load, ram_usage } = req.body;
  db.run(
    "INSERT INTO metrics (host_id, cpu_load, ram_usage) VALUES (?, ?, ?)",
    [host_id, cpu_load, ram_usage],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ ok: true });
    }
  );
});

// Запуск сервера
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`🚀 Сервер запущен на http://localhost:${PORT}`);
  console.log(`Доступные эндпоинты:`);
  console.log(`- GET  /api/hosts`);
  console.log(`- POST /api/hosts`);
  console.log(`- POST /api/metrics`);
});