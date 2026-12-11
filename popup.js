import {
  buildMarkdown,
  buildNetscapeHtml,
  getExportRoots,
  makeExportFilename,
  summarizeTree
} from "./exporter.js";

const elements = {
  bookmarkCount: document.querySelector("#bookmark-count"),
  folderCount: document.querySelector("#folder-count"),
  exportHtml: document.querySelector("#export-html"),
  exportMarkdown: document.querySelector("#export-markdown"),
  status: document.querySelector("#status")
};

let bookmarkRoots = [];

initialize();

async function initialize() {
  try {
    const tree = await chrome.bookmarks.getTree();
    bookmarkRoots = getExportRoots(tree);
    const summary = summarizeTree(bookmarkRoots);

    elements.bookmarkCount.textContent = summary.bookmarks.toLocaleString("zh-CN");
    elements.folderCount.textContent = summary.folders.toLocaleString("zh-CN");
    elements.exportHtml.disabled = false;
    elements.exportMarkdown.disabled = false;
    document.body.dataset.ready = "true";
    setStatus("书签已就绪，选择一种格式即可导出。", "success");
  } catch (error) {
    setStatus(`无法读取书签：${readableError(error)}`, "error");
  }
}

elements.exportHtml.addEventListener("click", async () => {
  await exportFile({
    content: buildNetscapeHtml(bookmarkRoots),
    extension: "html",
    mimeType: "text/html;charset=utf-8",
    label: "HTML"
  });
});

elements.exportMarkdown.addEventListener("click", async () => {
  await exportFile({
    content: buildMarkdown(bookmarkRoots),
    extension: "md",
    mimeType: "text/markdown;charset=utf-8",
    label: "Markdown"
  });
});

async function exportFile({ content, extension, mimeType, label }) {
  setBusy(true);
  setStatus(`正在生成 ${label} 文件…`);

  const blob = new Blob([content], { type: mimeType });
  const objectUrl = URL.createObjectURL(blob);

  try {
    await chrome.downloads.download({
      url: objectUrl,
      filename: makeExportFilename(extension),
      conflictAction: "uniquify",
      saveAs: true
    });
    setStatus(`${label} 文件已交给 Chrome 下载。`, "success");
  } catch (error) {
    setStatus(`导出未完成：${readableError(error)}`, "error");
  } finally {
    setBusy(false);
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
  }
}

function setBusy(isBusy) {
  elements.exportHtml.disabled = isBusy;
  elements.exportMarkdown.disabled = isBusy;
}

function setStatus(message, state = "neutral") {
  elements.status.textContent = message;
  elements.status.dataset.state = state;
}

function readableError(error) {
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return String(error || "未知错误");
}
