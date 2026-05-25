# Gomoku Game2 — 双人五子棋

纯前端双人五子棋游戏，基于原生 JavaScript + Canvas 实现，无需任何第三方依赖。

## 功能特性

- **15 × 15 标准棋盘**，Canvas 绘制，带木质纹理和渐变光泽棋子
- **双人本地对战**：黑棋先手、白棋后手，回合指示器实时显示
- **五连检测**：四个方向（水平/垂直/正对角线/反对角线）双向扫描
- **胜利 & 平局**：高亮获胜五子 + 弹窗提示；棋盘满 225 手无人获胜时判定平局
- **悔棋**：可连续撤销到第一步，胜利后悔棋自动恢复对局
- **倒计时器**：从第一步落子开始计时，格式 `MM:SS`，红色边框
- **高清屏适配**：支持 `devicePixelRatio` 缩放
- **安全加固**：CSP 内容安全策略、输入防御、API 封装

## 快速开始

```bash
# 进入项目目录
cd gomoku-game2

# 启动本地服务器（任选一种）
python -m http.server 3099
# 或
npx serve . -p 3099
```

浏览器访问 `http://localhost:3099/` 即可开始游戏。

## 项目结构

```
gomoku-game2/
├── index.html              # 页面入口，ES Module 加载
├── css/
│   └── style.css           # 页面样式（白色卡片主题）
├── js/
│   ├── constants.js        # 常量定义（棋盘尺寸、方向向量、Canvas 参数）
│   ├── board.js            # 棋盘数据模型（15×15 二维数组，落子/移除/判空/判满）
│   ├── game.js             # 游戏逻辑（回合管理、五连检测、平局、悔棋、计时）
│   ├── renderer.js         # Canvas 渲染引擎（棋盘、棋子、高亮、坐标转换）
│   └── main.js             # 应用入口（事件绑定、MVC 协调）
└── README.md               # 项目说明文档
```

## 架构设计

采用 **MVC 分层架构**，模块职责清晰：

```
用户交互 (Canvas 点击 / 按钮)
       │
       ▼
   main.js  ←── 控制器（事件绑定、UI 更新、流程协调）
       │
       ├──▶ game.js     ←── 模型层（Game + Board，纯逻辑无 DOM 依赖）
       │
       └──▶ renderer.js ←── 视图层（Canvas 绘制，坐标转换）
```

### 数据流

```
用户点击 Canvas
 → clientToBoard(clientX, clientY)  // CSS 像素 → 逻辑坐标
 → pixelToBoard(x, y)               // 逻辑坐标 → 棋盘行列
 → game.makeMove(row, col)          // 落子 + 胜负检测 + 回合切换
 → renderer.render(board)           // 重绘棋盘
 → updateUI()                       // 刷新回合指示器、计时器、按钮状态
```

### 五连检测算法

对落子点沿四个方向（0°/45°/90°/135°）双向遍历，任一方向连续同色棋子 ≥ 5 即获胜。时间复杂度 O(4 × BOARD_SIZE) = O(60)，对 15×15 棋盘完全可接受。

## 技术栈

- **语言**：原生 JavaScript（ES Module）
- **渲染**：HTML5 Canvas API
- **样式**：纯 CSS（Flexbox + 动画 + 响应式）
- **依赖**：零外部依赖

## 玩法规则

1. 黑棋先手，双方轮流在交叉点上落子
2. 先在横、竖、斜任一方向上连成五子者获胜
3. 棋盘全满无人获胜则为平局
4. 可随时悔棋（撤销上一步），胜利后悔棋恢复对局
5. 从第一步开始计时，结束时显示总用时

## 浏览器支持

所有现代浏览器（Chrome / Firefox / Safari / Edge），需支持 ES Module。

## 许可证

MIT
