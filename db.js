const sqlite3 = require("sqlite3").verbose();
const db = new sqlite3.Database("todo.db");

// テーブルがなければ作成、あれば既存テーブルに completedカラムを追加
db.serialize(() => {
  db.run("CREATE TABLE IF NOT EXISTS tasks (id INTEGER PRIMARY KEY, name TEXT, completed INTEGER DEFAULT 0)");
  
  // 既存テーブルにcompletedカラムがなければ追加
  db.all("PRAGMA table_info(tasks)", (err, rows) => {
    if (err) return console.error(err.message);
    const hasCompleted = rows.some(row => row.name === 'completed');
    if (!hasCompleted) {
      db.run("ALTER TABLE tasks ADD COLUMN completed INTEGER DEFAULT 0", (err) => {
        if (err) console.error("ALTER TABLE error:", err.message);
        else console.log("✓ completedカラムを追加しました");
      });
    }
  });
});

module.exports = db;