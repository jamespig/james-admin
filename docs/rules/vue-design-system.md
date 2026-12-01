# Vue 與設計系統規則

適用於本專案 Vue 元件、版型、互動與樣式的新增或修改；既有安全、需求與驗收規則優先。先盤點現有 UI 與 `src/style.css`，以實際需求漸進整理，使用已安裝的 Nuxt UI 與 Tailwind CSS，不預設重做整站。

## Vue

- 使用現有 Vue 3、TypeScript 與 Composition API。涉及 Vue 實作或重構時，先讀取 `skills/vue-best-practices/SKILL.md` 與其中指定的核心參考資料；依任務選讀其他參考。
- 依行為和狀態所有權劃分元件與 composable，使用明確、型別化的 props 和 events。讓表單未儲存內容、認證生命週期及 revision 衝突行為維持原有合約。
- 不把不可信內容直接交給 `v-html`；Markdown 預覽必須沿用安全淨化與惡意輸入測試。

## 設計系統

- 先辨識重複的顏色、間距、字體與互動，再逐步建立具語意的 CSS custom properties 與共用元件；新值要有明確用途，避免為單一畫面提前建立龐大抽象。
- 元件需描述用途、輸入與事件、變體及正常、載入、停用、錯誤和焦點狀態（僅列適用項目）。狀態不得只靠顏色傳達。
- 優先使用原生語意元素與 label；互動可用鍵盤操作，有可見焦點，錯誤能被理解且與欄位關聯。需要自訂複雜元件時依 [WAI-ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/) 選用適當模式。
- 驗證桌機與窄螢幕的實際操作、縮放、文字溢出及可讀性；適用時檢查色彩對比與 reduced motion。自動化結果不能取代必要的手動與輔助技術驗證。
- 變更前後確認載入、空、錯誤與成功狀態，並以行為測試保護關鍵流程；驗證限制應記入 `STATE.md`。

參考：[Vue 官方風格指南](https://vuejs.org/style-guide/)、[WAI-ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/)。這些規則是工作指引，不代表現有畫面已符合所有要求。

- Nuxt UI 工作讀取 `skills/nuxt-ui/SKILL.md`，按任務選讀參考並使用官方 MCP 查詢元件 API。保持 Vue／Vite 架構；目前不啟用深色模式切換。
