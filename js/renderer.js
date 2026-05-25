import {
  BOARD_SIZE, BLACK, WHITE, EMPTY,
  CELL_SIZE, PADDING, PIECE_RADIUS,
  CANVAS_SIZE, STAR_POINTS,
} from './constants.js';

/**
 * Canvas 渲染引擎 —— 绘制棋盘网格、棋子、高亮效果
 */
export class Renderer {
  /**
   * @param {HTMLCanvasElement} canvas
   */
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');

    // 高清屏适配：Canvas 实际像素 = CSS 尺寸 × devicePixelRatio
    const dpr = window.devicePixelRatio || 1;
    canvas.style.width = `${CANVAS_SIZE}px`;
    canvas.style.height = `${CANVAS_SIZE}px`;
    canvas.width = CANVAS_SIZE * dpr;
    canvas.height = CANVAS_SIZE * dpr;
    this.ctx.scale(dpr, dpr);
  }

  /**
   * 完整渲染一帧（清空 → 网格 → 棋子 → 标记）
   * @param {import('./board.js').Board} board
   * @param {Array<{row: number, col: number}>|null} winLine
   */
  render(board, winLine = null) {
    this.clear();
    this.drawBoard();
    this.drawAllPieces(board);
    // 高亮最后一步落子
    if (board.lastMove) {
      this.drawLastMoveIndicator(board.lastMove.row, board.lastMove.col);
    }
    // 高亮获胜五子
    if (winLine && winLine.length > 0) {
      this.drawWinHighlight(winLine);
    }
  }

  /** 清空整个 Canvas */
  clear() {
    const { ctx } = this;
    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
  }

  /** 绘制棋盘网格线 + 星位标记 */
  drawBoard() {
    const { ctx } = this;
    const end = PADDING + (BOARD_SIZE - 1) * CELL_SIZE;

    // 棋盘底色
    ctx.fillStyle = '#deb978';
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    // 绘制网格线
    ctx.strokeStyle = '#5d4037';
    ctx.lineWidth = 1;

    for (let i = 0; i < BOARD_SIZE; i++) {
      const pos = PADDING + i * CELL_SIZE;
      // 水平线
      ctx.beginPath();
      ctx.moveTo(PADDING, pos);
      ctx.lineTo(end, pos);
      ctx.stroke();
      // 垂直线
      ctx.beginPath();
      ctx.moveTo(pos, PADDING);
      ctx.lineTo(pos, end);
      ctx.stroke();
    }

    // 绘制星位（圆形实心点）
    ctx.fillStyle = '#5d4037';
    for (const [row, col] of STAR_POINTS) {
      const x = PADDING + col * CELL_SIZE;
      const y = PADDING + row * CELL_SIZE;
      ctx.beginPath();
      ctx.arc(x, y, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /** 遍历棋盘绘制所有棋子 */
  drawAllPieces(board) {
    for (let row = 0; row < BOARD_SIZE; row++) {
      for (let col = 0; col < BOARD_SIZE; col++) {
        const piece = board.getPiece(row, col);
        if (piece !== EMPTY) {
          this.drawPiece(row, col, piece);
        }
      }
    }
  }

  /**
   * 绘制单个棋子（带径向渐变光泽）
   * @param {number} row
   * @param {number} col
   * @param {number} player
   */
  drawPiece(row, col, player) {
    const { ctx } = this;
    const x = PADDING + col * CELL_SIZE;
    const y = PADDING + row * CELL_SIZE;

    // 阴影
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 2;

    // 径向渐变模拟光泽
    const gradient = ctx.createRadialGradient(
      x - 4, y - 4, 3,   // 高光偏移左上
      x, y, PIECE_RADIUS,
    );

    if (player === BLACK) {
      gradient.addColorStop(0, '#666');
      gradient.addColorStop(0.6, '#222');
      gradient.addColorStop(1, '#000');
    } else {
      gradient.addColorStop(0, '#fff');
      gradient.addColorStop(0.6, '#eee');
      gradient.addColorStop(1, '#bbb');
    }

    ctx.beginPath();
    ctx.arc(x, y, PIECE_RADIUS, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.restore();
  }

  /**
   * 在最后一步落子上绘制红点标记
   * @param {number} row
   * @param {number} col
   */
  drawLastMoveIndicator(row, col) {
    const { ctx } = this;
    const x = PADDING + col * CELL_SIZE;
    const y = PADDING + row * CELL_SIZE;
    ctx.fillStyle = '#e53935';
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  /**
   * 高亮获胜五子 —— 绘制外发光圆环
   * @param {Array<{row: number, col: number}>} positions
   */
  drawWinHighlight(positions) {
    const { ctx } = this;
    ctx.save();
    ctx.strokeStyle = '#ff6f00';
    ctx.lineWidth = 3;
    ctx.shadowColor = '#ff6f00';
    ctx.shadowBlur = 10;

    for (const { row, col } of positions) {
      const x = PADDING + col * CELL_SIZE;
      const y = PADDING + row * CELL_SIZE;
      ctx.beginPath();
      ctx.arc(x, y, PIECE_RADIUS + 3, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  /**
   * 将像素坐标转换为棋盘行列（取最近的交叉点）
   * @param {number} pixelX Canvas 逻辑像素 X
   * @param {number} pixelY Canvas 逻辑像素 Y
   * @returns {{ row: number, col: number }|null}
   */
  pixelToBoard(pixelX, pixelY) {
    // 防御 NaN / Infinity（由除零等边缘情况产生）
    if (!Number.isFinite(pixelX) || !Number.isFinite(pixelY)) {
      return null;
    }

    const col = Math.round((pixelX - PADDING) / CELL_SIZE);
    const row = Math.round((pixelY - PADDING) / CELL_SIZE);

    // 超出棋盘范围则返回 null
    if (row < 0 || row >= BOARD_SIZE || col < 0 || col >= BOARD_SIZE) {
      return null;
    }
    return { row, col };
  }

  /**
   * 将鼠标事件的 clientX/clientY 转换为棋盘行列
   * 自动处理 CSS 像素 → Canvas 逻辑坐标的映射，兼容高清屏和 CSS 缩放
   * @param {number} clientX 鼠标事件的 clientX
   * @param {number} clientY 鼠标事件的 clientY
   * @returns {{ row: number, col: number }|null}
   */
  clientToBoard(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();

    // 防御 Canvas 尺寸为零（元素不可见等极端场景）
    if (rect.width <= 0 || rect.height <= 0) {
      return null;
    }

    // 鼠标在 Canvas 元素内的相对位置（CSS 像素）
    const cssX = clientX - rect.left;
    const cssY = clientY - rect.top;
    // 将 CSS 像素比例映射到 Canvas 逻辑坐标空间
    const logicalX = (cssX / rect.width) * CANVAS_SIZE;
    const logicalY = (cssY / rect.height) * CANVAS_SIZE;
    return this.pixelToBoard(logicalX, logicalY);
  }
}
