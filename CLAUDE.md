# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 專案概要

Saori Hsieh 的 A4 線上履歷，用 Astro 產生靜態網站，部署在 GitHub Pages：https://resume.heysaori.com 。網頁上的每一頁都要剛好印成一張 A4，網站本身就是投遞用的履歷。

## 指令

```powershell
npm run dev       # 本機預覽 http://localhost:4321（.claude/launch.json 裡的 "resume"）
npm run build     # 輸出到 dist/
npm run preview
```

這個專案沒有測試和 lint。改完內容後，要用下面「確認排版」的方法驗證。

## 架構：主資料 + 版本差異

- `src/data/resume.<lang>.yaml`：主資料，目前只有 `zh`。工作經歷只寫在這裡一次，每段經歷有 `id`。
- `src/data/variants/*.yaml`：每個檔案就是一個版本，也是一頁網址。只寫和主資料不同的欄位：`title`、`summary`、`skills`、`hide`（隱藏的經歷 id）、`experienceOverrides`（依 id 改寫經歷）、`page2StartsAt`（第 2 頁從哪段經歷開始）。`slug: ""` 是首頁，由 `src/pages/index.astro` 處理，其他版本由 `src/pages/[variant].astro` 產生。
- `src/lib/resume.ts`：`buildResume()` 把主資料和版本合併，並依 `page2StartsAt` 把經歷切成 `page1` 和 `page2`。用 `import.meta.glob(..., { query: '?raw' })` 讀 YAML，再交給 `js-yaml` 解析。`js-yaml` 要用具名匯入 `import { load } from 'js-yaml'`，用 default import 會在 build 時失敗。`inline()` 會跳脫 HTML，並把 `**粗體**` 轉成 `<strong>`。
- `src/layouts/ResumePage.astro`：固定兩頁的版型。第 1 頁是大頁首，接著是摘要、技術能力（選用）和經歷；第 2 頁是小頁首、其餘經歷，最下方是學歷和語言。有 `bullets` 的經歷顯示成完整條目，沒有 `bullets`（或在版本裡被改成 `bullets: []`）的經歷會用兩欄精簡格式顯示。
- `src/styles/resume.css`：每個 `.page` 固定 `210mm × 297mm`，加上 `@page { size: A4; margin: 0 }`，螢幕上看到的就是印出來的樣子。頁面內的腳本會在內容超出 A4 時，在那頁加上 `.is-overflowing`（紅框），並顯示警告。

## 確認排版

每次改了 YAML 或 CSS，都要確認每一頁都沒有超出 A4：

- 在瀏覽器裡檢查：`document.querySelectorAll('.page')` 每一頁的 `scrollHeight` 都要等於 `1123`，而且都沒有 `.is-overflowing`。
- 實際印出來確認：用 headless Edge 列印成 PDF，確認是 2 頁 A4（595×842 pt）：
  `msedge --headless=new --no-pdf-header-footer --virtual-time-budget=8000 --print-to-pdf=<out.pdf> http://localhost:4321/<slug>`
- 超頁時的處理順序：先縮短文字讓條目少一行，再調整 `page2StartsAt`，或把較不相關的經歷改成 `bullets: []`。不要為了一個版本去改共用的 CSS 尺寸，那會影響所有版本。

## 寫 YAML 的注意事項

- 中文的 `summary` 要寫成一行。用 `>-` 折行時，YAML 會在兩行之間補一個空白，中文句子中間就會多出空格。
- 履歷內容只能用使用者提供或查證過的事實，不要自己編數字或經歷。還不確定的內容先問使用者，不要用註解留在 repo 裡。

## 隱私（repo 是 public）

GitHub Pages 免費方案需要 public repo，所以 repo 裡的所有內容，包括 YAML 註解和 commit 歷史，任何人都看得到：

- 不要放手機號碼等個人聯絡資料。
- 不要在檔案或 commit 訊息裡寫面試過的公司、Dropbox 檔名或素材來源。使用者曾經為此改寫過歷史。
- 針對職缺的版本要設 `noindex: true`，只有首頁允許搜尋引擎收錄。

## 部署

- 推到 `main` 後，`.github/workflows/deploy.yml` 會自動建置並部署。workflow 會把 `actions/configure-pages` 的 `origin` 和 `base_path` 當成 `SITE_URL` 和 `BASE_PATH` 傳給 `astro.config.mjs`，所以換網域不用改程式。程式裡的資源路徑都要用 `import.meta.env.BASE_URL` 組出來。
- 自訂網域 `resume.heysaori.com`：DNS 在 Namecheap，用 CNAME 指到 `innerwork-saori.github.io`，GitHub Pages 已開啟強制 HTTPS。
- Astro 固定在 5.x。本機 Node 是 22.17，Astro 7 需要 Node 22.23.4 以上。
