# 正式後台部署

`admin.jamespig.com` 使用同一個 Cloudflare Worker 提供 Vue 靜態檔及 `/api` 代理。`wrangler.jsonc` 是正式設定；代理只允許既定路徑、檢查 Origin、限制請求大小與速率，並以專用服務身分呼叫私有 Cloud Run。應用程式的 Authorization、Cookie、CSRF 及角色授權由 Go 後端處理。

推送 `main` 後，GitHub Actions 會安裝鎖定依賴、執行格式、型別、單元測試和建置，再使用 Wrangler 部署。GitHub repository 需要 `CLOUDFLARE_API_TOKEN` secret 和 `CLOUDFLARE_ACCOUNT_ID` variable。手動部署前應檢查變更、執行 `npm run build` 與 `npx wrangler deploy --dry-run`。

Google 服務帳號金鑰保存在 Worker 的 `GCP_SERVICE_ACCOUNT` secret，不放入設定、Git、日誌或瀏覽器。輪替時安全寫入受限的新金鑰、驗證連線後停用舊金鑰。Cloudflare 限流是各地點近似計數，不能取代帳號級防暴力登入防護。資料庫 migration 不由部署自動執行。
