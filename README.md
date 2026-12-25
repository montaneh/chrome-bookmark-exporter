<img src="icons/book-128.png" width="72" height="72" alt="">

# 书签打包器 · Chrome Bookmark Exporter

[产品介绍](https://montaneh.github.io/chrome-bookmark-exporter/) · [Product website](https://montaneh.github.io/chrome-bookmark-exporter/en/) · [下载最新版 / Latest release](https://github.com/montaneh/chrome-bookmark-exporter/releases/latest) · [MIT](LICENSE)

[中文文档](#中文) · [English documentation](#english)

把 Chrome 书签保存为 HTML 或 Markdown，保留文件夹层级、顺序、标题和可点击链接。所有书签都在本机处理。

Export Chrome bookmarks to HTML or Markdown. Keep the original folders, order, titles, and clickable links. All processing happens on your device.

## 中文

### 安装与导出

1. 打开[最新版本](https://github.com/montaneh/chrome-bookmark-exporter/releases/latest)，下载 **Source code (zip)**，解压到固定目录。无需编译或安装依赖。
2. 在 Chrome 地址栏输入 `chrome://extensions/` 并打开「开发者模式」。
3. 点击「加载已解压的扩展程序」，选择直接包含 `manifest.json` 的文件夹。
4. 从扩展菜单打开书本图标，查看当前 Chrome 个人资料中的书签和文件夹总数。点击所需格式，选择文件保存位置。

首次打开时，弹窗跟随 Chrome 的界面语言。点击右上角的 **中文** 或 **English** 即可切换，选择会保存在本机。导出文件的标题、统计和空文件夹提示会使用所选语言，书签标题、文件夹名称和网址保留原文。

| 格式 | 适合用途 | 文件内容 |
| --- | --- | --- |
| HTML | 浏览、备份、重新导入浏览器 | Netscape 书签目录、网页链接，以及 Chrome 提供的添加时间 |
| Markdown | 搜索、阅读、整理到笔记中 | 按目录缩进的链接列表、导出时间、书签和文件夹总数 |

**导回 Chrome**　打开 `chrome://bookmarks/`，点击右上角的三点菜单，选择「导入书签」，再选中保存的 HTML 文件。

**更新扩展**　将新版文件解压并覆盖到原目录，打开 `chrome://extensions/`，点击扩展卡片上的「重新加载」。

### 权限与隐私

- `bookmarks` 用于打开弹窗时读取当前书签树。扩展只调用读取接口。
- `downloads` 用于调出保存对话框，将本机生成的文件保存到你选择的位置。

扩展仅在本机记住语言偏好，没有后台服务、统计脚本或外部网络请求。导出文件包含完整网址和文件夹名称，分享前请检查私人链接及网址参数。请用示例书签[反馈问题](https://github.com/montaneh/chrome-bookmark-exporter/issues)。

## English

### Install and export

1. Download **Source code (zip)** from the [latest release](https://github.com/montaneh/chrome-bookmark-exporter/releases/latest). Extract it to a folder you can keep. No build or dependency installation is required.
2. Open `chrome://extensions/` in Chrome and turn on **Developer mode**.
3. Click **Load unpacked** and select the folder that directly contains `manifest.json`.
4. Click the book icon in the Extensions menu to see the bookmark and folder counts for the current Chrome profile. Choose a format and select where to save the file.

The popup initially follows Chrome’s display language. Click **English** or **中文** in the top right to switch. Your choice is saved locally. Export headings, counts, and empty-folder labels follow the selected language. Bookmark titles, folder names, and URLs stay in their original form.

| Format | Best for | Contents |
| --- | --- | --- |
| HTML | Browsing, backups, and importing into a browser | A Netscape bookmark file with links and dates added where available |
| Markdown | Searching, reading, and organizing notes | A nested link list with the export time and bookmark and folder counts |

**Import into Chrome** — Open `chrome://bookmarks/`, click the three-dot menu in the top right, choose **Import bookmarks**, and select the HTML file.

**Update the extension** — Extract the new version into the same folder, replacing the old files. Open `chrome://extensions/` and click **Reload** on the extension card.

### Permissions and privacy

- `bookmarks` reads the bookmark tree when you open the popup. The extension only calls the read API.
- `downloads` opens the save dialog and saves the file generated on your device.

The extension stores only your language preference locally. It has no background service, analytics, or external network requests. Exported files contain full URLs and folder names. Check for private links and query parameters before sharing. Please use sample bookmarks when [reporting an issue](https://github.com/montaneh/chrome-bookmark-exporter/issues).

## 本地开发 / Development

```sh
git clone https://github.com/montaneh/chrome-bookmark-exporter.git
cd chrome-bookmark-exporter
node --test
```

可直接加载仓库根目录。测试需要 Node.js 18 或更高版本。使用 Git 更新时，在仓库中运行 `git pull --ff-only`，然后在 Chrome 中重新加载扩展。

Load the repository root as an unpacked extension. Tests require Node.js 18 or later. To update a clone, run `git pull --ff-only` in the repository and reload the extension in Chrome.

| 文件 / File | 用途 / Purpose |
| --- | --- |
| `popup.js` | 读取书签、切换语言、保存文件 / Read bookmarks, switch languages, and save files |
| `exporter.js` | 遍历目录并生成文件 / Traverse the tree and generate exports |
| `_locales/`, `i18n.js` | 扩展简介、弹窗及导出文案 / Extension metadata, popup text, and export labels |

Manifest V3 · [Bookmarks API](https://developer.chrome.com/docs/extensions/reference/api/bookmarks) · [Downloads API](https://developer.chrome.com/docs/extensions/reference/api/downloads) · [i18n API](https://developer.chrome.com/docs/extensions/reference/api/i18n)

## 许可 / License

Copyright © 2026 Montane Huang · [MIT License](LICENSE)
