import { messages } from "./i18n.js";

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

export function buildNetscapeHtml(nodes, language = "zh") {
  const copy = messages[language];
  const lines = [
    "<!DOCTYPE NETSCAPE-Bookmark-file-1>",
    "<!-- This is an automatically generated file.",
    "     It will be read and overwritten.",
    "     DO NOT EDIT! -->",
    '<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">',
    `<TITLE>${copy.documentTitle}</TITLE>`,
    `<H1>${copy.documentTitle}</H1>`,
    "<DL><p>"
  ];

  appendNetscapeNodes(lines, nodes, 1, copy);
  lines.push("</DL><p>");
  return `${lines.join("\n")}\n`;
}

export function buildMarkdown(nodes, exportedAt = new Date(), language = "zh") {
  const copy = messages[language];
  const summary = summarizeTree(nodes);
  const dateLabel = formatDateTime(exportedAt, copy.locale);
  const lines = [
    `# ${copy.documentTitle}`,
    "",
    `> ${copy.exported} ${dateLabel} · ${summary.bookmarks} ${copy.bookmarks(summary.bookmarks)} · ${summary.folders} ${copy.folders(summary.folders)}`,
    ""
  ];

  appendMarkdownNodes(lines, nodes, 0, copy);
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

function appendNetscapeNodes(lines, nodes, depth, copy) {
  for (const node of nodes ?? []) {
    const prefix = INDENT.repeat(depth);

    if (node?.url) {
      const title = node.title || node.url;
      const added = toUnixSeconds(node.dateAdded);
      const addDate = added ? ` ADD_DATE="${added}"` : "";
      lines.push(`${prefix}<DT><A HREF="${escapeHtmlAttribute(node.url)}"${addDate}>${escapeHtml(title)}</A>`);
      continue;
    }

    const title = node?.title || copy.untitledFolder;
    const added = toUnixSeconds(node?.dateAdded);
    const modified = toUnixSeconds(node?.dateGroupModified);
    const attributes = [
      added ? `ADD_DATE="${added}"` : "",
      modified ? `LAST_MODIFIED="${modified}"` : ""
    ].filter(Boolean).join(" ");
    lines.push(`${prefix}<DT><H3${attributes ? ` ${attributes}` : ""}>${escapeHtml(title)}</H3>`);
    lines.push(`${prefix}<DL><p>`);
    appendNetscapeNodes(lines, node?.children, depth + 1, copy);
    lines.push(`${prefix}</DL><p>`);
  }
}

function appendMarkdownNodes(lines, nodes, depth, copy) {
  const indent = "  ".repeat(depth);

  for (const node of nodes ?? []) {
    if (node?.url) {
      const title = node.title || node.url;
      lines.push(`${indent}- [${escapeMarkdownLabel(title)}](${escapeMarkdownUrl(node.url)})`);
      continue;
    }

    lines.push(`${indent}- **${escapeMarkdownText(node?.title || copy.untitledFolder)}**`);
    if (node?.children?.length) {
      appendMarkdownNodes(lines, node.children, depth + 1, copy);
    } else {
      lines.push(`${indent}  - _${copy.emptyFolder}_`);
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

function formatDateTime(date, locale) {
  return new Intl.DateTimeFormat(locale, {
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
