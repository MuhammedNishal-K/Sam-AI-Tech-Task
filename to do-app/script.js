const KEY = "todo.tasks.v1";
const form = document.getElementById("form");
const input = document.getElementById("input");
const list = document.getElementById("list");
const empty = document.getElementById("empty");
const summary = document.getElementById("summary");
const clearBtn = document.getElementById("clear");
const filterBtns = document.querySelectorAll(".filters button");

let tasks = load();
let filter = "all";

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; }
  catch { return []; }
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(tasks)); } catch {}
}

function render() {
  const shown = tasks.filter(t =>
    filter === "all" || (filter === "done" ? t.done : !t.done));

  list.innerHTML = "";
  shown.forEach(t => {
    const li = document.createElement("li");
    if (t.done) li.classList.add("done");

    const box = document.createElement("input");
    box.type = "checkbox";
    box.checked = t.done;
    box.setAttribute("aria-label", "Mark \u201C" + t.text + "\u201D as done");
    box.addEventListener("change", () => { t.done = box.checked; save(); render(); });

    const label = document.createElement("span");
    label.textContent = t.text;

    const del = document.createElement("button");
    del.type = "button";
    del.className = "remove";
    del.textContent = "Remove";
    del.setAttribute("aria-label", "Remove \u201C" + t.text + "\u201D");
    del.addEventListener("click", () => {
      tasks = tasks.filter(x => x.id !== t.id);
      save(); render();
    });

    li.append(box, label, del);
    list.appendChild(li);
  });

  const left = tasks.filter(t => !t.done).length;
  summary.textContent = tasks.length
    ? left + (left === 1 ? " task left" : " tasks left") + " of " + tasks.length
    : "Your list is clear";

  empty.hidden = shown.length > 0;
  empty.textContent = tasks.length === 0
    ? "Nothing here yet. Add your first task above."
    : filter === "done" ? "No completed tasks yet." : "Everything is done. Nice work.";
  clearBtn.hidden = !tasks.some(t => t.done);
}

form.addEventListener("submit", e => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  tasks.unshift({ id: Date.now(), text, done: false });
  input.value = "";
  save(); render();
});

filterBtns.forEach(b => b.addEventListener("click", () => {
  filter = b.dataset.filter;
  filterBtns.forEach(x => x.classList.toggle("on", x === b));
  render();
}));

clearBtn.addEventListener("click", () => {
  tasks = tasks.filter(t => !t.done);
  save(); render();
});

render();
