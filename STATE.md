# 工作狀態

**現況更新：本機 Git repository 已初始化，已連接私有 GitHub 遠端並推送 main；依使用者指示已重設畫面，以下第一版能力及 2026-12-01 實測為重設前的歷史紀錄，並非目前畫面可用或本次驗證結果。**

2026-12-01：JAM-26 第一版本機 Vue SPA 已實作。使用者指定本機專案位置 `/Users/jamespig/Project Repositories/james-admin`；尚未建立 Git repository、提交、推送或部署。對接後端 `james-burrow-delivery` 的 `jam-12-articles-api`、HEAD `21aa1bbdbe0b4a516fdcf02c6bb3b9dab1dabf76`；後端 Git 工作樹保持乾淨，其他既有 Go 副本的未提交變更保留。

## 可用能力

- Email／密碼登入、記憶體 access token、Cookie 與 CSRF 續期、重整恢復、登出；Web Locks 協調多分頁 refresh，回應不明時停止重試並提示重新登入。
- 後台文章列表／分頁、空與錯誤狀態、不完整草稿建立、編輯、Markdown 即時安全預覽、發布、取消發布、有／無草稿重新發布。
- revision 409 保留未送出內容、欄位錯誤、未儲存內容的導覽與重整提醒。公開版修改期間使用後端已發布版本，不提早曝光草稿。
- `check.sh` fail closed，要求型別、14 項單元測試、build、後端整合、模擬 API 瀏覽器及真實 API 瀏覽器 E2E 全部成功才輸出 `GATE: PASS`。`TEST_DATABASE_URL` 限本機且資料庫名稱須以 `_test` 結尾；E2E 建立並清除隨機 schema。

## 2026-12-01 實測

- `RUN_INTEGRATION=1 ./check.sh` 使用本機 `burrow_test`：`GATE: PASS`。型別檢查與 build 通過；Vitest 14/14 通過（Markdown 惡意輸入、CSRF／refresh、回應遺失、無 Web Locks、member 403）。
- 後端 `internal/auth` 與 `internal/articles` 的 PostgreSQL 隨機 schema 整合測試通過。模擬 API 的 Chromium 桌機 1280px 與窄螢幕 390px 操作通過，包含修訂衝突與未儲存內容保護。
- 真實 Go API 加專用 PostgreSQL 隨機 schema 的 Chromium 操作通過：登入、重整恢復、登出、Cookie 屬性與撤銷、建立不完整草稿、欄位錯誤、發布、修改草稿但公開 API 保持舊標題與標籤、更新發布、取消發布、無草稿重新發布。
- 沒有觸碰正式資料、寄信、部署或更改 Go 與 Nuxt 現有工作樹。

## 待後續驗證與決策

- 獨立安全審查尚未執行；本次只有實作者自查與上述自動化測試，不能標為獨立審查完成。
- Nuxt 公開 Markdown 渲染與後台規則的一致性、正式代理／快取／TLS／網域 Cookie 設定及線上端到端驗收尚未驗證；正式 Vue repository 及部署方式未定。
- 真實 Go API 瀏覽器 E2E 目前在桌機跑完整流程；窄螢幕用模擬 API 檢查操作與水平溢出。多分頁鎖、停用及撤銷等安全條件由單元與後端整合測試涵蓋，尚未完成真實多分頁瀏覽器矩陣。

## 專案位置更新

2026-12-01：依使用者要求，將專案由 Codex 隔離工作目錄移到 /Users/jamespig/Project Repositories/james-admin，並同步將 npm 套件改名 james-admin。搬移後完整 check.sh 再次輸出 GATE: PASS；舊目錄已不存在。正式 Git repository 仍未初始化。

## 2026-12-01：harness 整理第一步

目標是建立可循序執行的開發與驗收流程；本次範圍為專案地圖、檢查證據對照、後續整理順序及 README 導覽，未變更應用程式或 gate。已讀取 JAM-26、需求副本與後端 OpenAPI；Vue 目錄目前不是 Git repository，後端指定工作樹在記錄的提交且乾淨。後續需先決定版本控制基線，再分步拆分畫面及補足測試；獨立安全審查與既有未驗證項目仍待完成。

本次重新執行 `./check.sh`：型別檢查、14 項單元測試及 build 通過；因未提供整合測試環境，入口以錯誤結束，未輸出 `GATE: PASS`，本次未重新驗證後端與瀏覽器整合。上述先前實測紀錄不代表本次完整 gate 通過。

## 2026-12-01：補齊 harness 機制

依使用者回饋補上 rule、hook、skill 與 loop 的責任及觸發方式。將必要檔案與依賴的前置檢查抽為 `scripts/hooks/preflight.sh`，由 `check.sh` 呼叫，並檢查 harness 文件是否存在；這不是 Git 事件 hook。尚未建立專屬 skill 或安裝 Git hook；適用任務仍依環境提供的 skill 執行。

本次 `./check.sh` 前置檢查、型別、14 項單元測試及 build 通過；未提供隔離整合環境，檢查依規則失敗且未輸出 `GATE: PASS`。另在臨時空目錄驗證 preflight 會拒絕缺少必要檔案；未重跑後端與瀏覽器整合。

## 2026-12-01：Vue 與設計系統指引

新增專案內 `skills/vue-best-practices`（vuejs-ai/skills 19.1.0 快照）及 `docs/rules/vue-design-system.md`，並由 AGENTS 指向對應觸發時機；不改動應用程式或設計樣式。外部設計系統 skill 下載未完成，本次以專案規則涵蓋設計 token、元件狀態與可及性，不宣稱安裝該外部 skill。這些指引尚未代表既有介面通過審查。

