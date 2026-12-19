# Saori Hsieh — 線上履歷

網站：https://resume.heysaori.com

每一頁都是一張 A4，網頁直接按「列印 ／ 存成 PDF」就是投遞用的履歷。

## 本機預覽

```powershell
npm install
npm run dev
```

打開 http://localhost:4321 。

## 改內容

| 想改的東西 | 改哪裡 |
|---|---|
| 工作經歷、學歷、語言、聯絡方式 | `src/data/resume.zh.yaml` |
| 某個版本的職稱、摘要、要隱藏的經歷 | `src/data/variants/<版本>.yaml` |
| 版面、字型、間距 | `src/styles/resume.css` |
| 大頭照 | `public/photo.jpg` |

- 條目裡用 `**文字**` 會變粗體。
- 沒有 `bullets` 的經歷會用兩欄精簡格式顯示。
- 如果某一頁內容超出 A4，網頁上那頁會出現紅框，畫面下方也會跳出提示。這時刪減文字，或改那個版本的 `page2StartsAt`。

## 新增一個針對職缺的版本

複製 `src/data/variants/healthcare-it.yaml`，改 `slug`（就是網址），只寫和主資料不同的欄位：

```yaml
slug: software-lead            # → https://resume.heysaori.com/software-lead
lang: zh
pageTitle: Saori Hsieh｜軟體開發主管
noindex: true                  # 不讓 Google 收錄
title: 軟體開發主管
summary: ……
hide: [ttu]                    # 這個版本不顯示的經歷 id
experienceOverrides:           # 改寫某段經歷的條目
  iisi:
    bullets:
      - ……
page2StartsAt: iisi
```

## 列印設定

用 Chrome 或 Edge 列印：紙張選 **A4**、邊界選 **無**，並勾選 **背景圖形**，頁首頁尾關掉。

## 部署到 GitHub Pages

1. 在 GitHub 建立 repo，把這個資料夾 push 上去（branch 用 `main`）。
2. 到 repo 的 **Settings → Pages**，Source 選 **GitHub Actions**。
3. 之後每次 push 到 `main`，`.github/workflows/deploy.yml` 都會自動重新建置並上線。

網址是 **https://resume.heysaori.com**，設定方式：

- DNS（Namecheap → Advanced DNS）：CNAME Record，Host `resume`，Value `innerwork-saori.github.io.`
- GitHub：Settings → Pages 的 Custom domain 填 `resume.heysaori.com`，並勾選 Enforce HTTPS
- 舊網址 `https://innerwork-saori.github.io/resume/` 會自動轉到新網域
- 網站的網址和路徑由 workflow 自動帶入，換網域不用改程式

> ⚠ 免費帳號的 GitHub Pages 需要 **public repo**，repo 裡的所有檔案任何人都看得到。手機號碼等不想公開的資料不要寫進來。
