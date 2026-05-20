.
├── package-lock.json
├── package.json
├── readme.md
└── src
    ├── animes.js // 各種代碼生成動畫
    │   ├── bubblesort
    │   │   ├── bubblesort.js // 類語法
    │   │   └── config.js // 該動畫的配置參數，大小、數量、顏色等等
    │   └── galaxy
    │       ├── config.js
    │       └── galaxy.js // 類語法
    ├── cli.nodejs // 可配置，比如，可由server.nodejs的觸發函數從前端獲得要渲染哪一個animes.js/。
    ├── css
    │   └── styles.css
    ├── index.html
    ├── js
    │   ├── core
    │   │   ├── config.js
    │   │   ├── easing.js
    │   │   ├── engine.js
    │   │   ├── export.js
    │   │   ├── main.js
    │   │   ├── outro.js
    │   │   ├── random.js
    │   │   ├── timeline.js
    │   │   └── ui.js // 那麼這裡需要與後端通信，獲得animes.js/裡面的各個動畫。
    │   └── main.js
    └── server.nodejs

8 directories, 21 files



ChatGPT:
```
.
├── index.html
├── css
│   └── styles.css
├── js
│   ├── core
│   │   ├── config.js
│   │   ├── engine.js
│   │   ├── export.js
│   │   ├── timeline.js
│   │   ├── easing.js
│   │   ├── ui.js
│   │   ├── random.js
│   │   └── outro.js
│   │
│   ├── projects
│   │   └── galaxy
│   │       ├── galaxy.js
│   │       ├── background.js
│   │       ├── systems.js
│   │       ├── comets.js
│   │       ├── intro.js
│   │       └── render.js
│   │
│   └── main.js
```


