import { state, load, save } from "./state.js";
import { ui, renderColors, render, addGroup, addTask } from "./ui.js";

load();

document.getElementById("gadd").onclick = addGroup;
document.getElementById("gname").onkeydown = function (e) {
  if (e.key === "Enter") addGroup();
};

document.getElementById("colors").onclick = function (e) {
  var c = e.target.getAttribute("data-c");
  if (c) { ui.color = c; renderColors(); }
};

document.querySelector(".tabs").onclick = function (e) {
  var f = e.target.getAttribute("data-f");
  if (!f) return;
  ui.filter = f;
  document.querySelectorAll(".tab").forEach(function (t) {
    t.classList.toggle("on", t.getAttribute("data-f") === f);
  });
  render();
};

var L = document.getElementById("list");

L.onclick = function (e) {
  var a = e.target.getAttribute("data-a");
  var card = e.target.closest("[data-g]");
  if (!a || !card) return;
  var g = state.groups.find(function (x) { return x.id === card.dataset.g; });
  var te = e.target.closest("[data-t]");
  var tid = te && te.dataset.t;

  if (a === "fav") g.fav = !g.fav;
  else if (a === "delg") {
    if (!confirm("Удалить группу «" + g.name + "» со всеми задачами?")) return;
    state.groups = state.groups.filter(function (x) { return x !== g; });
  }
  else if (a === "delt") g.tasks = g.tasks.filter(function (t) { return t.id !== tid; });
  else if (a === "addt") { addTask(card); return; }
  else if (a === "chk") {
    var t = g.tasks.find(function (t) { return t.id === tid; });
    t.done = e.target.checked;
  }
  else return;

  save();
  render();
};

L.onkeydown = function (e) {
  if (e.key === "Enter" && e.target.getAttribute("data-a") === "tin") {
    addTask(e.target.closest("[data-g]"));
  }
};

renderColors();
render();