本次 `./check.sh` 的前置檢查、型別、14 項單元測試及 build 通過；因未提供隔離整合環境而停止，沒有 `GATE: PASS`，後端與瀏覽器整合未重新驗證。

## 2026-12-01：feature-based AI 實作規範

依使用者要求審視 `App.vue`、`api.ts`、`markdown.ts`、`style.css` 和相關測試，記錄目前責任混合、功能邊界、依賴方向及認證／草稿／Markdown 重構需保留的行為。新增 `docs/rules/feature-architecture.md`，由 AGENTS 指定 Vue、TypeScript、樣式與測試工作讀取；此次未搬遷程式或改變功能。已讀取 JAM-26 及 OpenAPI 對應端點，Vue 目錄仍非 Git repository。

本次文件變更執行 `scripts/hooks/preflight.sh` 通過；未執行完整 `./check.sh`，不宣稱完整 gate 通過。

## 2026-12-01：重設畫面與整理 API

依使用者指示，`App.vue` 改為 RouterView 初始化入口，原本登入與文章畫面已移除、待使用者手工建立。Vue Router 與 TanStack Query 已安裝並註冊；目前路由表為空，沒有頁面或認證導覽守衛。原 `App.vue`、`api.ts`、`style.css` 的重設前副本保存在不納入版本控制的 `work/pre-reset-2026-12-01/`。`src/api/` 依 HTTP、認證、文章及 Zod schema 拆分，保留記憶體 session 與 refresh 協調；尚未在新畫面整合自動恢復、續期計時器或登出時 Query 快取清理。既有瀏覽器 E2E 依賴原畫面，在畫面重建前預期無法通過；不得移除或跳過以聲稱 gate 通過。

本次 `./check.sh` 的前置檢查、型別檢查、16 項單元測試與 build 通過；未提供隔離整合環境，入口依規則失敗，沒有 `GATE: PASS`。安全自查涵蓋認證、授權、資料保護及 refresh；Markdown 測試通過，文章並發流程因畫面重設未重新驗證。獨立安全審查未執行。

## 2026-12-01：初始化 Git

依使用者要求在本專案初始化本機 Git repository，預設分支為 `main`；尚未加入暫存區、提交或設定遠端。`node_modules/`、`dist/`、`work/` 與環境檔依 `.gitignore` 排除。舊的「尚未建立 Git repository」紀錄為初始化前的歷史狀態。

## 2026-12-01：Axios 與 API 模組目錄

安裝 Axios；將 API 移至 `src/services/api/`，共用 instance 與 HTTP 錯誤轉換位於 `axios.ts`，認證與文章各有目錄及 schema、測試。更新 feature 架構規則及導覽。受保護請求仍由認證模組處理一次 401 refresh／重試、403 清理；通用 interceptor 不重送 refresh。自查認證、授權、資料保護與併發契約，Markdown 未變更，獨立審查未執行。

`./check.sh` 前置、型別、18 項單元測試與 build 通過；未提供隔離整合環境，未執行後端與真實瀏覽器整合，沒有 `GATE: PASS`。畫面仍待重建，原瀏覽器流程不能用於驗收目前空白入口。

## 2026-12-01：Markdown 歸屬與 Git 遠端

Markdown 安全轉換和惡意輸入測試搬至 `src/features/articles/markdown/`，原有實作與規則不變；確有跨功能需求時再評估移至 shared。`./check.sh` 前置、型別、18 項單元測試及 build 通過；未提供隔離整合環境，沒有 `GATE: PASS`，瀏覽器 E2E 尚未重新驗證。Git repository 僅在本機初始化，無 remote；GitHub CLI 未登入，因此尚未推送，等待使用者提供遠端或建立目的地。

## 2026-12-01：建立 GitHub 遠端

依使用者要求建立私有 GitHub repository `jamespig/james-admin`，以 SSH 設為 origin，並將本機 main 推送至遠端。既有整合測試限制與畫面待重建狀態不變。

## 2026-12-01：Nuxt UI、MCP 與格式化

在 Vue／Vite SPA 安裝 Nuxt UI 與 Tailwind CSS，註冊 Vue 和 Vite 插件、UApp，停用 colorMode；沒有新增深色切換或使用 Nuxt 框架。官方 Nuxt UI skill 安裝於 `skills/nuxt-ui`，官方 MCP 已加入使用者 Codex 設定；目前對話尚未驗證 MCP 工具連線。新增 Prettier 與 gofmt 命令、推送前規範及本機 pre-push hook，格式化自有程式、設定及文件；外部 skill 快照和鎖定檔排除。

本次 `./check.sh` 前置、型別、18 項測試與 build 通過；缺少隔離整合環境而未輸出 `GATE: PASS`。pre-push 格式檢查已驗證正反例。以本機 Chromium 的深色系統偏好載入建置結果，未出現 deep mode class，也沒有頁面例外；目前頁面仍為空白，未驗證 UI 元件或完整端到端流程。獨立安全審查未執行。

## 2026-12-01：首頁視覺初版

依使用者要求新增首頁路由與透明 header、歡迎文字及大小交錯的模組方塊；目前為視覺提案，模組均標示「規劃中」，尚未接上功能或登入狀態。既有空白的未追蹤 `src/pages/index.vue` 已用於首頁。未改動認證、授權、資料保護、Markdown 或文章併發契約；獨立安全審查未執行。

