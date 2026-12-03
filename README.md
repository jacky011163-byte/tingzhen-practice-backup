# 森林魔法學院

孩子備考私中入學考（2027-03-16）的國、英、數練習網站。

- 網站：https://jacky011163-byte.github.io/tingzhen-practice-backup/ （GitHub Pages，由 main 根目錄部署）
- 負責人：Claude（規劃、出題、題目池、網站修改）。**所有指令見 [CLAUDE.md](CLAUDE.md)。**
- 發布方式：改動開 PR，家長說「發布」才合併。

## 內容
| 科目 | 題目來源 |
|---|---|
| 英文 | `practice-pool-data.js`（文法、單字、閱讀） |
| 國文 | `practice-pool-data.js`（語文、篇章）與 `chinese-*.js` |
| 數學 | `math-daily-data.js`（每日 5 題） |

## 隱私
作答紀錄由 `auto-sync.js` 回傳到家長的私人倉庫，不放進本倉庫。換電腦時在網站「存檔與紀錄」匯出／匯入完整存檔。

## 歷史
網站最早由其他工具產生（Codex 專案 commit `4fe80b1`）。2026-12-02 起全部由 Claude 接手維護；舊資料中的 `verify.gpt` 欄位僅為相容保留。
