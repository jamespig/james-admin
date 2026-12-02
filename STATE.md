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