本次 `./check.sh` 的前置、型別、18 項單元測試與 build 通過；缺少隔離整合環境，未輸出 `GATE: PASS`。本機 Chromium 因沙箱權限無法啟動，瀏覽器介面服務亦不可用，桌機與窄螢幕實際視覺及操作尚未驗證。

## 2026-12-01：首頁配色與殼層調整

依使用者要求參考 james-nest 的黑底、紫色與萊姆綠，沿用其 logo 與 header 高度、logo 寬度；header、footer 拆為獨立元件，footer 留空。模組方塊只顯示左上圖示與左下名稱；因功能尚未實作，按鈕目前停用。認證、授權、資料保護、Markdown 和文章並發流程未變更；未執行獨立安全審查。

本次 `./check.sh` 前置、型別、18 項單元測試與 build 通過；缺少隔離整合環境，未輸出 `GATE: PASS`。桌機及窄螢幕實際瀏覽器視覺與操作仍待驗證。

## 2026-12-01：集中主題與 Tailwind 樣式

依使用者要求，將全域樣式移至 `src/assets/css/main.css`，集中黑底、Nuxt UI 語意色與首頁方塊色；Nuxt UI 的 violet／lime／zinc 設定放在 Vue／Vite 適用的 `vite.config.ts`。首頁及 header 版型改用 Tailwind class，移除畫面重設前留下且目前未使用的全域樣式。無認證、授權、資料保護、Markdown 或文章併發邏輯變更，未執行獨立安全審查。

本次 `./check.sh` 前置、型別、18 項單元測試及 build 通過；缺少隔離整合環境，未輸出 `GATE: PASS`。桌機與窄螢幕實際瀏覽器呈現尚未驗證。

## 2026-12-01：首頁圖示與 class 整理

首頁改用 Nuxt UI 的 `UIcon` 和 Lucide 圖示，安裝 `@iconify-json/lucide` 並明確列入 client bundle，避免這些圖示在執行時依賴遠端服務；整理方塊上互相覆蓋的尺寸 class 與部分 Tailwind 間距寫法。未取得使用者編輯器的診斷訊息，無法確認所有編輯器警告已消失。認證、授權、資料保護、Markdown 與文章並發未變更；獨立審查未執行。

`./check.sh` 前置、型別、18 項單元測試及 build 通過；缺少隔離整合環境，沒有 `GATE: PASS`。最後微調 class 後重新 build 通過；實際瀏覽器視覺尚未驗證。

## 2026-12-01：首頁草書問候

引入本機打包的 Caveat Variable 草書字體，首頁 Hello, James 使用 handwriting 字體 token；補上模組清單可選圖示尺寸的型別，保留現有內容。認證、授權、資料保護、Markdown 與文章併發未變更，未執行獨立審查。

`./check.sh` 前置、型別、18 項單元測試及 build 通過；缺少隔離整合環境，沒有 `GATE: PASS`。瀏覽器實際字體呈現尚未驗證。

## 2026-12-02：登入頁與 session 路由保護

建立 Nuxt UI `UAuthForm` 登入頁，沿用同來源認證 API，登入與重新整理恢復後均透過 Go 管理員文章端點確認權限；加入未登入導向及登出時清除 Query 快取。session 僅存在記憶體，續期沿用 Web Locks、Cookie 與 CSRF 合約；登入失敗、權限拒絕及續期結果不明均顯示提示。現有首頁文章功能尚未恢復，按鈕仍停用。自查認證、授權及資料保護，Markdown 與文章並發流程未修改；未執行獨立安全審查。

`./check.sh` 前置、型別、22 項單元測試與 build 通過，因未提供隔離整合環境而未輸出 `GATE: PASS`；build 有主程式 chunk 大小警告。另以本機 Chromium 和模擬 API 在 1280px、390px 驗證登入、重整恢復、登出、會員 403，無頁面例外及水平溢出。尚未以真實 Go API、隔離資料庫和測試帳號驗證；既有完整文章瀏覽器流程因頁面尚未重建仍不適用。

## 2026-12-02：首次載入 session 提示修正

首次載入會先嘗試取得 CSRF 並恢復 session；區分 CSRF 階段的 401（安靜顯示登入頁）、服務不可用（提示無法連線）及已送出 refresh 後的失敗（保留結果不明提示），不重試不確定的 refresh。跨分頁鎖不可用仍停止續期。自查認證、授權及資料保護；Markdown 與文章並發未變更，獨立審查未執行。檢查時設定的本機後端健康端點未回應，尚未以真實後端重現使用者畫面。

`./check.sh` 前置、型別、25 項單元測試與 build 通過；未提供隔離整合環境，沒有 `GATE: PASS`。真實 API 和瀏覽器流程未重新驗證。

## 2026-12-02：登入及登出 mutation

登入與登出操作改由 TanStack Query `useMutation` 管理 pending 狀態，關閉重試；Axios 仍為 API 傳輸層。登入不將帳密傳作 mutation variables，完成後移除暫存參考，且不讓原始 Axios error 與請求內容進入 mutation cache；token 仍只存記憶體 session。session 恢復與跨分頁 refresh 保留既有直接協調方式，避免 Query 自動重試輪替。登出仍清理 Query 快取。自查認證、授權、資料保護與續期；Markdown、文章並發未修改，獨立審查未執行。

