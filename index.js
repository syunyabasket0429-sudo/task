const express = require("express");
const app = express();
const db = require("./db"); // DBを読み込む

app.use(express.static("public"));
app.use(express.json()); // JSONの受信を可能にする

// タスク一覧を取得
app.get("/tasks", (req, res) => {
  db.all("SELECT id, name, COALESCE(completed, 0) as completed FROM tasks", (err, rows) => {
    if (err) return res.status(500).send(err.message);
    res.send(rows);
  });
});

// タスクを追加
app.post("/tasks", (req, res) => {
  const name = req.body.name;
  db.run("INSERT INTO tasks(name) VALUES(?)", name, function(err){
    if (err) return res.status(500).send(err.message);
    res.send({id: this.lastID, name});
  });
});

// タスクを編集
app.put("/tasks/:id", (req, res) => {
  const id = req.params.id;
  const name = req.body.name;
  db.run("UPDATE tasks SET name = ? WHERE id = ?", [name, id], function(err) {
    if (err) return res.status(500).send(err.message);
    res.send({id, name});
  });
});

// タスク完了状態を更新
app.put("/tasks/:id/complete", (req, res) => {
  const id = req.params.id;
  const completed = req.body.completed;
  db.run("UPDATE tasks SET completed = ? WHERE id = ?", [completed, id], function(err) {
    if (err) return res.status(500).send(err.message);
    res.send({id, completed});
  });
});

// タスクを削除
app.delete("/tasks/:id", (req, res) => {
  const id = req.params.id;
  db.run("DELETE FROM tasks WHERE id = ?", id, function(err) {
    if (err) return res.status(500).send(err.message);
    res.send({deletedId: id});
  });
});

//ルートにアクセスしたときの処理
app.get("/", (req, res) => {
  res.send("Hello TODO App!");
});

// サーバー起動（ローカルでもデプロイ先でも動くようにする）
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

