// The site tour names live pages and controls. Check they still exist, then
// replay its form guard and keyboard handling against a minimal page.
import assert from "node:assert/strict";
import fs from "node:fs";
const read = (f) => fs.readFileSync(f, "utf8").replaceAll("\r\n", "\n");
const guide = read("src/guide.js");
const list = (dir) =>
  fs
    .readdirSync(dir)
    .filter((f) => /\.(js|mjs|html)$/.test(f) && f !== "guide.js")
    .map((f) => read(dir + "/" + f))
    .join("\n");
const source =
  list("src") + list("src/play") + guide.split(" // A nonmodal dialog")[0];
// Compare without spacing or quote style.
const tight = source.replaceAll('"', "'").replace(/\s+/g, "");
const steps = Function(
  "return " + guide.split(" const steps=")[1].split("\n let practice")[0],
)();
assert.equal(steps.length, 16);
// The Live CAD tour ends on step 7, which waits for a click before "Finish".
assert.equal(steps[6][4], "click");
assert(guide.includes("next.textContent=i===last?'Finish'"));
for (const [page, selector] of steps) {
  assert(
    tight.includes("['" + page.replace(/^cad-/, "") + "',"),
    "Unknown tour page " + page,
  );
  for (const [, mark, name] of selector.matchAll(/([#.])([a-z][\w-]*)/gi))
    if (!selector.includes('"' + mark + name))
      assert(
        new RegExp("\\b" + name + "\\b").test(source),
        "Missing tour control " + mark + name,
      );
  for (const [, label] of selector.matchAll(
    /(?:aria-label|title)="([^"]+)"/g,
  )) {
    const view = /^View (\w+)$/.exec(label);
    assert(
      view
        ? tight.includes("'View'+k") &&
            new RegExp("\\b" + view[1] + ":").test(source)
        : source.includes(label),
      "Missing tour control " + label,
    );
  }
}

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
  Hub: { projects: [], clips: [] },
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
Function(...Object.keys(scope), guide)(...Object.values(scope));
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
console.log(
  "Tour passed | 16 live steps, form guard, search shortcut and Escape order",
);
