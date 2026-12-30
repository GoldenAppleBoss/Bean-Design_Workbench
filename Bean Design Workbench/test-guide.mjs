// The lessons name live pages and controls. Run the guide against a minimal
// page, replay its form guard and keyboard handling, then check that every
// control a lesson points at still exists in the source.
import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
const read = (f) => fs.readFileSync(f, "utf8").replaceAll("\r\n", "\n");
const guide = read("src/guide.js");
const make = () => ({
  style: {},
  dataset: {},
  hidden: false,
  open: false,
  classList: { contains: () => false },
  append() {},
  before() {},
  focus() {},
  animate() {},
  setAttribute() {},
  firstElementChild: { style: {} },
  querySelector: () => make(),
  contains: () => false,
  getBoundingClientRect: () => ({}),
  show() {
    this.open = true;
  },
  showModal() {
    this.open = true;
  },
  close() {
    this.open = false;
  },
});
const made = [],
  keys = [],
  visits = [],
  input = { value: "typed", defaultValue: "" };
let form,
  other = null,
  answer = false,
  asked = 0,
  searches = 0;
const document = {
  body: Object.assign(make(), { dataset: { page: "projects" } }),
  createElement: () => {
    const el = make();
    made.push(el);
    return el;
  },
  addEventListener: (type, fn) => {
    if (type === "keydown") keys.push(fn);
  },
  querySelector: (s) =>
    s === ".rg-form"
      ? form
      : s === "dialog[open]:not(#bean-learn)"
        ? other
        : s === "dialog[open]"
          ? null
          : make(),
};
const scope = {
  document,
  window: { addEventListener() {} },
  location: { hash: "#projects/new" },
  localStorage: { getItem: () => "1", setItem() {} },
  Hub: createRequire(import.meta.url)("./src/cad-projects.cjs"),
  Workbench: { glyph: () => "", search: () => searches++ },
  confirm: () => {
    asked++;
    return answer;
  },
  tab: (p) => visits.push(p),
  matchMedia: () => ({ matches: true }),
  innerWidth: 1000,
  innerHeight: 800,
  setInterval: () => 0,
  clearInterval() {},
  cancelAnimationFrame() {},
};
form = { querySelector: () => null, querySelectorAll: () => [input] };
const end = " welcome()\n})()";
assert(guide.includes(end));
let lessons, overview;
scope.expose = (a, b) => ([lessons, overview] = [a, b]);
Function(
  ...Object.keys(scope),
  guide.replace(end, " expose(lessons,overview)\n" + end),
)(...Object.values(scope));
await new Promise(setImmediate);
const dlg = made[0],
  start = () =>
    dlg.onclick({ target: { closest: () => ({ dataset: { do: "start" } }) } });
const press = (key, ctrlKey = false) =>
  keys[0]({
    key,
    ctrlKey,
    target: {},
    preventDefault() {},
    stopImmediatePropagation() {},
  });
assert.equal(dlg.open, true, "The welcome opens once per visit");
for (const action of ["pivot", "inspect-f3", "practice", "agent-steps", "welcome-start"])
  assert(dlg.innerHTML.includes('data-do="' + action + '"'), action);
for (const action of ["inspect-f3", "practice", "arm-open", "brief"]) {
  const before = asked;
  dlg.onclick({ target: { closest: () => ({ dataset: { do: action } }) } });
  assert.equal(asked, before + 1);
  assert.equal(dlg.open, true);
  assert.equal(visits.length, 0);
}
asked = 0;
press("Escape");
start();
assert.deepEqual(
  [asked, visits.length, dlg.open],
  [1, 0, false],
  "Keep a typed form when the user stays",
);
answer = true;
start();
assert.deepEqual([asked, visits.length, dlg.open], [2, 1, true]);
press("k", true);
assert.equal(searches, 1, "Search opens during the tour");
other = {};
press("Escape");
assert.equal(dlg.open, true, "Escape belongs to the dialog above the tour");
other = null;
press("Escape");
assert.equal(dlg.open, false);
input.value = "";
start();
assert.equal(asked, 2, "An untouched form needs no question");

const list = (dir) =>
  fs
    .readdirSync(dir)
    .filter((f) => /\.(js|mjs|html)$/.test(f) && f !== "guide.js")
    .map((f) => read(dir + "/" + f))
    .join("\n");
const source =
  list("src") + list("src/play") + guide.split("const lessons=")[0];
let steps = 0;
// A route step names its viewer page before the selector.
for (const step of [
  ...overview.map((s) => s.slice(1)),
  ...Object.values(lessons)
    .flat()
    .map((s) => (s.at(-1) === "route" ? s.slice(1) : s)),
]) {
  const selector = step[0].replace(/^@/, "");
  steps++;
  if (selector.startsWith("text=")) {
    const label = selector.slice(5).replace("&", "&amp;");
    assert(
      source.includes(label) || source.includes(selector.slice(5)),
      "Missing tour button " + label,
    );
    continue;
  }
  const bare = selector.replace(/"[^"]*"/g, '""');
  for (const [, mark, name] of bare.matchAll(/([#.])([a-z][\w-]*)/gi))
    assert(
      new RegExp("\\b" + name + "\\b").test(source) ||
        // Some pages build ids in a loop, such as arch-${k}.
        source.includes(name.replace(/\w+$/, "${")),
      "Missing tour control " + mark + name,
    );
  for (const [, label] of selector.matchAll(
    /(?:aria-label|title)="([^"]+)"/g,
  )) {
    const view = /^View (\w+)$/.exec(label);
    assert(
      view
        ? new RegExp("\\b" + view[1] + ":").test(source)
        : source.includes(label.replace(/ \d+$/, " ")),
      "Missing tour control " + label,
    );
  }
}
assert(steps > 200);
console.log(
  `Tour passed | ${steps} live steps, form guard, search shortcut and Escape order`,
);
