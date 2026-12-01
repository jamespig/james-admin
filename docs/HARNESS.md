# 開發 harness

這份文件是後續整理與開發的操作地圖。需求以 [CONTEXT.md](../CONTEXT.md) 和 Linear JAM-26 為準；目前狀態與實測紀錄在 [STATE.md](../STATE.md)，執行安全邊界見 [AGENTS.md](../AGENTS.md)。文件不能取代實際測試結果。

## 一次工作的步驟

1. **定義工作**：讀取上述文件、相關工單與後端 OpenAPI，檢查工作樹；寫下目標、範圍、不處理事項與可觀察的驗收行為。沒有 Git 時明確記錄，勿假設可用 diff 還原。
2. **建立基線**：確認對應的測試與依賴；先執行適合本次變更的檢查，區分既有失敗、環境缺失與新問題。不要記錄憑證或資料庫 URL。
3. **小步修改**：按責任切分，維持對外 API、認證與文章行為；每一步先保留既有工作，再用相關檢查確認。行為變更需要對應的驗收測試。
4. **驗收**：執行 `./check.sh`；只有實際輸出 `GATE: PASS` 才算完整 gate 通過。缺少隔離環境時記錄未跑的部分與原因，不以局部測試替代。
5. **交接**：檢查認證、授權、資料保護、Markdown、併發的適用影響；分別記錄自查與獨立審查。更新 STATE，必要時同步 Linear，不含秘密。

## 專案地圖

| 路徑 | 責任 |
| --- | --- |
| `src/App.vue` | 初始化的 RouterView 入口；畫面待建立 |
| `src/services/api/` | Axios 共用層與按認證、文章分組的 API 和 Zod 資料契約 |
| `src/features/articles/markdown/markdown.ts` | Markdown 轉換與淨化 |
| `src/services/api/`、`src/features/articles/markdown/` 的 `*.test.ts` | 認證、文章 API 與 Markdown 單元測試 |
| `scripts/integration.mjs` | 完整整合流程協調 |
| `scripts/browser.mjs` | 模擬 API 的瀏覽器流程 |
| `scripts/live.mjs`、`scripts/hash.go` | 真實 Go API 與隔離資料庫的瀏覽器流程及測試帳號輔助 |
| `check.sh` | 唯一完整 gate 入口 |
| `work/`、`dist/`、`node_modules/` | 本機產物或依賴，並非需求來源 |

## 驗收與證據地圖

| 目標 | 現有檢查 | 仍需留意 |
| --- | --- | --- |
| 型別與可建置 | `check.sh`：typecheck、build | 局部執行不代表完整 gate |
| 認證與資料保護 | `src/api.test.ts`、後端整合、`scripts/live.mjs` | 真實多分頁瀏覽器矩陣尚未完成 |
| 管理授權、Origin、CSRF | API 單元與後端整合測試 | UI 不能取代 Go 授權；覆蓋範圍以實際測試為準 |
| 文章生命週期與草稿隔離 | `scripts/live.mjs` | 使用隔離資料庫及測試帳號 |
| 修訂衝突、未儲存提醒與窄螢幕 | `scripts/browser.mjs` | 模擬 API 結果不等同真實 API 瀏覽器矩陣 |
| Markdown 安全 | `src/features/articles/markdown/markdown.test.ts` | Nuxt 公開渲染的一致性尚待整合 |
| 安全審查 | 自動化測試與實作者自查 | 獨立審查尚未執行 |

## 漸進整理順序

1. **建立共同地圖與驗收流程**：本文件、README 導覽與狀態紀錄；驗收是能找到需求、程式責任、檢查及限制。
2. **建立可追蹤基線**：在使用者決定 repository 後建立版本控制基線，先檢查忽略規則與敏感資料；不自行提交、推送或納入本機產物。
3. **拆分畫面責任**：先以現有瀏覽器流程為保護，分別抽離登入、列表與編輯畫面；每次只搬一個責任並驗證既有行為。
4. **整理測試與環境**：逐項補足需求與測試的落差，尤其真實多分頁與可及性；隔離資料庫與 gate 的 fail-closed 條件維持不變。
5. **整合與審查**：安排獨立安全審查，後續確認 Nuxt 一致性與部署環境；正式外部動作需具體授權。

每個步驟開始前重新確認需求及基線；順序可依新證據調整，未執行的步驟不標為完成。

## Harness 的四個機制

| 機制 | 本專案的實際做法 | 觸發與限制 |
| --- | --- | --- |
| Rule | `AGENTS.md` 定義必須遵守的安全與工作規則；`CONTEXT.md` 與 JAM-26 定義需求 | 開始每項工作時讀取；文字規則本身不能保證自動執行 |
| Hook | `scripts/hooks/preflight.sh` 檢查必要文件、設定和依賴；由 `check.sh` 首先呼叫 | 每次執行 `./check.sh` 自動觸發；這是檢查入口內的 hook，並非 Git 或編輯器事件 hook，也不檢查文件內容正確性 |
| Skill | 依工作內容選用當前環境提供的 skill，先讀取其 `SKILL.md`；使用者明確指定時遵照該 skill | 按任務觸發；目前沒有為本專案建立專屬 skill，重複工作穩定後再評估，避免複製規則造成衝突 |
| Loop | 定義驗收 → 建立基線 → 小步修改 → 檢查 → 根據失敗修正 → 再檢查 → 更新狀態 | 每次工作反覆執行；環境缺失時停止宣稱完成並記錄阻礙，不以無限重試或跳過取代驗收 |

後續建立 repository 後，可評估版本控制事件的 hooks，明確記錄安裝與觸發方式，並以 `./check.sh` 為完整 gate；Git hook 可被繞過，不能當成唯一保障。專案目前沒有 Git repository，因此尚未安裝或宣稱有自動觸發的 Git hook。未來新增規則或檢查時，先說明要防止的具體失敗、觸發點、驗證方式和維護成本，再接入流程。

## Vue 與設計系統指引

Vue 工作依 `AGENTS.md` 載入專案內 [vue-best-practices skill](../skills/vue-best-practices/SKILL.md)；UI 工作另讀 [Vue 與設計系統規則](rules/vue-design-system.md)。Vue skill 為 vuejs-ai/skills 的 19.1.0 快照，來源及版本記於 skill 本身；手動更新前應先檢查變更與專案安全規則。設計系統目前採專案規則，尚未安裝外部設計系統 skill，也未聲稱既有介面符合所有規則。

功能責任、依賴方向、現況盤點及漸進搬遷驗收見 [feature-based 架構規範](rules/feature-architecture.md)；示意目錄不是已完成的重構。
