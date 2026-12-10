const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(root, "app", "index.html"), "utf8");
const pkg = require(path.join(root, "package.json"));
const netlify = fs.readFileSync(path.join(root, "netlify.toml"), "utf8");
const envExample = fs.readFileSync(path.join(root, ".env.example"), "utf8");
const gitignore = fs.readFileSync(path.join(root, ".gitignore"), "utf8");

test("every local renderer script reference exists in the source package", () => {
  const refs = [...html.matchAll(/<script[^>]+src=["']([^"']+)["']/gi)]
    .map(match => match[1])
    .filter(ref => !/^https?:\/\//i.test(ref));
  assert.ok(refs.length >= 7);
  for (const ref of refs) assert.ok(fs.existsSync(path.join(root, "app", ref)), "missing app script " + ref);
});

test("Electron build includes the complete app folder and correct entry points", () => {
  assert.equal(pkg.main, "main.js");
  assert.ok(pkg.build.files.includes("main.js"));
  assert.ok(pkg.build.files.includes("preload.js"));
  assert.ok(pkg.build.files.includes("app/**/*"));
  assert.equal(pkg.build.win.artifactName, "Schola-Setup-${version}.${ext}");
});

test("Netlify deployment config publishes the renderer and serverless function directory", () => {
  assert.match(netlify, /publish = "app"/);
  assert.match(netlify, /functions = "netlify\/functions"/);
  assert.ok(fs.existsSync(path.join(root, "netlify", "functions", "tutor.mjs")));
});

test("environment template has placeholders only and secrets are git-ignored", () => {
  assert.match(envExample, /OPENAI_API_KEY=/);
  assert.match(envExample, /OPENAI_MODEL=gpt-6\.2-sol/);
  assert.match(envExample, /ALLOWED_ORIGINS=/);
  assert.doesNotMatch(envExample, /sk-(?:proj-)?[A-Za-z0-9_-]{20,}/);
  assert.match(gitignore, /^\.env$/m);
  assert.match(gitignore, /^!\.env\.example$/m);
});
