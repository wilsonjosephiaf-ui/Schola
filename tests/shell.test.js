const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.join(__dirname, "..");
const accessSource = fs.readFileSync(path.join(root, "app", "schola-accessibility.js"), "utf8");
const html = fs.readFileSync(path.join(root, "app", "index.html"), "utf8");
const main = fs.readFileSync(path.join(root, "main.js"), "utf8");
const build = fs.readFileSync(path.join(root, "BUILD_WINDOWS.bat"), "utf8");
const pkg = require(path.join(root, "package.json"));
const lock = require(path.join(root, "package-lock.json"));

test("navigation glyph buttons receive accessible names and current-page state", () => {
  const attrs = {};
  const classes = new Set(["navbtn", "active"]);
  const button = {
    dataset: { view: "dashboard" },
    classList: { contains: name => classes.has(name) },
    setAttribute: (key, value) => { attrs[key] = value; },
    removeAttribute: key => { delete attrs[key]; }
  };
  const navAttrs = {};
  const nav = { setAttribute: (key, value) => { navAttrs[key] = value; } };
  const document = {
    querySelectorAll: selector => selector === ".navbtn" ? [button] : [],
    querySelector: selector => selector === "nav" ? nav : null,
    getElementById: () => null
  };
  class FakeMutationObserver { observe() {} }
  const window = {};
  vm.runInNewContext(accessSource, { window, document, MutationObserver: FakeMutationObserver });
  assert.equal(attrs["aria-label"], "Dashboard");
  assert.equal(attrs.title, "Dashboard");
  assert.equal(attrs["aria-current"], "page");
  assert.equal(navAttrs["aria-label"], "Primary navigation");
});

test("renderer includes keyboard focus and reduced-motion support", () => {
  assert.match(html, /:focus-visible/);
  assert.match(html, /prefers-reduced-motion:reduce/);
  assert.match(html, /aria-label="Primary navigation"/);
  assert.match(html, /schola-accessibility\.js/);
});

test("Electron main process blocks navigation away from the packaged local app", () => {
  assert.match(main, /will-navigate/);
  assert.match(main, /pathToFileURL/);
  assert.match(main, /split\('#'\)\[0\] !== appUrl/);
  assert.match(main, /setWindowOpenHandler/);
});

test("package, lockfile and Windows build script agree on v1.5.0", () => {
  assert.equal(pkg.version, "1.5.0");
  assert.equal(lock.version, "1.5.0");
  assert.equal(lock.packages[""].version, "1.5.0");
  assert.match(build, /Schola-Setup-1\.5\.0\.exe/);
  assert.match(build, /npm ci/);
  assert.equal(typeof pkg.scripts.test, "string");
});
