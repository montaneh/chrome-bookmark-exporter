const INDENT = "    ";

export function getExportRoots(tree) {
  if (!Array.isArray(tree)) {
    return [];
  }

  if (tree.length === 1 && !tree[0]?.url && Array.isArray(tree[0]?.children)) {
    return tree[0].children;
  }

  return tree;
}

export function summarizeTree(nodes) {
  const summary = { bookmarks: 0, folders: 0 };

  function visit(items) {
    for (const node of items ?? []) {
      if (node?.url) {
        summary.bookmarks += 1;
      } else {
        summary.folders += 1;
        visit(node?.children);
      }
    }
  }

  visit(nodes);
  return summary;
}

export function buildNetscapeHtml(nodes) {
  const lines = [
    "<!DOCTYPE NETSCAPE-Bookmark-file-1>",
    "<!-- This is an automatically generated file.",
    "     It will be read and overwritten.",
    "     DO NOT EDIT! -->",
    '<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">',
    "<TITLE>Chrome Bookmarks</TITLE>",
    "<H1>Chrome Bookmarks</H1>",
    "<DL><p>"
  ];

  appendNetscapeNodes(lines, nodes, 1);
  lines.push("</DL><p>");
  return `${lines.join("\n")}\n`;
}

export function buildMarkdown(nodes, exportedAt = new Date()) {
  const summary = summarizeTree(nodes);
  const dateLabel = formatDateTime(exportedAt);
  const lines = [
    "# Chrome 书签",
    "",
    `> 导出于 ${dateLabel} · ${summary.bookmarks} 条书签 · ${summary.folders} 个文件夹`,
    ""
  ];

  appendMarkdownNodes(lines, nodes, 0);
  return `${lines.join("\n").trimEnd()}\n`;
}

export function makeExportFilename(extension, date = new Date()) {
  const parts = [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate())
  ];
  const time = [pad(date.getHours()), pad(date.getMinutes()), pad(date.getSeconds())].join("-");
  return `chrome-bookmarks-${parts.join("-")}_${time}.${extension}`;
}

function appendNetscapeNodes(lines, nodes, depth) {
  for (const node of nodes ?? []) {
    const prefix = INDENT.repeat(depth);

    if (node?.url) {
      const title = node.title || node.url || "未命名书签";
      const added = toUnixSeconds(node.dateAdded);
      const addDate = added ? ` ADD_DATE="${added}"` : "";
      lines.push(`${prefix}<DT><A HREF="${escapeHtmlAttribute(node.url)}"${addDate}>${escapeHtml(title)}</A>`);
      continue;
    }

    const title = node?.title || "未命名文件夹";
    const added = toUnixSeconds(node?.dateAdded);
    const modified = toUnixSeconds(node?.dateGroupModified);
    const attributes = [
      added ? `ADD_DATE="${added}"` : "",
      modified ? `LAST_MODIFIED="${modified}"` : ""
    ].filter(Boolean).join(" ");
    lines.push(`${prefix}<DT><H3${attributes ? ` ${attributes}` : ""}>${escapeHtml(title)}</H3>`);
    lines.push(`${prefix}<DL><p>`);
    appendNetscapeNodes(lines, node?.children, depth + 1);
    lines.push(`${prefix}</DL><p>`);
  }
}

function appendMarkdownNodes(lines, nodes, depth) {
  const indent = "  ".repeat(depth);

  for (const node of nodes ?? []) {
    if (node?.url) {
      const title = node.title || node.url || "未命名书签";
      lines.push(`${indent}- [${escapeMarkdownLabel(title)}](${escapeMarkdownUrl(node.url)})`);
      continue;
    }

    lines.push(`${indent}- **${escapeMarkdownText(node?.title || "未命名文件夹")}**`);
    if (node?.children?.length) {
      appendMarkdownNodes(lines, node.children, depth + 1);
    } else {
      lines.push(`${indent}  - _空文件夹_`);
    }
  }
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function escapeHtmlAttribute(value) {
  return escapeHtml(value).replaceAll('"', "&quot;");
}

function escapeMarkdownLabel(value) {
  return String(value).replace(/[\\[\]]/g, "\\$&").replace(/\r?\n/g, " ");
}

function escapeMarkdownText(value) {
  return String(value).replace(/[\\*_{}[\]()#+.!|>-]/g, "\\$&").replace(/\r?\n/g, " ");
}

function escapeMarkdownUrl(value) {
  return String(value)
    .replaceAll(" ", "%20")
    .replace(/[\\()]/g, "\\$&")
    .replace(/\r?\n/g, "");
}

function toUnixSeconds(milliseconds) {
  return Number.isFinite(milliseconds) ? Math.floor(milliseconds / 1000) : 0;
}

function formatDateTime(date) {
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  }).format(date);
}

function pad(value) {
  return String(value).padStart(2, "0");
}
