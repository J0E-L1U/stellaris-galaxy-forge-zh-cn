// Advisory localisation inventory. Run from app: node scripts/audit-ui-text.mjs
// It does not modify files, run Stellaris, or inspect a user's save.
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const root = path.resolve(import.meta.dirname, "..");
const src = path.join(root, "src");
const dictionarySource = ts.createSourceFile(
  "uiText.ts", fs.readFileSync(path.join(src, "lib/uiText.ts"), "utf8"),
  ts.ScriptTarget.Latest, true, ts.ScriptKind.TS,
);
const keys = new Set();
function readDictionary(node) {
  if (ts.isVariableDeclaration(node) && node.name.getText(dictionarySource) === "ZH_CN"
      && node.initializer && ts.isObjectLiteralExpression(node.initializer)) {
    for (const prop of node.initializer.properties) {
      if (ts.isPropertyAssignment(prop) && ts.isStringLiteral(prop.name)) keys.add(prop.name.text);
    }
  }
  ts.forEachChild(node, readDictionary);
}
readDictionary(dictionarySource);
if (!keys.size) throw new Error("Could not read the UI dictionary");

const findings = [];
const normalise = (s) => s.replace(/\s+/g, " ").trim();
const looksEnglish = (s) => /[A-Za-z]{2,}/.test(s) && !/[\u3400-\u9fff]/.test(s);
const attrs = new Set(["label", "title", "placeholder", "aria-label", "hint"]);
const wired = new Map([
  ["Menu", new Set(["label", "title"])],
  ["MenuItem", new Set(["label", "title"])],
  ["Submenu", new Set(["label", "title", "hint"])],
  ["Section", new Set(["title"])],
  ["Group", new Set(["title"])],
  ["PropertyRow", new Set(["label", "title"])],
  ["EditBlock", new Set(["title"])],
  ["EditRow", new Set(["label"])],
  ["FilterField", new Set(["label"])],
]);
const wiredChildren = new Set(["MenuItem", "RefusableMenuItem", "Empty", "Placeholder", "EditNote"]);

function record(file, node, value, category) {
  const s = normalise(value);
  if (!looksEnglish(s)) return;
  const line = file.getLineAndCharacterOfPosition(node.getStart(file)).line + 1;
  findings.push({ file: path.relative(root, file.fileName).split(path.sep).join("/"), line,
    category, dictionary: keys.has(s) ? "present" : "missing", text: s });
}
function component(node) {
  return ts.isJsxElement(node) ? node.openingElement.tagName.getText()
    : ts.isJsxSelfClosingElement(node) || ts.isJsxOpeningElement(node) ? node.tagName.getText() : "";
}
function scan(file) {
  const walk = (node) => {
    if (ts.isJsxText(node)) {
      const parent = node.parent;
      const tag = component(parent);
      if (!wiredChildren.has(tag)) record(file, node, node.getText(file), "direct JSX");
      else if (!keys.has(normalise(node.getText(file)))) record(file, node, node.getText(file), "shared component");
    }
    if (ts.isJsxAttribute(node) && node.initializer && ts.isStringLiteral(node.initializer)) {
      const attr = node.name.getText(file);
      if (attrs.has(attr)) {
        const tag = component(node.parent.parent);
        const value = node.initializer.text;
        if (!wired.get(tag)?.has(attr) || !keys.has(value)) record(file, node, value, "attribute");
      }
    }
    // Check literal translation calls for entries missing from the dictionary.
    if (ts.isCallExpression(node) && node.expression.getText(file) === "t"
      && node.arguments.length === 1 && ts.isStringLiteral(node.arguments[0])
      && !keys.has(node.arguments[0].text)) {
      record(file, node, node.arguments[0].text, "translation call");
    }
    ts.forEachChild(node, walk);
  };
  walk(file);
}
function visit(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) visit(file);
    else if (/\.tsx$/.test(entry.name) && !/\.(test|spec)\.tsx$/.test(entry.name) && !/fixture/i.test(entry.name)) {
      scan(ts.createSourceFile(file, fs.readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX));
    }
  }
}
visit(path.join(src, "panels"));
console.log(JSON.stringify({ dictionaryEntries: keys.size, candidates: findings.length,
  note: "Advisory only: inspect candidates in context; dynamic expressions, Rust messages and game text need separate review.",
  findings }, null, 2));
