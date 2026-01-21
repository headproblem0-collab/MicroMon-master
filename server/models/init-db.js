const sqlite3 = require("sqlite3").verbose();
const db = new sqlite3.Database("./db.sqlite");

db.serialize(() => {
  // Таблица хостов
  db.run(`
    CREATE TABLE IF NOT EXISTS hosts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      ip TEXT,
      status TEXT
    )
  `);

  // НОВАЯ ТАБЛИЦА: Метрики
  db.run(`
    CREATE TABLE IF NOT EXISTS metrics (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      host_id INTEGER,
      cpu_load REAL,
      ram_usage REAL,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(host_id) REFERENCES hosts(id)
    )
  `);
  console.log("База данных успешно инициализирована.");
});

db.close();