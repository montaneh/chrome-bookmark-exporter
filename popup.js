import {
  buildMarkdown,
  buildNetscapeHtml,
  getExportRoots,
  makeExportFilename,
  summarizeTree
} from "./exporter.js";
import { messages } from "./i18n.js";

const elements = {
  language: document.querySelector("#language"),
  overview: document.querySelector(".snapshot"),
  bookmarkCount: document.querySelector("#bookmark-count"),
  folderCount: document.querySelector("#folder-count"),
  bookmarkLabel: document.querySelector("#bookmark-label"),
  folderLabel: document.querySelector("#folder-label"),
  exportHtml: document.querySelector("#export-html"),
  exportMarkdown: document.querySelector("#export-markdown"),
  status: document.querySelector("#status")
};

let bookmarkRoots = [];
let summary;
let language = chrome.i18n.getUILanguage().startsWith("zh") ? "zh" : "en";
let status = { key: "loading" };

try {
  const saved = localStorage.getItem("language");
  if (saved === "zh" || saved === "en") language = saved;
} catch {
  // Storage may be disabled. The language switch still works in this popup.
}

elements.language.addEventListener("click", () => {
  language = language === "zh" ? "en" : "zh";
  renderLanguage();
  try {
    localStorage.setItem("language", language);
  } catch {
    // Keep using the selected language until the popup closes.
  }
});

function renderLanguage() {
  const copy = messages[language];
  document.documentElement.lang = copy.locale;
  for (const element of document.querySelectorAll("[data-i18n]")) {
    element.textContent = copy[element.dataset.i18n];
  }
  elements.language.textContent = language === "zh" ? "English" : "中文";
  elements.language.lang = language === "zh" ? "en" : "zh-CN";
  elements.overview.setAttribute("aria-label", copy.overview);
  elements.bookmarkLabel.textContent = copy.bookmarks(summary?.bookmarks);
  elements.folderLabel.textContent = copy.folders(summary?.folders);
  if (summary) {
    elements.bookmarkCount.textContent = summary.bookmarks.toLocaleString(copy.locale);
    elements.folderCount.textContent = summary.folders.toLocaleString(copy.locale);
  }
  renderStatus();
}

renderLanguage();
initialize();

async function initialize() {
  try {
    const tree = await chrome.bookmarks.getTree();
    bookmarkRoots = getExportRoots(tree);
    summary = summarizeTree(bookmarkRoots);
    renderLanguage();
    setBusy(false);
    document.body.dataset.ready = "true";
    setStatus("ready", "success");
  } catch {
    setStatus("readingFailed", "error");
  }
}

elements.exportHtml.addEventListener("click", async () => {
  await exportFile({
    content: buildNetscapeHtml(bookmarkRoots, language),
    extension: "html",
    mimeType: "text/html;charset=utf-8",
    label: "HTML"
  });
});

elements.exportMarkdown.addEventListener("click", async () => {
  await exportFile({
    content: buildMarkdown(bookmarkRoots, new Date(), language),
    extension: "md",
    mimeType: "text/markdown;charset=utf-8",
    label: "Markdown"
  });
});

async function exportFile({ content, extension, mimeType, label }) {
  setBusy(true);
  setStatus("preparing", "neutral", label);

  const blob = new Blob([content], { type: mimeType });
  const objectUrl = URL.createObjectURL(blob);

  try {
    await chrome.downloads.download({
      url: objectUrl,
      filename: makeExportFilename(extension),
      conflictAction: "uniquify",
      saveAs: true
    });
    setStatus("downloading", "success", label);
  } catch {
    setStatus("exportFailed", "error");
  } finally {
    setBusy(false);
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
  }
}

function setBusy(isBusy) {
  elements.exportHtml.disabled = isBusy;
  elements.exportMarkdown.disabled = isBusy;
}

function setStatus(key, state, format) {
  status = { key, format };
  elements.status.dataset.state = state;
  renderStatus();
}

function renderStatus() {
  const message = messages[language][status.key];
  elements.status.textContent = typeof message === "function" ? message(status.format) : message;
}
