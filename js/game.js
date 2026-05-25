import {
  BOARD_SIZE, EMPTY, BLACK, WHITE, DIRECTIONS, WIN_COUNT,
} from './constants.js';
import { Board } from './board.js';

/**
 * 游戏逻辑 —— 回合管理、胜负检测、平局判定
 */
export class Game {
  constructor() {
    /** @type {Board} 棋盘数据 */
    this.board = new Board();
    /** @type {number} 当前回合玩家（黑先手） */
    this.currentPlayer = BLACK;
    /** @type {boolean} 游戏是否已结束 */
    this.gameOver = false;
    /** @type {number|null|string} 获胜方 BLACK/WHITE/'draw'/null */
    this.winner = null;
    /** @type {Array<{row: number, col: number}>|null} 获胜五子坐标 */
    this.winLine = null;
    /** @type {Array<{row: number, col: number, player: number}>} 走法历史栈 */
    this.moveHistory = [];
    // 计时器状态（毫秒级精度，外部显示时转为秒）
    /** @type {number|null} 计时启动时刻的时间戳 */
    this.timerStartTime = null;
    /** @type {number} 已累计的秒数（暂停时冻结） */
    this.timerElapsed = 0;
    /** @type {boolean} 计时器是否在运行 */
    this.timerRunning = false;
  }

  /**
   * 执行一步落子，返回本次操作的结果描述
   * @param {number} row 行坐标
   * @param {number} col 列坐标
   * @returns {{
   *   success: boolean,
   *   gameOver?: boolean,
   *   winner?: number|string|null,
   *   winLine?: Array<{row: number, col: number}>|null,
   * }}
   */
  makeMove(row, col) {
    // 游戏已结束，拒绝落子
    if (this.gameOver) {
      return { success: false };
    }

    // 尝试在棋盘上落子
    const placed = this.board.placePiece(row, col, this.currentPlayer);
    if (!placed) {
      return { success: false };
    }

    // 记录走法历史（悔棋用）
    this.moveHistory.push({ row, col, player: this.currentPlayer });

    // 第一步落子时启动计时器
    if (this.moveHistory.length === 1) {
      this.startTimer();
    }

    // 检测是否获胜
    const winResult = this.checkWin(row, col);
    if (winResult) {
      this.gameOver = true;
      this.winner = this.currentPlayer;
      this.winLine = winResult;
      this.stopTimer(); // 获胜停止计时
      return {
        success: true,
        gameOver: true,
        winner: this.currentPlayer,
        winLine: winResult,
      };
    }

    // 检测平局（棋盘已满且无人获胜）
    if (this.board.isFull()) {
      this.gameOver = true;
      this.winner = 'draw';
      this.stopTimer(); // 平局停止计时
      return {
        success: true,
        gameOver: true,
        winner: 'draw',
        winLine: null,
      };
    }

    // 回合切换
    this.currentPlayer = this.currentPlayer === BLACK ? WHITE : BLACK;
    return { success: true, gameOver: false };
  }

  /**
   * 检测 (row, col) 处落子后是否形成五连
   * @param {number} row 行坐标
   * @param {number} col 列坐标
   * @returns {Array<{row: number, col: number}>|null} 获胜五子坐标数组，或 null
   */
  checkWin(row, col) {
    const player = this.board.getPiece(row, col);

    for (const [dr, dc] of DIRECTIONS) {
      // 双向计数（正方向 + 反方向）
      const posCount = this.countDirection(row, col, player, dr, dc);
      const negCount = this.countDirection(row, col, player, -dr, -dc);

      // 总连子数（包含落子点本身，减去重复计算的 1）
      const total = posCount.positions.length + negCount.positions.length - 1;
      if (total >= WIN_COUNT) {
        // 合并正反方向坐标（落子点取一次）
        const line = [...negCount.positions.reverse(), ...posCount.positions.slice(1)];
        return line;
      }
    }
    return null;
  }

  /**
   * 从 (row, col) 沿 (dr, dc) 方向计数连续同色棋子
   * @param {number} row 起始行
   * @param {number} col 起始列
   * @param {number} player 玩家颜色
   * @param {number} dr 行步进
   * @param {number} dc 列步进
   * @returns {{ count: number, positions: Array<{row: number, col: number}> }}
   */
  countDirection(row, col, player, dr, dc) {
    const positions = [];
    let r = row;
    let c = col;
    while (
      r >= 0 && r < BOARD_SIZE &&
      c >= 0 && c < BOARD_SIZE &&
      this.board.getPiece(r, c) === player
    ) {
      positions.push({ row: r, col: c });
      r += dr;
      c += dc;
    }
    return { count: positions.length, positions };
  }

  /** 重置游戏状态，开始新一局 */
  restart() {
    this.board.reset();
    this.currentPlayer = BLACK;
    this.gameOver = false;
    this.winner = null;
    this.winLine = null;
    this.moveHistory = [];
    this.resetTimer(); // 重置计时器
  }

  /** @returns {number} 当前走法历史长度 */
  getMoveCount() {
    return this.moveHistory.length;
  }

  /**
   * 悔棋 —— 撤销最后一步走法
   * @returns {{ success: boolean, undoneMove?: {row: number, col: number, player: number} }}
   */
  undo() {
    // 无走法可撤销
    if (this.moveHistory.length === 0) {
      return { success: false };
    }

    // 弹出最后一步
    const lastMove = this.moveHistory.pop();

    // 从棋盘移除该棋子
    this.board.removePiece(lastMove.row, lastMove.col);

    // 恢复回合为被撤销走法的玩家
    this.currentPlayer = lastMove.player;

    // 如果游戏已结束，清除结束状态并恢复计时
    if (this.gameOver) {
      this.gameOver = false;
      this.winner = null;
      this.winLine = null;
      this.resumeTimer(); // 从结束状态悔棋时恢复计时
    }

    // 如果撤销到无走法，重置计时器
    if (this.moveHistory.length === 0) {
      this.resetTimer();
    }

    // 恢复 lastMove 为历史栈中的上一步（若有）
    if (this.moveHistory.length > 0) {
      this.board.setLastMove(this.moveHistory[this.moveHistory.length - 1]);
    } else {
      this.board.setLastMove(null);
    }

    return { success: true, undoneMove: lastMove };
  }

  /** 启动计时器（第一步落子时调用） */
  startTimer() {
    if (!this.timerRunning) {
      this.timerStartTime = Date.now();
      this.timerRunning = true;
    }
  }

  /** 停止计时器（游戏结束时调用，冻结当前累计秒数） */
  stopTimer() {
    if (this.timerRunning) {
      this.timerElapsed += (Date.now() - this.timerStartTime) / 1000;
      this.timerRunning = false;
      this.timerStartTime = null;
    }
  }

  /** 恢复计时器（从结束状态悔棋时调用） */
  resumeTimer() {
    if (!this.timerRunning) {
      this.timerStartTime = Date.now();
      this.timerRunning = true;
    }
  }

  /** 重置计时器（重新开始 / 悔棋到全空时调用） */
  resetTimer() {
    this.timerStartTime = null;
    this.timerElapsed = 0;
    this.timerRunning = false;
  }

  /**
   * 获取当前已用秒数
   * @returns {number} 秒数（含小数）
   */
  getElapsedSeconds() {
    if (this.timerRunning && this.timerStartTime !== null) {
      return this.timerElapsed + (Date.now() - this.timerStartTime) / 1000;
    }
    return this.timerElapsed;
  }
}
