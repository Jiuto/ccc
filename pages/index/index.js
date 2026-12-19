// index.js

const cardMenus = [
  { name: '吃什么鸭', emoji: '🍽️' },
  { name: '菜谱', emoji: '📖' },
  { name: '喝不喝?', emoji: '🥤' },
  { name: '挑水果', emoji: '🍓' },
  { name: '做什么呢', emoji: '🎯' },
  { name: '买游戏!', emoji: '🎮' }
];

Page({
  data: {
    showCelebrate: false,
    confirmedResult: '',
    celebrateEmoji: '🍽️',
    isSadStyle: false,
    showTopTip: true,
    currentCard: 0,
    cardMenus: cardMenus,
    showQuickMenu: false,
    ballReady: false,
    ballX: 0,
    ballY: 0,
    ballSize: 50,
    ballSnap: 'right',
    ballTransition: false
  },

  onLoad() {
    const info = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync();
    const ballSize = Math.round(100 * info.windowWidth / 750);
    this._windowWidth = info.windowWidth;
    this._windowHeight = info.windowHeight;
    this._ballSize = ballSize;
    this.setData({
      ballSize,
      ballX: info.windowWidth - ballSize,
      ballY: Math.round(info.windowHeight * 0.62),
      ballReady: true
    });
  },

  // swiper 切换卡片时同步当前索引
  onSwiperChange(e) {
    this.setData({ currentCard: e.detail.current });
  },

  // 点击快捷菜单项跳转
  selectCard(e) {
    const index = Number(e.currentTarget.dataset.index);
    this.setData({
      currentCard: index,
      showQuickMenu: false
    });
  },

  // 关闭快捷菜单
  closeQuickMenu() {
    this.setData({ showQuickMenu: false });
  },

  // 悬浮球：记录拖动起点
  onBallTouchStart(e) {
    const touch = e.touches[0];
    this._dragStart = {
      x: touch.clientX,
      y: touch.clientY,
      ballX: this.data.ballX,
      ballY: this.data.ballY
    };
    this._dragging = false;
    if (this.data.ballTransition) {
      this.setData({ ballTransition: false });
    }
  },

  // 悬浮球：拖动中
  onBallTouchMove(e) {
    if (!this._dragStart) return;
    const touch = e.touches[0];
    const dx = touch.clientX - this._dragStart.x;
    const dy = touch.clientY - this._dragStart.y;
    if (!this._dragging) {
      if (Math.abs(dx) < 4 && Math.abs(dy) < 4) return;
      this._dragging = true;
    }
    const maxX = this._windowWidth - this._ballSize;
    const maxY = this._windowHeight - this._ballSize;
    const ballX = Math.min(Math.max(this._dragStart.ballX + dx, 0), maxX);
    const ballY = Math.min(Math.max(this._dragStart.ballY + dy, 0), maxY);
    this.setData({
      ballX,
      ballY,
      showQuickMenu: false
    });
  },

  // 悬浮球：松手后轻点开关菜单，拖动则吸附到较近的左右边缘
  onBallTouchEnd() {
    if (!this._dragStart) return;
    const dragged = this._dragging;
    this._dragStart = null;
    this._dragging = false;
    if (!dragged) {
      this.setData({ showQuickMenu: !this.data.showQuickMenu });
      return;
    }
    const ballCenter = this.data.ballX + this._ballSize / 2;
    const snapLeft = ballCenter < this._windowWidth / 2;
    this.setData({
      ballX: snapLeft ? 0 : this._windowWidth - this._ballSize,
      ballSnap: snapLeft ? 'left' : 'right',
      ballTransition: true
    });
  },

  onCelebrate(e) {
    const { result, emoji, isSadStyle } = e.detail;
    
    this.setData({
      showCelebrate: true,
      confirmedResult: result,
      celebrateEmoji: emoji,
      isSadStyle: isSadStyle
    });
  },

  closeCelebrate() {
    this.setData({
      showCelebrate: false
    });
  },

  closeTopTip() {
    this.setData({
      showTopTip: false
    });
  }
});