`./check.sh` 前置、型別、25 項單元測試與 build 通過；未提供隔離整合環境，沒有 `GATE: PASS`，本次未重新執行瀏覽器與真實 API 整合。

## 2026-12-02：Axios HTTP 方法封裝

共用 Axios 傳輸層提供 get／post／put／delete，集中組裝 bearer 與 CSRF header，並將常見 HTTP 狀態及網路錯誤轉成保留 status、欄位錯誤的 ApiError。認證層仍擁有記憶體 session、跨分頁鎖與一次 401 refresh／重試；文章 API 改用受保護的方法封裝，未在通用攔截器加入重試。自查認證、授權、資料保護及 refresh／revision 錯誤；Markdown 未變更，獨立安全審查未執行。

`./check.sh` 前置、型別、27 項單元測試與 build 通過；未提供隔離整合環境，沒有 `GATE: PASS`；真實後端及瀏覽器流程本次未重新驗證。

## 2026-12-02：隔離本機登入服務

釐清提示原因為開發代理指向的本機 Go API 未啟動，未發現足以判定後端程式錯誤的證據。啟動獨立、暫時的 PostgreSQL 容器及隔離 Go API 副本，僅綁定 loopback；未使用既有 PostgreSQL 內容或變更後端工作樹。資料庫與簽章金鑰為臨時測試用途，未建立測試帳號；程序停止後隔離資料會移除。

實測本機 API health 200、經前端代理且無 session 的 CSRF 回應 401；新 Chromium 工作階段顯示登入表單且未顯示連線警告。未驗證真實帳密登入或完整整合 gate，也未執行獨立安全審查。

## 2026-12-02：隔離帳號真實登入驗證

在已核對的隔離 PostgreSQL 容器建立隨機管理員測試帳號，使用記憶體中的隨機憑證與本機 Chromium 對真實 Go API 驗證登入、重新整理恢復、登出與撤銷後 CSRF 401，均通過；refresh Cookie 的 HttpOnly、Secure、SameSite=Strict 屬性符合預期。瀏覽器儲存中僅觀察到 Vue Router 捲動位置項目，檢查未發現測試憑證或 JWT。帳號僅存在暫時的隔離資料庫，憑證未保存；不代表完整 gate 或獨立安全審查通過。首次驗證以儲存項目總數為零的假設中止，辨識為 Vue Router 項目後，以新測試帳號完成上述驗證。

## 2026-12-02：本機互動式測試帳號設定

新增 `scripts/local-test-account.mjs`，檢查隔離後端程序、唯一測試容器及資料庫身分後，呼叫既有 Go 管理工具，讓使用者在終端機自行為已建立的測試管理員設定密碼；不輸出或儲存密碼。已在互動終端確認能定位測試帳號並到達確認步驟，以 NO 取消，未替使用者設定密碼。此帳號僅存在暫時隔離環境，重啟或移除環境後資料會消失；完整 gate 未重跑。

## 2026-12-02：登入欄位驗證文案

登入表單的 Email 與密碼欄位覆蓋 Zod 缺值／型別錯誤預設文案；空白與 Email 格式錯誤仍顯示原本的欄位提示。未更動認證、授權、資料保護、Markdown 或並發流程，獨立審查未執行。

已檢查 undefined、空字串與 Email 格式錯誤的 Zod 文案；`./check.sh` 前置、型別、27 項單元測試與 build 通過，缺少隔離整合環境，沒有 `GATE: PASS`；瀏覽器流程未重新驗證。

## 2026-12-03：隔離後端重新啟動

發現本機前端仍執行，但隔離 Go API 已停止；既有隔離 PostgreSQL 容器仍在。使用原隔離後端副本及同一個測試資料庫重新啟動 loopback API，未重建資料庫或測試帳號。啟動後健康檢查回應 200，前端代理在無 session 時回應 401。後端採新的臨時簽章金鑰；既有 access token 可能失效，使用者可能需要重新登入。尚未以使用者帳號驗證登入，也未執行完整 gate。

## 2026-12-03：後端與資料庫部署規劃盤點

依使用者詢問盤點現有後端、JAM-18／JAM-19 與部署邊界：既定方向為 Go Cloud Run、PostgreSQL 託管、Vue 同網域 `/api` 代理；實際雲端服務、預算、網域代理及測試／正式隔離尚待決定。後端現有 migration、health／ready、金鑰輪替及管理員 CLI，但 Cloud Run 映像與部署流程、資料庫備份還原、管理員線上安全操作、直連防護及隔離線上端對端驗證尚未完成；目前寄信僅支援本機測試。未部署或變更任何雲端資源，未執行 gate。

## 2026-12-05：選定部署平台

使用者選擇 Go API 使用 Cloud Run、PostgreSQL 使用 Neon Free；已記錄於 Linear JAM-18。Vue 同網域 `/api` 代理及 Go 認證／admin 授權合約不變。Neon 相容性、migration、額度、備份還原、冷啟動與線上隔離驗收，以及雲端帳戶、區域和代理部署方式仍待確認。此次僅記錄決策，未建立雲端資源、部署或執行 gate。

## 2026-12-05：Cloud Run 與 Neon 隔離測試部署進行中

依使用者要求建立 Neon Free 獨立測試專案 `james-admin-isolated-test`（Singapore、PostgreSQL 17；專案 ID `soft-frost-32560090`），並以既有 Go migration 工具套用至版本 5。另建立獨立 Google Cloud 專案 `james-admin-isolated-test`；未修改既有正式專案或網域。後端乾淨提交 `21aa1bbdbe0b4a516fdcf02c6bb3b9dab1dabf76` 已匯出至不納入 Git 的 `work/cloud-run-neon/source/`，新增測試 Dockerfile；Linux amd64 Go server 和 migrate 已編譯成功。

