const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const projectRoot = path.resolve(__dirname, "..");
const indexPath = path.join(projectRoot, "index.html");
const stylesPath = path.join(projectRoot, "styles.css");
const scriptPath = path.join(projectRoot, "script.js");

test("static app files exist and index.html can load styles and script directly", () => {
  assert.ok(fs.existsSync(indexPath), "index.html should exist");
  assert.ok(fs.existsSync(stylesPath), "styles.css should exist");
  assert.ok(fs.existsSync(scriptPath), "script.js should exist");

  const html = fs.readFileSync(indexPath, "utf8");

  assert.match(html, /<link[^>]+href=["']styles\.css["'][^>]*>/i);
  assert.match(html, /<script[^>]+src=["']script\.js["'][^>]*defer[^>]*><\/script>/i);
  assert.match(html, /data-testid=["']counter-display["']/i);
});

test("script initializes the visible counter display to 0 from JavaScript state", () => {
  const script = fs.readFileSync(scriptPath, "utf8");

  const counterDisplay = {
    textContent: ""
  };

  const documentStub = {
    readyState: "complete",
    querySelector(selector) {
      assert.equal(selector, "[data-testid='counter-display']");
      return counterDisplay;
    },
    addEventListener() {
      throw new Error("DOMContentLoaded listener should not be required when document is complete.");
    }
  };

  const context = vm.createContext({
    document: documentStub,
    Error
  });

  vm.runInContext(script, context, { filename: "script.js" });

  assert.equal(counterDisplay.textContent, "0");
});
