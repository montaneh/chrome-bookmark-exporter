import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { buildMarkdown, buildNetscapeHtml } from "../exporter.js";
import { messages } from "../i18n.js";

function read(path) {
  return readFileSync(new URL("../" + path, import.meta.url), "utf8");
}

test("Chrome can resolve the name, description and tooltip in both locales", () => {
  const manifest = JSON.parse(read("manifest.json"));
  assert.equal(manifest.default_locale, "en");
  for (const locale of ["zh_CN", "en"]) {
    const catalog = JSON.parse(read(`_locales/${locale}/messages.json`));
    for (const field of [manifest.name, manifest.description, manifest.action.default_title]) {
      const key = field.match(/^__MSG_(\w+)__$/)[1];
      assert.ok(catalog[key].message.trim());
    }
    assert.match(catalog.description.message, /书签/);
    assert.match(catalog.description.message, /bookmarks/i);
    assert.ok(catalog.description.message.length <= 132);
  }
});

test("both languages include the popup labels and status messages", () => {
  assert.deepEqual(Object.keys(messages.zh).sort(), Object.keys(messages.en).sort());
  for (const copy of Object.values(messages)) {
    for (const [, key] of read("popup.html").matchAll(/data-i18n="(\w+)"/g)) {
      assert.ok(copy[key].trim());
    }
    assert.match(copy.preparing("HTML"), /HTML/);
    assert.match(copy.downloading("Markdown"), /Markdown/);
  }
});

test("export labels change language while user titles and links stay intact", () => {
  const nodes = [{ title: "", children: [
    { title: "阅读 Reading", url: "https://example.org/book" },
    { title: "待办", children: [] }
  ] }];
  const date = new Date(2026, 11, 11);
  const en = buildMarkdown(nodes, date, "en");
  const zh = buildMarkdown(nodes, date, "zh");
  assert.match(en, /^# Chrome Bookmarks/);
  assert.match(en, /1 bookmark · 2 folders/);
  assert.match(en, /Untitled folder/);
  assert.match(en, /_Empty folder_/);
  assert.match(zh, /1 条书签 · 2 个文件夹/);
  assert.match(zh, /未命名文件夹/);
  assert.match(zh, /_空文件夹_/);
  for (const result of [zh, en, buildNetscapeHtml(nodes, "en"), buildNetscapeHtml(nodes, "zh")]) {
    assert.ok(result.includes("阅读 Reading"));
    assert.ok(result.includes("待办"));
    assert.ok(result.includes("https://example.org/book"));
  }
  assert.match(buildNetscapeHtml(nodes, "en"), /<H1>Chrome Bookmarks<\/H1>/);
  assert.match(buildNetscapeHtml(nodes, "zh"), /<H1>Chrome 书签<\/H1>/);
});