本機 Docker 映像建置因拉取 Go 基底映像逾時而失敗；Cloud Run 尚未部署或接到 Neon。Cloud Shell 需要使用者授權，雲端密鑰配置、部署、隔離帳號及線上端到端驗證尚未完成；未執行完整 gate。不得將資料庫連線資訊或密鑰寫入任務紀錄。

## 2026-12-05：隔離 Cloud Run 與 Neon 連線驗證

使用獨立 Google Cloud 專案 `james-admin-isolated-test`、新加坡區域及乾淨後端提交 `21aa1bbdbe0b4a516fdcf02c6bb3b9dab1dabf76`，透過 Cloud Build 建立映像並部署私有服務 `james-api-test`，revision `james-api-test-00001-rl6`。部署設定最少 0、最多 1 個執行個體，以專用服務帳號讀取 Secret Manager 中的獨立資料庫連線及簽章金鑰；資料庫連線使用 Neon pooler，Origin 暫設本機測試來源。服務 IAM 未設定公開成員。

實測無 Google 身分的 health 請求回應 403；持 Google 身分的 health 與資料庫 readiness 均回應 200；錯誤 Origin 的登入請求回應 403。Cloud Run 認證與應用 access token 同用 Authorization 標頭，尚無可供瀏覽器使用的同網域 `/api` 代理；未建立雲端測試帳號，也未驗證雲端登入、refresh、登出或完整瀏覽器流程。`./check.sh` 的型別檢查、27 項單元測試及建置通過，因缺少整合環境而未通過完整 gate；未執行獨立安全審查。隔離專案計費已啟用，仍可能產生費用。

## 2026-12-05：隔離雲端登入測試

建立僅綁定本機的測試入口 `http://localhost:5174`，將既有本機 Vue 服務與同來源 `/api` 代理至私有 Cloud Run；代理以 Google 身分標頭呼叫 Cloud Run，保留應用的 Authorization 給 Go，並拒絕非預期 Host、覆寫使用者傳入的雲端身分標頭。測試服務 Origin 改為該隔離入口；未部署公開前端或修改正式網域。代理及測試工具位於不納入 Git 的 `work/cloud-run-neon/`，依賴本機 5173 Vue 服務與暫存 Google CLI 授權，不是正式部署方案。

於專用 Neon 測試資料庫建立測試管理員 `admin-cloud@example.test`；僅以記憶體隨機密碼執行瀏覽器驗證，另準備互動式密碼設定工具供使用者自行設定。實測登入 200、管理員文章 API 200、Cookie 為 Secure／HttpOnly／SameSite Strict、重整後 CSRF 和 refresh 均 200、登出 204 且後續 CSRF 401。檢查瀏覽器儲存 key 未見 token、password 或 auth 字樣。負向檢查：錯誤 Host 400、未登入管理員 API 401、錯誤 Origin 403；偽造雲端身分標頭被代理覆寫後 health 200。未驗證完整文章功能或正式維運流程。

`./check.sh` 型別檢查、27 項單元測試和建置通過，因未提供指定的本機整合環境而未輸出 `GATE: PASS`。本次雲端瀏覽器流程不替代完整 gate。

同日獨立唯讀審查指出代理未限制註冊端點及跨來源寫入、驗證工具重跑會重設帳號，以及原登出檢查只能證明 Cookie 已清除。已限制代理僅轉發此次登入測試所需端點，對寫入要求精確 Origin，驗證工具增加明確重設保護，並在記憶體重放登出前 Cookie／CSRF：refresh 回應 401。修正後瀏覽器登入、重整、登出重新通過；跨來源登入 403，註冊端點 404。未將此本機測試代理作為正式服務實作。

獨立審查者對修正進行唯讀複查，未發現新的明顯阻擋問題；未自行重跑瀏覽器或雲端測試。互動式密碼設定工具已確認到達正確資料庫及帳號的確認提示，以 NO 取消；未代替使用者設定密碼。

## 2026-12-06：Cloudflare Pages 隔離前端進行中

依使用者指定建立獨立 Cloudflare Pages 專案 `james-admin-stage-eed8dcf1`，部署現有 Vue 建置，`/login` 實測 200；目前 `/api` 測試 Function 刻意回應 503，尚不能登入。既有 `james-nest` 專案與正式網域未變動。先前建立的同名獨立 Worker 已停用 `workers.dev`，測試其舊網址為 404，預計僅用於 Pages service binding；沒有與 Pages 正式連線。已建立僅有測試 Cloud Run `run.invoker` 權限的專用服務帳號，未建立或輸出任何 Google 服務帳號私鑰。

使用者不啟用要求付款方式與條款的 Cloudflare Zero Trust，選擇線上測試使用後台帳密；登入頁將可公開存取。測試代理設計加入 API 與登入速率限制、Origin 和路由限制；獨立唯讀審查指出近似限流不等於全域嚴格防暴力登入，也指出服務帳號長期金鑰外洩風險。建立並輸出服務帳號私鑰至 Cloudflare Secret 的操作遭自動審查拒絕，原因為使用者尚未明確授權該敏感憑證轉移，且可能有短期或聯邦身分替代；未繞過、尚未找到經確認可用的免金鑰身分來源。API 串接、最終代理複查及線上登入／重整／登出均未完成。

