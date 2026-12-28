# 蒂芬妮網站：Netlify 部署與頁面規劃

這是一個靜態多頁網站，不需要安裝前端套件或設定資料庫。預約和洽詢按鈕直接開啟官方 LINE：`https://line.me/R/ti/p/@603jptbs`。

## 部署需要的檔案

手動上傳時，使用 `netlify-upload.zip`。解壓後的資料夾內會有五個 HTML 頁面、共用樣式 `styles.css`、店家與試算互動程式 `app.js`，以及公司 Logo `assets/tiffany-logo.png`。

GitHub 部署使用完整原始碼資料夾。根目錄有 `netlify.toml`，已設定建置指令和 `dist` 發佈資料夾。網站不需要 `.env`、API 金鑰、資料庫或 Node.js 伺服器。

## 方法一：手動上傳

1. 先下載並解壓 `netlify-upload.zip`。
2. 登入 [Netlify](https://app.netlify.com/)；若沒有帳號，先註冊。
3. 開啟 [Netlify Drop](https://app.netlify.com/drop)。
4. 把解壓後的網站資料夾或 ZIP 檔拖到上傳區。資料夾最上層應直接看到 `index.html`，不要拖錯成包含其他專案檔案的上一層資料夾。
5. 等待部署完成，開啟 Netlify 提供的 `netlify.app` 網址檢查五個頁面與 Logo。
6. 想更新內容時，把更新後的同一個網站資料夾再拖到該網站的部署區。

手動上傳不會自動從 GitHub 更新。每次修改後都要重新上傳。

## 方法二：連接 GitHub 自動部署

1. 解壓完整原始碼 ZIP，建立一個 GitHub repository。
2. 把解壓後的專案檔案放進 repository 根目錄，確認 `netlify.toml` 與 `index.html` 位於同一層。
3. 使用 GitHub Desktop 發布變更，或在本機終端機進入該資料夾並執行：

   ```bash
   git init
   git add .
   git commit -m "Add Tiffany nightlife website"
   git branch -M main
   git remote add origin https://github.com/你的帳號/你的repository.git
   git push -u origin main
   ```

4. 登入 Netlify，選 **Add new project** → **Import an existing project**，選 GitHub 並授權 Netlify 存取該 repository。
5. 選擇該 repository，確認 Build command 與 Publish directory 由 `netlify.toml` 設定。它們分別是複製網站檔案的指令，以及 `dist`。
6. 按 **Publish**。往後將修改推送到 GitHub 的 `main` 分支，Netlify 會重新建置並部署。

Netlify 的官方入口會隨介面版本稍有不同；如選單文字不同，找「Import from Git」或「Deploy from repository」。[官方 Git 部署指南](https://docs.netlify.com/start/quickstarts/deploy-from-repository/)與[建置設定說明](https://docs.netlify.com/build/configure-builds/overview/)可供對照。

## 五個頁面配置

### 1. 首頁介紹 `/`

- **共用頂部導覽**：公司 Logo、五頁選單、官方 LINE 預約按鈕。
- **主視覺**：夜生活形象照片、品牌名稱、短標語「讓每一次相聚，都從清楚選擇開始」，提供店家探索和 LINE 洽詢入口。
- **信任資訊帶**：消費資訊、費用參考、LINE 確認、合法成年自願等簡短提示。
- **品牌介紹**：說明網站提供的資訊範圍與使用方式。
- **四張入口卡片**：消費指南、店家探索、預算試算、人才招募，分別連至獨立頁面。
- **頁尾 CTA**：再次顯示官方 LINE ID 與入口。

### 2. 消費指南 `/guide.html`

- **頁面標題區**：頁名與「先了解費用組成與店家規則」的說明。
- **費用說明卡**：檯費與時數、包廂與人數、服務費與酒水、額外收費。
- **預約前確認清單**：日期與時段、完整費用、訂金與取消規則、地址與營業時間。
- **官方 LINE CTA**：導向 `@603jptbs`，讓客人直接詢問和預約。

### 3. 店家探索 `/venues.html`

- **頁面標題與資訊提示**：說明店家資料可能變動，預約前要確認。
- **地區與店型篩選**：示範地區按鈕與店家類型按鈕。
- **店家卡片**：名稱、地區、類型、簡介和示範費用。
- **LINE 詢問入口**：不在網站內完成訂位，直接聯絡官方 LINE。

### 4. 預算試算 `/estimate.html`

- **頁面標題**：說明計算器只供預算參考。
- **試算欄位**：店家、時數、同行人數、安排人數、平日／假日、酒水預算。
- **費用拆分與總額**：即時更新示範檯費、安排人數費、包廂與其他項目。
- **官方 LINE 確認 CTA**：將客人導向 LINE 詢問正式費用。網站不會保存表單或建立訂位。

### 5. 人才招募 `/recruit.html`

- **招募主標與工作說明**：說明先了解職務內容與制度，再決定是否洽談。
- **職務類別卡**：酒店公關、男公關／男模、其他合作、洽詢方式。
- **洽談前核對清單**：工作內容、排班、薪資與扣費、合約及解約規則。
- **官方 LINE 洽詢 CTA**：連到共用官方 LINE。若招募需獨立窗口，之後可改成另外的官方聯絡入口。

## 目前原型的資料狀態

品牌圖檔使用你提供的 Logo。店家名稱、地區與金額仍是示範資料，正式上線前請替換成實際可公開的資料。費用試算不是即時報價；網站也沒有後台或即時訂位系統。

## 官方 Netlify 參考

- [Netlify Drop 手動部署](https://docs.netlify.com/start/quickstarts/netlify-drop-quickstart/)
- [從 Git repository 部署](https://docs.netlify.com/start/quickstarts/deploy-from-repository/)
- [Build command 與 Publish directory](https://docs.netlify.com/build/configure-builds/overview/)
