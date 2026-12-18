export const COLORS = ["#4f46e5","#e11d48","#f59e0b","#10b981","#0ea5e9","#a855f7","#64748b"];

export const state = { groups: [] };

export function load() {
  try {
    const s = JSON.parse(localStorage.getItem("todo-v1"));
    if (s && s.groups) Object.assign(state, s);
  } catch (e) {}
}

export function save() {
  try {
    localStorage.setItem("todo-v1", JSON.stringify(state));
  } catch (e) {}
}

export function uid() {
  return Math.random().toString(36).slice(2, 9);
}