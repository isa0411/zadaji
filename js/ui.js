import { COLORS, state, uid, save } from "./state.js";

export const ui = {
  color: COLORS[0],
  filter: "all"
};

function esc(s) {
  return s.replace(/[&<>"]/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
  });
}

function pct(ts) {
  return ts.length
    ? Math.round(ts.filter(function (t) { return t.done; }).length / ts.length * 100)
    : 0;
}

function iso(d) {
  return d.getFullYear() + "-" +
    String(d.getMonth() + 1).padStart(2, "0") + "-" +
    String(d.getDate()).padStart(2, "0");
}

function fmt(d) {
  return d.split("-").reverse().join(".");
}

function meta(t) {
  if (!t.start && !t.end) return "";
  var p = [], late = false;
  if (t.start) p.push("с " + fmt(t.start));
  if (t.end) {
    p.push("до " + fmt(t.end));
    if (!t.done) {
      var n = new Date();
      n.setHours(0, 0, 0, 0);
      var d = Math.round((new Date(t.end + "T00:00:00") - n) / 864e5);
      if (d < 0) { p.push("просрочено на " + (-d) + " дн."); late = true; }
      else if (d === 0) { p.push("сегодня последний день"); late = true; }
      else p.push("осталось " + d + " дн.");
    }
  }
  return '<small class="tm' + (late ? ' late' : '') + '">' + p.join(" · ") + '</small>';
}

function sorted(ts) {
  return ts.slice().sort(function (a, b) {
    return (a.end || "9999") < (b.end || "9999") ? -1 :
           (a.end || "9999") > (b.end || "9999") ? 1 : 0;
  });
}

export function renderColors() {
  document.getElementById("colors").innerHTML = COLORS.map(function (c) {
    return '<button class="sw' + (c === ui.color ? ' on' : '') +
      '" style="background:' + c + '" data-c="' + c +
      '" aria-label="Цвет"></button>';
  }).join("");
}

export function render() {
  var all = [];
  state.groups.forEach(function (g) { all = all.concat(g.tasks); });
  var p = pct(all);
  document.getElementById("total").textContent =
    p + "% · " + all.filter(function (t) { return t.done; }).length + " из " + all.length;
  document.getElementById("totalBar").style.width = p + "%";

  var gs = state.groups
    .filter(function (g) { return ui.filter === "all" || g.fav; })
    .slice()
    .sort(function (a, b) { return (b.fav ? 1 : 0) - (a.fav ? 1 : 0); });

  if (!gs.length) {
    document.getElementById("list").innerHTML =
      '<div class="empty">' +
      (ui.filter === "fav" ? "Нет избранных групп" : "Создайте первую группу выше") +
      '</div>';
    return;
  }

  document.getElementById("list").innerHTML = gs.map(function (g) {
    var gp = pct(g.tasks);
    return '<div class="card" data-g="' + g.id + '"><div class="gh">' +
      '<span class="dot" style="background:' + g.color + '"></span><b>' + esc(g.name) + '</b>' +
      '<button class="ic star' + (g.fav ? ' on' : '') + '" data-a="fav" title="В избранное">' + (g.fav ? '★' : '☆') + '</button>' +
      '<button class="ic" data-a="delg" title="Удалить группу">🗑</button></div>' +
      '<div class="row" style="margin-bottom:6px"><div class="bar" style="flex:1"><i style="width:' + gp + '%;background:' + g.color + '"></i></div><span class="muted">' + gp + '%</span></div>' +
      sorted(g.tasks).map(function (t) {
        return '<div class="t' + (t.done ? ' done' : '') + '" data-t="' + t.id + '">' +
          '<input type="checkbox" data-a="chk"' + (t.done ? ' checked' : '') + '>' +
          '<div class="tx"><span>' + esc(t.text) + '</span>' + meta(t) + '</div>' +
          '<button class="ic" data-a="delt" title="Удалить">✕</button></div>';
      }).join("") +
      '<div class="row add"><input type="text" placeholder="Новая задача…" maxlength="200" data-a="tin"><button class="btn" data-a="addt">+</button></div>' +
      '<div class="dates"><label>с <input type="date" data-a="ts" value="' + iso(new Date()) + '"></label><label>до <input type="date" data-a="te"></label></div></div>';
  }).join("");
}

export function addTask(card) {
  var inp = card.querySelector("[data-a=tin]");
  var v = inp.value.trim();
  if (!v) return;
  var g = state.groups.find(function (x) { return x.id === card.dataset.g; });
  var ds = card.querySelector("[data-a=ts]").
value;
  var de = card.querySelector("[data-a=te]").value;
  if (ds && de && de < ds) { alert("Дата «до» раньше даты «с»"); return; }
  g.tasks.push({ id: uid(), text: v, done: false, start: ds, end: de });
  save();
  render();
  var c = document.querySelector('[data-g="' + g.id + '"] [data-a=tin]');
  if (c) c.focus();
}

export function addGroup() {
  var i = document.getElementById("gname");
  var n = i.value.trim();
  if (!n) return;
  state.groups.push({ id: uid(), name: n, color: ui.color, fav: false, tasks: [] });
  i.value = "";
  save();
  render();
}