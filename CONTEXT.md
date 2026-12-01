# Vue 文章後台：任務合約

已確認需求與驗收：Linear JAM-26（JAM-23 子工單），本地副本 /Users/jamespig/Documents/Codex/2026-11-30/users-jamespig-documents-codex-2026-11/outputs/vue-admin-scope.md；以使用者最新指令和 Linear 為準。原始總需求 JAM-20、JAM-23，登入 JAM-17、refresh JAM-12；後端 OpenAPI：/Users/jamespig/Documents/Codex/2026-11-30/users-jamespig-documents-codex-2026-11/work/james-burrow-delivery/api/openapi.yaml，GitHub 分支 jam-12-articles-api、HEAD 21aa1bbdbe0b4a516fdcf02c6bb3b9dab1dabf76；基礎 JAM-13、JAM-11 尚未合併。

Goal：完成登入、文章列表、草稿編輯／即時安全預覽、發布及取消發布的 Vue SPA。Constraints：維護者原有未提交變更，不訪問正式資料；本機同網域代理及專用 PostgreSQL。驗收與邊界以需求文件為準。Done when：需求驗收與檢查入口通過，列出任何無法驗證的部分；不將未驗證部署或前台 Nuxt 整合聲稱完成。

使用者已確認第一版範圍；安裝與版本依專案需要決定並鎖定。不得因測試不通而放寬 gate 或忽略安全驗收。2026-12-01 使用者指定本機專案位置 /Users/jamespig/Project Repositories/james-admin；遠端 repository 與部署環境未定。
