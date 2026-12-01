# James 文章後台

目前已依使用者要求重設為空白 Vue 3 SPA 入口，登入及文章畫面待手工建立；以下既有端到端流程在畫面恢復前不會通過。API 模組位於 `src/services/api/`，Vue Router 與 TanStack Query 已註冊。

Vue 3 SPA，依 JAM-12 後端工作樹的 `api/openapi.yaml` 實作。本機專案位置為 `/Users/jamespig/Project Repositories/james-admin`；遠端 repository、正式代理與部署設定未定。

## 本機開發

先在後端工作目錄啟動專用 PostgreSQL 與 Go API，設定 `ADMIN_ORIGIN=http://localhost:5173`。後端在 `127.0.0.1:8080`，Vue 開發伺服器將同來源 `/api` 代理到後端：

```sh
npm ci
npm run dev
```

重建認證畫面時，瀏覽器登入用的 refresh cookie 由 Go 設定為 Secure、HttpOnly、SameSite=Strict；access token 僅留在頁面記憶體。認證模組的恢復流程會在 Web Locks 鎖內讀取目前 Cookie 的 CSRF 並續期；目前尚未接到畫面生命週期。缺少 Web Locks 時停用自動續期並提示重新登入。

## 完整檢查

`./check.sh` 依序跑型別、單元測試、build、後端 auth／articles 隨機 schema 整合測試、桌機／窄螢幕模擬 API 瀏覽器測試，以及真實 Go API 與隨機 schema 的瀏覽器生命週期。必須設定 `RUN_INTEGRATION=1`、指向提交 `21aa1bbdbe0b4a516fdcf02c6bb3b9dab1dabf76` 的 `BURROW_PATH`，以及本機、名稱以 `_test` 結尾的專用 `TEST_DATABASE_URL`；缺項或失敗不會印 `GATE: PASS`。

```sh
RUN_INTEGRATION=1 BURROW_PATH='/path/to/jam-12-articles-api/worktree' TEST_DATABASE_URL='[local test database URL]' ./check.sh
```

測試建立隨機 schema 並在完成後刪除。真實瀏覽器流程包含登入、重整恢復、登出、草稿、欄位錯誤、發布、修改但不公開、取消發布及重新發布。模擬 API 瀏覽器流程另檢查 revision 衝突與未儲存內容提醒。公開 Nuxt 呈現、正式代理及線上部署須在後續整合確認。

## 開發與整理流程

從 [開發 harness](docs/HARNESS.md) 開始：其中列出專案地圖、工作步驟、驗收證據與漸進整理順序。需求和目前狀態分別見 [CONTEXT.md](CONTEXT.md) 與 [STATE.md](STATE.md)。

## UI 與格式化

本專案使用 Nuxt UI 的 Vue／Vite 整合與 Tailwind CSS，色彩模式切換目前停用。UI 元件使用 `UApp` 提供的全域設定；新增畫面仍由開發者自行規劃。

```sh
npm run format       # 格式化專案文件、程式及 Go 輔助檔
npm run format:check # 檢查格式
```

初次 checkout 後執行 `git config core.hooksPath .githooks` 啟用推送前格式檢查。推送前先格式化、審閱並提交變更；hook 只檢查工作目錄，不能保證待推送提交已包含所有格式化變更。外部 skill 快照及套件鎖定檔不由 Prettier 改寫。
