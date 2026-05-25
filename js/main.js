import { BLACK, WHITE, PLAYER_NAMES } from './constants.js';
import { Game } from './game.js';
import { Renderer } from './renderer.js';

/**
 * 应用入口 —— 协调 Game（逻辑）与 Renderer（渲染），处理用户交互
 */
class App {
  constructor() {
    /** @type {Game} */
    this.game = new Game();
    /** @type {Renderer} */
    this.renderer = new Renderer(document.getElementById('board-canvas'));

    // DOM 元素引用
    this.turnIndicator = document.getElementById('turn-indicator');
    this.timerDisplay = document.getElementById('timer-display');
    this.undoBtn = document.getElementById('undo-btn');
    this.overlay = document.getElementById('overlay');
    this.overlayMessage = document.getElementById('overlay-message');

    // 事件绑定
    this.bindEvents();
    // 初始渲染
    this.renderer.render(this.game.board);
    this.updateTurnIndicator();

    // 每秒刷新计时器显示
    this.timerInterval = setInterval(() => {
      this.updateTimerDisplay();
    }, 200);
  }

  /** 绑定棋盘点击与按钮事件 */
  bindEvents() {
    // 棋盘点击
    this.renderer.canvas.addEventListener('click', (e) => {
      // 将鼠标坐标转换为棋盘行列（自动处理高清屏与 CSS 缩放）
      const pos = this.renderer.clientToBoard(e.clientX, e.clientY);
      if (!pos) return;

      // 尝试落子
      const result = this.game.makeMove(pos.row, pos.col);
      if (!result.success) return;

      // 重绘棋盘
      this.renderer.render(this.game.board, result.winLine);
      this.updateTurnIndicator();
      this.updateUndoButton();

      // 处理游戏结束
      if (result.gameOver) {
        this.showOverlay(result.winner);
      }
    });

    // 重新开始按钮（状态栏内）
    document.getElementById('restart-btn').addEventListener('click', () => {
      this.restart();
    });

    // 悔棋按钮
    this.undoBtn.addEventListener('click', () => {
      this.undo();
    });

    // 弹窗内"再来一局"按钮
    document.getElementById('overlay-restart-btn').addEventListener('click', () => {
      this.restart();
    });
  }

  /** 更新回合指示器文字与样式 */
  updateTurnIndicator() {
    const el = this.turnIndicator;
    if (this.game.gameOver) return;

    // 防御性取值：若 currentPlayer 异常则回退显示
    const name = PLAYER_NAMES[this.game.currentPlayer] || '未知';
    el.textContent = `当前回合：${name}`;

    // 切换指示器圆点颜色
    el.classList.remove('black-turn', 'white-turn');
    if (this.game.currentPlayer === BLACK) {
      el.classList.add('black-turn');
    } else {
      el.classList.add('white-turn');
    }
  }

  /**
   * 显示游戏结束弹窗
   * @param {number|string|null} winner
   */
  showOverlay(winner) {
    if (winner === 'draw') {
      this.overlayMessage.textContent = '平局！棋盘已满 🏁';
    } else if (PLAYER_NAMES[winner]) {
      this.overlayMessage.textContent = `🎉 ${PLAYER_NAMES[winner]}获胜！`;
    } else {
      this.overlayMessage.textContent = '游戏结束';
    }
    this.overlay.classList.remove('hidden');
  }

  /** 悔棋 —— 撤销最后一步 */
  undo() {
    const result = this.game.undo();
    if (!result.success) return;

    // 重绘棋盘（清除获胜高亮）
    this.renderer.render(this.game.board, null);
    // 如果之前游戏结束，隐藏弹窗
    this.overlay.classList.add('hidden');
    this.updateTurnIndicator();
    this.updateUndoButton();
  }

  /** 更新悔棋按钮的启用/禁用状态 */
  updateUndoButton() {
    this.undoBtn.disabled = this.game.getMoveCount() === 0;
  }

  /** 刷新计时器显示（格式 MM:SS） */
  updateTimerDisplay() {
    const totalSeconds = Math.floor(this.game.getElapsedSeconds());
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    this.timerDisplay.textContent =
      `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }

  /** 重置并开始新一局 */
  restart() {
    this.game.restart();
    this.renderer.render(this.game.board);
    this.overlay.classList.add('hidden');
    this.updateTurnIndicator();
    this.updateUndoButton();
  }
}

// 页面加载完成后启动游戏
document.addEventListener('DOMContentLoaded', () => {
  new App();
});
