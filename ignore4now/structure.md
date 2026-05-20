solar-galaxy/
├── src/
│   ├── core/
│   │    ├── render.js          # 核心渲染邏輯（雙端共用）
│   │    └── engine.js          # 協調層（browser ↔ node）
│   │
│   ├── browser/
│   │    ├── index.html         # 入口
│   │    └── app.js             # runtime
│   │
│   ├── server/
│   │    ├── index.js           # 原生 HTTP server
│   │    └── render.js          # node-canvas + ffmpeg
│
├── frames/                     # node輸出臨時幀
├── output/                     # 最終影片
├── package.json