`./check.sh` 的型別檢查、27 項單元測試與建置通過，未提供指定整合環境而未輸出 `GATE: PASS`。本次 Pages 登入頁與 API 阻擋僅以 HTTP 狀態檢查，未視為完整線上驗收。

## 2026-12-06：Pages 與私有 Cloud Run 線上登入驗證

使用者明確授權以 Worker Secret 保存 Google 服務帳號金鑰，並要求可長期維護的方案；為隔離專案的專用 `pages-invoker` 建立使用者管理金鑰，安全寫入 Worker Secret 後刪除本機臨時檔。此服務帳號僅獲測試 Cloud Run 服務的 `roles/run.invoker`；Worker 無公開路由。Pages 同網域 `/api` 透過 service binding 呼叫 Worker，Worker 以 Google 短期 ID token 呼叫私有 Cloud Run，應用 Authorization、Cookie、Origin 與 CSRF 交由 Go 驗證。隔離服務 Origin 調整為 Pages 測試站。

可版本管理的代理、Pages Function、環境設定、Vitest 測試與金鑰輪替文件位於 `deploy/cloudflare/`；既有未提交工作保留。以既有註冊與角色管理邏輯建立隨機隔離帳號，未寄送郵件或改動原測試帳號密碼；線上 Chromium 實測登入 200、admin 200、Cookie 安全屬性、重新整理後 CSRF／refresh 200、登出 204、舊 Cookie／CSRF 重放 refresh 401，完成後將隨機帳號降為 member 並移除 allowlist。另實測匿名 admin／CSRF 401、錯誤 Origin 403、註冊端點 404、直接訪問 Cloud Run 403；連續錯誤登入觸發 429。檢查瀏覽器儲存 key 未見 token、password 或 auth 字樣，未逐項驗證所有儲存值。

獨立審查提出並修復測試收集衝突，複查 31 項單元測試通過；代理文章路由測試使用 mock，上線文章流程未驗證。`./check.sh` 的型別、31 項單元測試及 build 通過，因缺少指定整合環境未輸出 `GATE: PASS`。公開登入的 Cloudflare 限流為各節點近似值而非全域帳號防護；正式上線前仍需後端帳號級防護、備份還原與金鑰定期輪替及復原演練，不能視為正式環境驗收完成。

使用者回報已自行設定 `admin-cloud@example.test` 的密碼，並在線上 Pages 測試站成功登入、重新整理及登出。此為使用者操作回報；不代表完整 gate 或正式環境驗收通過。

## 2026-12-06：Cloud Build 儲存費用調整

使用者要求盡量利用 Cloud Storage 免費額度，已在隔離專案建立 `us-central1` Standard 建置來源儲存桶 `james-admin-isolated-test-build-us-central1`，啟用統一儲存桶權限及公開存取防護，保留七天軟刪除。建立低流量的真實 Cloud Build 測試，確認使用新桶作為來源、`asia-southeast1` 建置、僅寫入 Cloud Logging，結果 SUCCESS；未部署或更改 Cloud Run。新增 `deploy/gcp/` 隔離建置流程，固定測試專案與核對過的後端提交，從 Git archive 複本建置並排除未提交內容；以替身 gcloud 驗證來源封存與參數，未執行完整後端映像建置。原兩個多區域建置來源與日誌桶保留，可能繼續產生少量儲存費；只有透過新腳本執行的建置會套用新來源桶與日誌設定，其他建置入口未變更。

獨立唯讀審查指出 archive 管線失敗處理及浮動基底映像風險，修正為獨立檢查每步並固定先前成功建置使用的兩個基底映像 digest；複查未發現新的明顯阻擋問題，未獨立重跑雲端 build。新桶在適用地區及未超過共用額度等條件下可使用免費額度；跨區讀取、Cloud Logging、建置或其他資源仍可能計費，不保證零費用。`./check.sh` 的型別、31 項單元測試及建置通過，缺少指定整合環境，未輸出 `GATE: PASS`。

## 2026-12-06：舊 Cloud Build 多區域儲存桶清理

依使用者要求檢查隔離專案的兩個舊多區域儲存桶。來源桶包含兩個測試建置來源封存；日誌桶包含已完成測試建置的完整日誌及過程片段，共 28 個版本。現行測試 Cloud Run 使用 Artifact Registry 映像，已確認 global 與 asia-southeast1 沒有建置觸發器；舊建置歷史仍引用原始位置。將全部 30 個物件複製到 us-central1 新桶的 `legacy/source/` 與 `legacy/logs/`，逐項比對大小和 CRC32C 相符後，刪除兩個原桶及其版本。舊 Cloud Build 紀錄的原始連結不會自動改指備份。

清理後，隔離專案的啟用中儲存桶清單僅有新 us-central1 桶；兩個原桶仍列於軟刪除清單，刪除前保留設定為七天，期間可能仍產生少量儲存費，未變更軟刪除保護。清理後 Pages 登入頁回應 200、未登入的 CSRF 回應 401；未重新執行帶密碼的登入流程或完整 gate。未使用 `deploy/gcp/build-isolated.sh` 的未來建置可能再次建立預設多區域桶。

## 2026-12-06：隔離建置入口

