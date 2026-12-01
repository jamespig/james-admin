# Vue 管理後台工作指引

開始前讀取 CONTEXT.md、STATE.md、Linear 指定工單、後端 OpenAPI 及 Git 狀態。以 CONTEXT.md 指向的需求規格與使用者最新指令為準。原本未提交的 Go 與 Nuxt 工作一律保留；Vue 在此獨立工作目錄實作，不將內容寫到正式 repo 或修改現有部署。

Vue SPA 使用同網域 /api 代理對接 Go；不要引入 Nuxt 作為後台。禁止將密碼、token、憑證、完整驗證連結、資料庫 URL 寫進 Git、日誌、測試輸出或任務紀錄。access token 不存持久化瀏覽器儲存。後端按既有 Cookie、Origin、CSRF、revision 合約；不要繞過 Go 角色檢查。Markdown 必須有安全淨化與惡意輸入測試。

每項工作先定目標、範圍與可驗收行為；在隔離資料庫與測試帳號驗證，維持測試可重複。./check.sh 是唯一完整檢查入口；只有輸出 GATE: PASS 才能聲稱完整 gate 通過；缺少依賴或驗收環境時 fail closed 並回報未驗證範圍。實作完成時按認證、授權、資料保護、Markdown 和併發檢查，適用時安排獨立審查；不得將自評標為獨立審查。

結束時更新 STATE.md，必要共享決策和實測結果更新 Linear。避免虛構證據。不要自動部署正式服務、變更真實資料或寄送郵件；正式外部動作依使用者具體授權進行。

Vue 實作、重構或審查時，讀取本專案 `skills/vue-best-practices/SKILL.md` 並依其指引選讀參考資料；介面與樣式工作讀取 `docs/rules/vue-design-system.md`。上述指引以本檔安全約束、既有需求及使用者最新指令為優先。

Vue、TypeScript、樣式或測試的實作與重構，先讀取 `docs/rules/feature-architecture.md`，依功能和責任漸進劃分；遵守依賴方向、狀態所有權與安全驗收，不為符合目錄樹而一次重寫。

推送前必須先執行 `npm run format` 並通過 `npm run format:check`；若格式化產生變更，應先檢視並納入預計推送的提交。Git pre-push hook 僅檢查、不自動改寫；新工作目錄需執行 `git config core.hooksPath .githooks` 啟用。

使用 Nuxt UI 元件、主題或版型時，讀取 `skills/nuxt-ui/SKILL.md` 並依需求選讀參考；優先使用已設定的官方 Nuxt UI MCP 查詢元件 API。本專案使用 Vue／Vite，未啟用色彩模式切換。
