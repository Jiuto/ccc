// index.js

const cardMenus = [
  { num: '00', name: '今日宜', wide: true },
  { num: '01', name: '吃什么鸭' },
  { num: '02', name: '菜谱' },
  { num: '03', name: '喝不喝?' },
  { num: '04', name: '挑水果' },
  { num: '05', name: '做什么呢' },
  { num: '06', name: '买游戏!' }
];

const themes = [
  { key: 'light', name: '白', navBg: '#F5F5F3', navFront: '#000000' },
  { key: 'dark', name: '黑', navBg: '#0C0C0C', navFront: '#ffffff' }
];
const THEME_STORAGE_KEY = 'app_theme';

Page({
  data: {
    showCelebrate: false,
    confirmedResult: '',
    isSadStyle: false,
    currentCard: 0,
    cardMenus: cardMenus,
    showQuickMenu: false,
    ballReady: false,
    ballX: 0,
    ballY: 0,
    ballSize: 50,
    ballSnap: 'left',
    ballTransition: false,
    theme: 'light',
    themes: themes
  },

  onLoad() {
    const info = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync();
    const ballSize = Math.round(100 * info.windowWidth / 750);
    this._windowWidth = info.windowWidth;
    this._windowHeight = info.windowHeight;
    this._ballSize = ballSize;
    const saved = wx.getStorageSync(THEME_STORAGE_KEY);
    const theme = themes.some(t => t.key === saved) ? saved : 'light';
    if (saved !== theme) {
      wx.setStorageSync(THEME_STORAGE_KEY, theme);
    }
    this.setData({
      ballSize,
      ballX: 0,
      ballY: Math.round(info.windowHeight * 0.62),
      ballReady: true,
      theme
    });
    this.applyNavBar(theme);
  },

  // 跨天时刷新今日宜
  onShow() {
    const todayCard = this.selectComponent('#todayCard');
    if (todayCard) {
      todayCard.checkDayChange();
    }
  },

  // 切换皮肤并持久化
  selectTheme(e) {
    this.applyTheme(e.currentTarget.dataset.key);
  },

  // 今日宜顶部换肤圆点
  onTodayTheme(e) {
    this.applyTheme(e.detail.key);
  },

  // 统一应用主题：页面、持久化、导航栏
  applyTheme(key) {
    if (!key || key === this.data.theme || !themes.some(t => t.key === key)) return;
    this.setData({ theme: key });
    wx.setStorageSync(THEME_STORAGE_KEY, key);
    this.applyNavBar(key);
  },

  // 同步导航栏颜色
  applyNavBar(key) {
    const theme = themes.find(t => t.key === key) || themes[0];
    wx.setNavigationBarColor({
      frontColor: theme.navFront,
      backgroundColor: theme.navBg,
      fail: () => {}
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
    const { result, isSadStyle } = e.detail;
    this.setData({
      showCelebrate: true,
      confirmedResult: result,
      isSadStyle: isSadStyle
    });
  },

  closeCelebrate() {
    this.setData({
      showCelebrate: false
    });
  }
});