確認隔離 Google Cloud 專案的 global 與 asia-southeast1 目前沒有 Cloud Build triggers，也無 asia-southeast1 repository connection；專案內唯一已辨識的後端 Cloud Build 入口為 `deploy/gcp/build-isolated.sh`。新增 `npm run build:backend:isolated -- <backend-worktree>` 作為該入口，沿用固定的 us-central1 來源儲存桶、asia-southeast1 建置與 Cloud Logging only；以替身 CLI 驗證 npm 入口及建置參數，未重新送出真實映像建置。腳本仍限制先前核對的後端提交，後續提交需更新並重新驗證。

Google Cloud CLI 未提供可在專案層級全域指定所有建置來源桶的設定；直接呼叫不同的 `gcloud builds submit`、Console、API 或未來新觸發器，仍可繞過此入口並重新建立預設桶。未改動其他專案、全域 CLI 設定或正式服務。`./check.sh` 的型別、31 項測試及建置通過，缺少指定整合環境，完整 gate 未通過。

## Obsidian 雲端部署文件草稿

依使用者要求完成 Workers、Pages、Cloud Run 與 Neon 四篇初學者草稿，暫存於 `work/obsidian-cloud-drafts/`；內容依現有隔離測試設定及各平台官方文件撰寫。Obsidian Vault 的 AGENTS.md 要求寫入前展示完整內容與目標並取得明確批准，目前已提出寫入提案，尚未寫入 Vault。本次未部署或變更雲端資源，也未執行完整 gate。

使用者已批准上述寫入提案；四篇草稿已寫入 Obsidian Vault 的 `學習筆記/雲端部署/` 新資料夾，並以原稿逐檔比對一致。未執行雲端部署或完整 gate。

## 2026-12-06：測試工具清理

依使用者要求移除本機測試帳號設定工具 `scripts/local-test-account.mjs`。既有 Markdown 惡意輸入測試及完整 gate 暫時保留；Cloudflare 代理與 `work/` 中的隔離資料、未追蹤備份和草稿之清理範圍待確認。未變更雲端資源或部署，未執行完整 gate。

## 2026-12-07：單一 Worker 部署準備

依使用者要求準備以一個 Cloudflare Worker 提供 Vue 靜態資產及既有私有 Cloud Run API 代理；新增根目錄 Wrangler 設定與入口，保留原先未提交的 Pages 與代理工作。API 路徑優先進代理，其餘由靜態資產處理；新增入口路由測試。設定暫時沿用既有 Cloud Run 與服務帳號識別值，正式 Origin 未確認，以無效值阻止 API 使用；新 Worker 尚未配置秘密、部署或連接 Git。既有測試專案資源名稱並未改名，不能據此視為完成正式維運驗收。

`./check.sh` 的型別、33 項單元測試和建置通過，缺少指定隔離整合環境，未輸出 `GATE: PASS`；`npm run format:check` 通過。尚未以 Wrangler dry run 或實際 Worker／瀏覽器驗證，也未執行獨立安全審查。登入限流、備份還原及金鑰輪替等既有正式使用缺口仍待處理。

## 2026-12-07：正式後台網域設定

使用者指定 `admin.jamespig.com`。根目錄 Worker 設定已指定該 Custom Domain 和精確 Origin，停用 workers.dev 與 preview URL，並使用獨立限流 namespace；安裝 Wrangler 作為開發依賴。Wrangler dry run 完成打包與綁定檢查（沙箱阻止寫入使用者目錄的 Wrangler 日誌），但尚未部署。Cloudflare 現有 OAuth 權限缺少 zone 與 Workers routes；新 Worker 的 Google 服務帳號 Secret 未配置，Go 的 Origin 仍需調整，且尚未確認 DNS 狀態。未變更 DNS、Cloud Run 或雲端資料。

本次 `./check.sh` 型別、33 項測試及 build 通過，缺少隔離整合環境而未輸出 `GATE: PASS`；格式檢查通過。未進行正式瀏覽器登入測試或獨立安全審查；既有帳號級防暴力登入、備份還原與密鑰輪替驗證缺口仍存在。

## 2026-12-07：Cloudflare 授權與網域切換盤點

使用者完成 Wrangler 登入；已確認新增 Workers、routes、zone 與憑證相關權限。`admin.jamespig.com` 已有 Cloudflare 網站回應 HTTP 200；目前 Cloud Run 的 `ADMIN_ORIGIN` 仍是原 Pages 網域。直接切換網域及 Origin 會影響現有服務，且單一 Worker 仍缺獨立 Secret，尚未驗證新網域完整認證流程。Cloud Run 服務帳號已有一把使用者管理金鑰，未建立或讀出新金鑰。確認本機另有隔離資料庫容器，但未確認其資料庫用途與驗收狀態，未使用正式資料執行測試。

本次未部署、改 DNS、變更後端或雲端資料；完整 gate 未重跑，正式認證、授權與資料保護驗收尚未完成。既有後端帳號級防暴力登入及備份還原缺口仍在。

## 2026-12-07：正式 Cloud Run 與 Worker

依使用者授權建立 Google Cloud 專案 `james-admin-production`、Neon 獨立正式專案 `billowing-mode-10495833`（Singapore、PostgreSQL 17），並連結既有計費帳戶；雲端使用可能產生費用。正式專案設定新台幣 1 元月預算通知，實際及預估費用設低門檻；通知不是支出上限。正式 Neon 使用 direct 連線完成 migration 至版本 5；API 使用 pooled 連線。首次 migration 因連線池不相容而中止，改用直連後成功。

