const express = require("express")
const router = express.Router()
const sqlite3 = require("sqlite3").verbose()

const db = new sqlite3.Database("./db.sqlite")

router.get("/", (req, res) => {
  db.all("SELECT * FROM hosts", [], (err, rows) => {
    res.json(rows)
  })
})

router.post("/", (req, res) => {
  const { name, ip, status } = req.body
  db.run(
    "INSERT INTO hosts (name, ip, status) VALUES (?, ?, ?)",
    [name, ip, status],
    () => res.json({ ok: true })
  )
})

router.delete("/:id", (req, res) => {
  db.run(
    "DELETE FROM hosts WHERE id = ?",
    [req.params.id],
    () => res.json({ ok: true })
  )
})

module.exports = router

// ЭНДПОИНТ ДЛЯ АГЕНТА: Принять данные
router.post("/metrics", (req, res) => {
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

// ЭНДПОИНТ ДЛЯ ФРОНТЕНДА: Получить последние 20 записей для графика
router.get("/metrics/:host_id", (req, res) => {
  db.all(
    "SELECT cpu_load, ram_usage, timestamp FROM metrics WHERE host_id = ? ORDER BY timestamp DESC LIMIT 20",
    [req.params.host_id],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      // Возвращаем в правильном порядке для графика (от старых к новым)
      res.json(rows.reverse());
    }
  );
});