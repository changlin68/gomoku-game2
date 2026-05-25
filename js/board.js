import { BOARD_SIZE, EMPTY } from './constants.js';

/**
 * 棋盘数据模型 —— 管理 15×15 棋子状态
 */
export class Board {
  constructor() {
    /** @type {number[][]} 二维数组，存储每个交叉点的棋子状态 */
    this.grid = [];
    /** @type {{ row: number, col: number, player: number }|null} 最后一步落子信息 */
    this.lastMove = null;
    /** @type {number} 已落子总数 */
    this.moveCount = 0;
    this.reset();
  }

  /** 重置棋盘为全空状态 */
  reset() {
    this.grid = Array.from(
      { length: BOARD_SIZE },
      () => new Array(BOARD_SIZE).fill(EMPTY),
    );
    this.lastMove = null;
    this.moveCount = 0;
  }

  /**
   * 在指定位置落子
   * @param {number} row 行坐标 (0-14)
   * @param {number} col 列坐标 (0-14)
   * @param {number} player 棋子颜色 (BLACK / WHITE)
   * @returns {boolean} 是否落子成功
   */
  placePiece(row, col, player) {
    // 越界或位置非空时拒绝
    if (row < 0 || row >= BOARD_SIZE || col < 0 || col >= BOARD_SIZE) {
      return false;
    }
    if (this.grid[row][col] !== EMPTY) {
      return false;
    }

    this.grid[row][col] = player;
    this.lastMove = { row, col, player };
    this.moveCount++;
    return true;
  }

  /**
   * 获取指定位置的棋子
   * @param {number} row
   * @param {number} col
   * @returns {number} 棋子类型
   */
  getPiece(row, col) {
    return this.grid[row][col];
  }

  /**
   * 判断指定位置是否为空
   * @param {number} row
   * @param {number} col
   * @returns {boolean}
   */
  isEmpty(row, col) {
    return this.grid[row][col] === EMPTY;
  }

  /** @returns {boolean} 棋盘是否已满（平局条件） */
  isFull() {
    return this.moveCount >= BOARD_SIZE * BOARD_SIZE;
  }

  /**
   * 移除指定位置的棋子（悔棋用）
   * @param {number} row 行坐标
   * @param {number} col 列坐标
   */
  removePiece(row, col) {
    if (row < 0 || row >= BOARD_SIZE || col < 0 || col >= BOARD_SIZE) {
      return;
    }
    this.grid[row][col] = EMPTY;
    this.moveCount--;
    // lastMove 由 Game 层根据历史栈重新设置
    this.lastMove = null;
  }

  /**
   * 设置最后一步落子信息（悔棋恢复时用）
   * @param {{ row: number, col: number, player: number }|null} move
   */
  setLastMove(move) {
    this.lastMove = move;
  }
}