後端提交 `21aa1bbdbe0b4a516fdcf02c6bb3b9dab1dabf76` 建置映像，Cloud Run `james-api` 使用獨立 runtime 身分、固定 Secret 版本、私有 IAM、最低 0／最高 1 個 instance；僅專用 `admin-invoker` 有服務層級呼叫權限。Worker 的專用 Google 金鑰依使用者同意存於 Cloudflare Secret，臨時檔已移除。Worker 已部署到 `admin.jamespig.com`，版本 `4adee0e2-ecbd-4357-bd78-0745a0553d30`。匿名 Cloud Run health 403；正式登入頁 200、未登入 CSRF 與管理文章 API 401、錯誤 Origin 登入 403。Worker dry run 和前端 build 通過；未執行完整 gate 或帶管理員帳密的登入、重整、登出驗收。正式管理員尚待初始化；帳號級登入防護、備份還原與金鑰輪替演練仍待完成。

建置過程中第一次上傳了不完整來源而失敗；第二次上傳核對的來源後建置成功。保留相關雲端建置紀錄，不代表兩次都成功。

## 2026-12-07：正式管理員初始化

使用者回報已於互動終端完成首位正式管理員設定；唯讀查詢確認正式資料庫有 1 位 admin，暫時資料庫連線檔已移除。登入頁回應 200、未登入 CSRF 回應 401。使用者的實際登入、重整及登出流程尚待確認，不將管理員數量視為完整登入驗證。

使用者回報正式後台已成功登入、重新整理、登出並執行後台操作；這是使用者的實際操作回報，並非完整 gate、備份還原或金鑰輪替驗收。

## 2026-12-07：Git push 自動部署

依使用者要求，前端新增 GitHub Actions，在 main 推送時檢查格式、型別、單元測試與 build，再部署 Cloudflare Worker；移除舊隔離 Pages、專用 Worker 設定和隔離 Cloud Build 腳本，保留代理及其單元測試。後端正式 `jam-12-articles-api` 分支新增 GitHub Actions 與正式 Dockerfile，Go 完整 gate 通過後以受限 Workload Identity 建置並部署 Cloud Run，migration 不自動執行。本機後端完整 gate 已輸出 `GATE: PASS`。前端格式、型別、33 項單元測試及 build 通過；缺少隔離整合環境，完整 `./check.sh` 未通過，不代表完整 gate 通過。實際 GitHub 部署狀態以 Actions 為準。

## 2026-12-10：work 與 scripts 盤點

依使用者詢問檢查資料夾用途及專案引用。`scripts/` 供完整檢查、瀏覽器整合測試及格式檢查使用；`work/` 為未納入 Git 的本機快取、舊備份、隔離部署測試和文件草稿。此次僅盤點，未刪除檔案或執行完整 gate。

## 2026-12-14：登入頁背景

登入頁加入使用指定 SVG 的 45 度重複背景，表單保留不透明底色；認證、授權、資料保護、Markdown 與併發邏輯未變。圖片網址回應 200；格式檢查、型別檢查、33 項測試及建置通過。`./check.sh` 因缺少隔離整合測試環境未輸出 `GATE: PASS`；未進行桌機或窄螢幕視覺驗證，亦未部署。

使用者反映背景不可見；檢查 SVG 發現為黑色線條，故改用 Tailwind 建立背景層並反轉圖案顏色。格式、型別、33 項測試及建置通過；完整 gate 仍缺隔離整合環境。瀏覽器預覽工具無法連線，未完成實際視覺驗證；未部署。

使用者忘記 localhost 帳號密碼；已確認本機代理指向 127.0.0.1:8080，後端提供互動式管理員密碼復原工具。由於有多個本機資料庫，尚未確認 API 實際使用的資料庫或帳號，未執行重設。

後續確認該本機 API 的資料庫目標為 127.0.0.1:54641 的 admin_test，並準備暫存互動啟動腳本，讓使用者自行確認目標與輸入新密碼。尚未執行密碼重設；工具僅能復原已啟用且已有密碼的管理員。

使用者回報互動復原提示目標不符合條件；唯讀查詢確認 admin_test 沒有指定 Email，現有三個管理員均為啟用且具密碼憑證的 example.test 測試帳號。未修改帳號或密碼。

## 2026-12-15：後台 Header

參照 james-nest 的置中 Logo、半透明頂列與紫色按鈕，使用 RouterLink 與 Nuxt UI Button 建立後台 Header，手機版保留登出按鈕；登入頁不顯示登出。登出沿用既有認證與快取清除流程，修正現有搬遷後匯入路徑和檔名大小寫。新增 Header 連結與事件測試；格式、型別、34 項單元測試及建置通過。`./check.sh` 因未提供隔離整合環境而未輸出 `GATE: PASS`；未做瀏覽器桌機／手機視覺驗證、實際登出端到端驗證或獨立安全審查，未部署。認證、授權、資料保護契約未變；Markdown 與併發未修改。

依使用者要求，手機版登出按鈕改顯示 Lucide log-out 圖示，桌機保留文字，並提供無障礙名稱；圖示納入本機 icon bundle。格式、型別、34 項測試與建置通過；完整 gate 因缺少隔離整合環境未通過，未進行手機瀏覽器視覺驗證或部署。

使用者回報 Cloudflare 建置無法匯入 Login.vue；確認 Git 追蹤的是小寫 login.vue，而路由使用大寫。已統一路由匯入及本機檔名為 Git 的小寫形式；格式、型別、34 項測試與本機建置通過。`./check.sh` 缺少隔離整合環境，未輸出 `GATE: PASS`；尚未推送或重新執行 Cloudflare 建置。
