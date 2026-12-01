# Skill 套用紀錄（追溯整理）

日期：2026-11-24。這是針對已存在專案的流程補正；不將先前未執行的工作追認為已完成。

## DT-SDLC (`dt-sdlc`)

- **本次開始套用：** checkpoint 模式；建立 `project-state.yaml`、草擬 `project-brief.md`，並記錄決策與未決事項。
- **尚未通過：** Empathize/Define 的證據仍只來自專案擁有者描述；DT handoff 未核准。需求、設計、驗證、發行與最終接受等後續 gate 均 pending。
- **下一步：** 由使用者審閱 brief/MVP；核准後逐階段完成玩法比較、需求基線、設計、追溯與發行紀錄。

## Game Design (`game-design`)

- **本次開始套用：** 先完成教育 reward-function priority interview；使用者選定 Balanced `L/E/M/A = 40/20/15/25`。
- **尚未完成：** 6–10 個真正不同的玩法候選、blind review、G/R/D 與 `R_edu` 計分、淘汰原因、前三名人選決策，以及之後同場景的三種視覺方向。
- **限制：** 使用者目前明確要求先不要製作圖片；遵照此要求，視覺圖及正式 Blender 美術均未開始。尚無兒童或教師 playtest，不能宣稱遊戲有效或好玩。

## Blender skills

- **名稱對照：** 可用技能中沒有名為 `blender-skills` 的單一技能。相關技能包括 `blender-toolkit`、`blender-product-polish`、`blender-threejs-export` 等。
- **既有資產：** 曾以 Blender 原生 Python 產生 `blender/blue_hole_scene.blend` 和 `assets/little_diver.glb`。這代表使用了 Blender 軟體，不代表依照 Blender Toolkit skill 工作流程完成。
- **阻礙／缺口：** `blender-toolkit` 文件要求檢查的安裝設定檔未找到。現有模型沒有骨架或動畫，GLB 尚未整合到網頁。正式建模與動畫等待玩法及視覺方向決策；若要求 Toolkit WebSocket 工作流，需先補齊其安裝／設定前置條件。

## 總狀態

三組流程目前都不是完成狀態。DT-SDLC 和 Game Design 已開始補正並留下可查核資料；Blender 資產目前只算初步產物。不可把待核准、待試玩或靜態模型稱作正式完成。
