# 需求追溯表（草案）

**狀態：** brief 尚待核准；實作證據是檔案存在性，不代表通過玩家驗證。依目前指示尚未新增或執行測試。

| Need | Requirement | Design / implementation evidence | Verification evidence | User acceptance | Status |
| --- | --- | --- | --- | --- | --- |
| N-001 小學生練習生活理財 | FR-001 內容涵蓋需要／想要、儲蓄與投資風險 | `game.js` 的兩組情境題與答後說明 | 未執行；需內容審查和合規試玩 | brief pending | partial |
| N-002 兩關探險流程 | FR-002 兩關各有互動、得分；通關取得鑰匙 | `index.html` 關卡卡片；`game.js` 題目、計分與解鎖 | 未執行；需逐關完成流程 | pending | implemented, unverified |
| N-003 顯示最終進步成果 | FR-003 全關完成時呈現跨關分數與能力摘要 | `game.js` `finish()` 成長紀錄分支 | 未執行；需完成兩關確認 | pending | implemented, unverified |
| N-007 分開呈現學習證據與遊戲分數 | FR-006 起點／結尾每個學習面向各一題；記錄遊戲首次作答；測驗不影響珍珠或鑰匙 | `game.js` assessment、firstTry、`renderLearningReport()` | 未執行；內容效度及兒童可讀性未驗證 | user requested; acceptance pending | implemented, unverified |
| N-004 網頁部署 | NFR-001 可由 GitHub Pages 靜態發布 | `index.html`、`style.css`、`game.js`；GitHub Pages source 設為 main 根目錄 | Pages API 狀態曾回報 built | owner acceptance pending | deployed, runtime spot-check pending |
| N-005 使用者選定視覺統一全案 | FR-004 依核准風格統一場景、角色與動畫 | 尚無核准風格；既有 CSS 主視覺與靜態 Blender 場景不一致 | 尚未驗證 | 必須由使用者選風格 | blocked by visual decision |
| N-006 Blender 3D 及動畫 | FR-005 Blender 角色與動畫可整合到網頁 | `blender/game2_p1_export/game2_diver_p1.blend`、`assets/characters/game2_diver_p1.glb`；首頁 `model-viewer` 支援旋轉及待機／游泳／收集切換 | Blender 產生器已執行；瀏覽器呈現尚未檢視 | 主角套件已指定；整體視覺方向仍待選 | implemented, browser review pending |

## 驗證待辦（尚未執行）

- V-001 手動逐關確認答題、分數、鑰匙和解鎖回饋。
- V-002 在桌面與行動版檢視文字、鍵盤操作、對比及 reduced-motion 行為。
- V-003 由教師／理財內容審查者確認概念說明和錯題提示。
- V-004 依有適當同意、匿名且不記錄個資的計畫進行小規模玩家測試；未取得適當條件前不收集兒童資料。
- V-005 確認最終 GLB 動畫在 GitHub Pages 網頁載入與播放。
- V-006 教育者審查三個學習面向題目是否代表目標概念；以新情境及延後檢查驗證，而非只依 app 的三題快速檢查。
