// 棋盘行列数（标准五子棋 15×15）
export const BOARD_SIZE = 15;

// 棋子状态常量
export const EMPTY = 0;  // 空位
export const BLACK = 1;  // 黑棋（先手）
export const WHITE = 2;  // 白棋（后手）

// 玩家显示名称
export const PLAYER_NAMES = {
  [BLACK]: '黑棋',
  [WHITE]: '白棋',
};

// 四个检测方向 [行偏移, 列偏移]
// 水平、垂直、主对角线(↘)、副对角线(↙)
export const DIRECTIONS = [
  [0, 1],   // 水平 →
  [1, 0],   // 垂直 ↓
  [1, 1],   // 主对角线 ↘
  [1, -1],  // 副对角线 ↙
];

// Canvas 绘制常量（像素）
export const CELL_SIZE = 36;       // 每格像素大小
export const PADDING = 30;         // 棋盘四周留白
export const PIECE_RADIUS = 15;    // 棋子半径
export const LINE_WIDTH = 1.5;     // 网格线宽度
// Canvas 总尺寸 = 线间距总长 + 两侧留白
export const CANVAS_SIZE = CELL_SIZE * (BOARD_SIZE - 1) + PADDING * 2;

// 星位坐标（天元 + 四个小目）
export const STAR_POINTS = [
  [3, 3], [3, 7], [3, 11],
  [7, 3], [7, 7], [7, 11],
  [11, 3], [11, 7], [11, 11],
];

// 获胜所需连子数
export const WIN_COUNT = 5;
