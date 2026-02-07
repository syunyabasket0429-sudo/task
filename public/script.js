// タスク追加
async function addTask() {
  const input = document.getElementById("taskInput");
  if (!input.value.trim()) return; // 空文字は無視

  const res = await fetch("/tasks", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: input.value })
  });
  const task = await res.json();
  renderTask(task);
  input.value = "";
}

// タスク読み込み
async function loadTasks() {
  const res = await fetch("/tasks");
  const tasks = await res.json();
  tasks.forEach(renderTask);
}

// タスク描画
function renderTask(task) {
  const ul = document.getElementById("taskList");
  const li = document.createElement("li");

  // 完了状態によってクラスを追加
  if (task.completed) {
    li.classList.add("completed");
  }

  // チェックボックス
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "task-checkbox";
  checkbox.checked = task.completed ? true : false;
  checkbox.onchange = async () => {
    const newCompleted = checkbox.checked ? 1 : 0;
    await fetch(`/tasks/${task.id}/complete`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: newCompleted })
    });
    if (newCompleted) {
      li.classList.add("completed");
    } else {
      li.classList.remove("completed");
    }
  };
  li.appendChild(checkbox);

  // タスク名 span
  const span = document.createElement("span");
  span.textContent = task.name;
  li.appendChild(span);

  // 削除ボタン
  const delBtn = document.createElement("button");
  delBtn.textContent = "削除";
  li.appendChild(delBtn);

  // 削除処理（フェード＆スライド）
  delBtn.onclick = async () => {
    await fetch(`/tasks/${task.id}`, { method: "DELETE" });
    li.classList.add("fade-out");
    setTimeout(() => li.remove(), 350); // CSSのtransition時間に合わせる
  };

  // 編集処理（フェードアウト→テキスト変更→フェードイン）
  span.ondblclick = async () => {
    const newName = prompt("新しいタスク名を入力", task.name);
    if (!newName) return;

    // フェードアウト
    span.style.opacity = 0;

    setTimeout(async () => {
      const res = await fetch(`/tasks/${task.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newName }),
      });
      const updated = await res.json();
      span.textContent = updated.name;
      task.name = updated.name;

      // フェードイン
      span.style.opacity = 1;
    }, 200); // CSSのtransition時間に合わせる
  };

  ul.appendChild(li);

  // 追加時のスライドインアニメーション（クラスベース）
  setTimeout(() => {
    li.classList.add("add-animation");
  }, 10);
}

// ページ読み込み時にタスクを取得
loadTasks();
