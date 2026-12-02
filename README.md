# 小小夢魔・藍洞大冒險

給小學生玩的繁體中文生活理財教育冒險。主遊戲是純 HTML、CSS、JavaScript，無需建置工具或後端，可直接部署在 GitHub Pages 或 Netlify。

## 本機預覽

直接以瀏覽器開啟 `index.html`，或在此資料夾執行 `python -m http.server 8000`，再開啟 `http://localhost:8000`。進度儲存在瀏覽器的 localStorage。

## 遊戲內容

- 第一關「海底小市集」：分辨需要與想要、練習先存再花，以及安排短期目標。
- 第二關「珊瑚投資站」：認識分散風險、投資不保證獲利，以及和可信任的大人討論。
- 每關 3 個情境選擇題，答對至少 2 題取得鑰匙。回答後顯示說明；關卡結束顯示分數、最高分及學習成果。
- 首次進入時可做 3 題出發前檢查；完成兩關後有 3 題新情境結尾檢查，按「需要與想要、儲蓄與規劃、投資風險」分開比較。
- 遊戲記錄各題首次作答，不以重玩後的最高分取代；珍珠／關卡分數與學習檢查分開呈現。
- 結尾可下載不含姓名的 JSON 摘要。所有進度只存在目前瀏覽器的 localStorage；沒有跨裝置同步或伺服器分析。
- 起點及結尾每項各只有一道題，結果僅供本次快速參考，不能作為精熟判定或遊戲成效證明；若需確認記憶維持，請隔一段時間以新情境再評量。
- 首頁主角使用 Blender 主角套件產生的低多邊形潛水員 GLB；角色包含骨架，以及待機、游泳、收集三種動畫。可拖曳旋轉角色並切換動作，若 3D 模型載入失敗會顯示原有 CSS 潛水員。

## GitHub Pages

將此資料夾內容推送到 GitHub，於 Repository 的 **Settings → Pages → Deploy from a branch** 選擇部署分支與根目錄即可。

## Netlify

將 GitHub Repository 連至 Netlify，Build command 留空，Publish directory 設為 `.`。

## Godot 與 Blender

`godot/` 包含可在 Godot 4.7 開啟的原生遊戲專案。`blender/` 包含原始場景與 P1 主角套件產生器；首頁使用 `assets/characters/game2_diver_p1.glb`，Blender 專案位於 `blender/game2_p1_export/`。要重新產生 P1 主角，從 `blender/` 目錄執行 `blender -b --python create_game2_diver_p1.py`。舊場景腳本 `blender/create_scene.py` 可產生原生場景和 `assets/little_diver.glb`。網頁透過 Google Hosted Libraries 載入 `<model-viewer>` 來顯示 GLB 與動畫，因此需要網路連線；不需要 Godot Web 執行環境。

美術以深海探索、明亮海底生態和微型冒險的原創視覺語彙設計；僅將使用者提供的遊戲頁面作為氛圍和探索題材參考，不包含其遊戲素材。
