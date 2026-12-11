<img src="icons/book-128.png" width="72" height="72" alt="">

# 书签打包器 · Chrome Bookmark Exporter

将当前 Chrome 个人资料中的全部书签导出为 HTML 或 Markdown。两种格式都保留文件夹层级、书签顺序、标题和可点击的链接。所有处理都在本机完成。

Export Chrome bookmarks to HTML or Markdown with clickable links and the original folder structure. Runs locally, with no build step or external dependencies.

[下载最新版](https://github.com/montaneh/chrome-bookmark-exporter/releases/latest) · [反馈问题](https://github.com/montaneh/chrome-bookmark-exporter/issues) · [MIT 许可证](LICENSE)

## 安装与使用

1. 下载最新版本的 ZIP，解压到一个固定位置。也可以直接[下载主分支源码](https://github.com/montaneh/chrome-bookmark-exporter/archive/refs/heads/main.zip)。
2. 在 Chrome 地址栏打开 `chrome://extensions/`，开启「开发者模式」。
3. 点击「加载已解压的扩展程序」，选择直接包含 `manifest.json` 的文件夹。
4. 在扩展菜单里打开「书签打包器」，确认书签和文件夹数量，点击需要的格式并选择保存位置。

| 格式 | 适合用途 | 包含内容 |
| --- | --- | --- |
| HTML | 浏览、备份、重新导入浏览器 | Netscape 书签目录、网页链接，以及 Chrome 提供的添加时间 |
| Markdown | 阅读、检索、整理到笔记中 | 按目录缩进的链接列表、导出时间、书签和文件夹总数 |

要把 HTML 文件导回 Chrome，打开 `chrome://bookmarks/`，点击右上角的三点菜单，选择「导入书签」，再选中保存的 HTML 文件。

更新时，将新版文件解压到原来的扩展目录，前往 `chrome://extensions/`，点击「书签打包器」的重新加载按钮。

## 权限与隐私

- `bookmarks` 用于打开扩展面板时读取当前书签树。扩展只调用读取接口。
- `downloads` 用于调出保存对话框，将本机生成的文件保存到你选择的位置。

扩展没有后台服务、统计脚本或外部网络请求。导出文件中包含完整网址和文件夹名称，分享前请检查其中的私人链接和网址参数。反馈问题时请使用示例书签。

## 本地开发

```sh
git clone https://github.com/montaneh/chrome-bookmark-exporter.git
cd chrome-bookmark-exporter
node --test
```

测试需要 Node.js 18 或更高版本。直接将仓库根目录作为已解压的扩展加载即可，无需安装依赖或编译。

`popup.js` 负责在扩展面板中读取书签并保存文件，`exporter.js` 负责目录遍历和格式转换。扩展使用 Manifest V3，调用 Chrome 的 [Bookmarks API](https://developer.chrome.com/docs/extensions/reference/api/bookmarks) 和 [Downloads API](https://developer.chrome.com/docs/extensions/reference/api/downloads)。

## 许可

Copyright © 2026 Montane Huang · [MIT License](LICENSE)
