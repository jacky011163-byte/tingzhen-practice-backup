# 森林魔法學院

- 主站（2026-12-01 起）：https://jacky011163-byte.github.io/tingzhen-practice-backup/ ，GitHub Pages 由 main 根目錄部署。
- 最早來源：Codex 專案 `work/unit32-exam-1129/site` 的 commit `4fe80b1` 的 `dist/`（未含雲端同步後端）。2026-12-02 起規劃、出題、題目池與網站修改都由 Claude 負責，改動一律開 PR，家長說「發布」才合併。
- 題目池：`practice-pool-data.js`（網站內建，開新回合時比本機新就自動套用）。題目要有 `verify.check`（發布前自我核對日期）才會出；舊題目池的 `verify.gpt` 仍相容。
- 作答紀錄由 `auto-sync.js` 自動回傳到家長的私人 repo，**不放進這個公開 repo**。換電腦時才需要在「存檔與紀錄」匯出／匯入完整存檔。
