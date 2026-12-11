import assert from "node:assert/strict";
import test from "node:test";

import {
  buildMarkdown,
  buildNetscapeHtml,
  getExportRoots,
  makeExportFilename,
  summarizeTree
} from "../exporter.js";

const tree = [{
  id: "0",
  title: "",
  children: [{
    id: "1",
    title: "书签栏 & 常用",
    dateAdded: 1_700_000_000_000,
    dateGroupModified: 1_700_000_100_000,
    children: [
      {
        id: "2",
        title: "示例 <站点>",
        url: "https://example.com/?a=1&b=\"two\"",
        dateAdded: 1_700_000_200_000
      },
      {
        id: "3",
        title: "空文件夹",
        children: []
      }
    ]
  }]
}];

test("unwraps Chrome's invisible root and counts bookmarks and folders", () => {
  const roots = getExportRoots(tree);
  assert.equal(roots.length, 1);
  assert.deepEqual(summarizeTree(roots), { bookmarks: 1, folders: 2 });
});

test("generates importable Netscape bookmark HTML with escaped values", () => {
  const html = buildNetscapeHtml(getExportRoots(tree));

  assert.match(html, /^<!DOCTYPE NETSCAPE-Bookmark-file-1>/);
  assert.match(html, /书签栏 &amp; 常用/);
  assert.match(html, /示例 &lt;站点&gt;/);
  assert.match(html, /HREF="https:\/\/example\.com\/\?a=1&amp;b=&quot;two&quot;"/);
  assert.match(html, /ADD_DATE="1700000200"/);
});

test("generates a nested Markdown link list", () => {
  const markdown = buildMarkdown(getExportRoots(tree), new Date("2026-12-09T09:30:00+08:00"));

  assert.match(markdown, /^# Chrome 书签/);
  assert.match(markdown, /1 条书签 · 2 个文件夹/);
  assert.match(markdown, /\[示例 <站点>\]\(https:\/\/example\.com\/\?a=1&b="two"\)/);
  assert.match(markdown, /_空文件夹_/);
});

test("creates stable timestamped filenames", () => {
  const date = new Date(2026, 11, 9, 8, 7, 6);
  assert.equal(makeExportFilename("html", date), "chrome-bookmarks-2026-12-09_08-07-06.html");
});
