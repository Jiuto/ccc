// components/today-card/today-card.js

const {
  mealTypes,
  drinkFlavorOptions,
  drinkBrands,
  menuDrinkOptions,
  fruitOptions,
  activityOptions
} = require('../../utils/options.js');
const { getDayInfo, getMonthGrid } = require('../../utils/dayinfo.js');

const PICK_STORAGE_KEY = 'today_picks';

const REFRESH_ICON = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjOTk5OTk5IiBzdHJva2Utd2lkdGg9IjEuOCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIj48cGF0aCBkPSJNMjEgMTJhOSA5IDAgMSAxLTktOWMyLjUyIDAgNC45MyAxIDYuNzQgMi43NEwyMSA4Ii8+PHBhdGggZD0iTTIxIDN2NWgtNSIvPjwvc3ZnPg==';
const CALENDAR_ICON = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjOTk5OTk5IiBzdHJva2Utd2lkdGg9IjEuOCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIj48cmVjdCB4PSIzIiB5PSI0IiB3aWR0aD0iMTgiIGhlaWdodD0iMTciIHJ4PSIyIi8+PHBhdGggZD0iTTE2IDJ2NE04IDJ2NE0zIDEwaDE4Ii8+PC9zdmc+';
const CLOSE_ICON = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjOTk5OTk5IiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCI+PHBhdGggZD0iTTUgNWwxNCAxNE0xOSA1TDUgMTkiLz48L3N2Zz4=';
const ARROW_LEFT_ICON = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjOTk5OTk5IiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHBhdGggZD0iTTE1IDE4bC02LTYgNi02Ii8+PC9zdmc+';
const ARROW_RIGHT_ICON = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjOTk5OTk5IiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHBhdGggZD0iTTkgMThsNi02LTYtNiIvPjwvc3ZnPg==';

const PHOTOS = {
  spring: '/assets/today/spring.jpg',
  summer: '/assets/today/summer.jpg',
  autumn: '/assets/today/autumn.jpg',
  winter: '/assets/today/winter.jpg'
};

function unique(list) {
  const seen = {};
  return list.filter(item => {
    if (seen[item]) return false;
    seen[item] = true;
    return true;
  });
}

// 候选池
const eatPool = unique(mealTypes.reduce((all, type) => all.concat(type.options), []));
const drinkPool = unique(
  menuDrinkOptions.concat(
    drinkFlavorOptions.reduce((all, key) => all.concat(drinkBrands[key] || []), [])
  )
);

function pickOne(pool, avoid) {
  const candidates = pool.length > 1 && avoid ? pool.filter(item => item !== avoid) : pool;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

function pickFruits() {
  const pool = fruitOptions.slice();
  const count = Math.random() < 0.5 ? 2 : 3;
  const picked = [];
  while (picked.length < count && pool.length > 0) {
    const index = Math.floor(Math.random() * pool.length);
    picked.push(pool.splice(index, 1)[0]);
  }
  return picked;
}

Component({
  properties: {
    theme: {
      type: String,
      value: 'light'
    }
  },

  data: {
    season: 'winter',
    refreshIcon: REFRESH_ICON,
    calendarIcon: CALENDAR_ICON,
    closeIcon: CLOSE_ICON,
    arrowLeftIcon: ARROW_LEFT_ICON,
    arrowRightIcon: ARROW_RIGHT_ICON,
    spinning: false,
    photo: PHOTOS.winter,
    showCalendar: false,
    calYear: 0,
    calMonth: 0,
    calTitle: '',
    calCells: [],
    isOtherDay: false,
    titleText: '今日宜',
    listCaption: "TODAY'S LIST"
  },

  lifetimes: {
    attached() {
      this.initToday();
    },
    detached() {
      if (this._spinTimer) {
        clearTimeout(this._spinTimer);
        this._spinTimer = null;
      }
    }
  },

  methods: {
    // 首页随日期变化的展示字段
    dayFields(info) {
      return {
        season: info.season,
        seasonText: info.seasonText,
        seal: info.seal,
        phrase: info.phrase,
        dateText: info.dateText,
        day: info.day,
        week: info.week,
        weekEn: info.weekEn,
        lunarText: info.lunarText,
        isRest: info.isRest,
        dayTypeName: info.dayTypeName,
        dayTypeEn: info.dayTypeEn,
        dayTypePhrase: info.dayTypePhrase,
        weekDays: info.weekDays,
        photo: PHOTOS[info.season]
      };
    },

    // 初始化今日信息与今日宜（跨天或首次自动生成）；「返回今日」也走这里，恢复今日选好的宜
    initToday() {
      const now = new Date();
      const info = getDayInfo(now);
      this._todayKey = info.dateKey;
      this._viewDate = now;
      this._dateKey = info.dateKey;

      let picks = wx.getStorageSync(PICK_STORAGE_KEY);
      if (!picks || picks.date !== info.dateKey || !this.isValidPicks(picks)) {
        picks = this.generatePicks();
      }

      this.setData(Object.assign({}, this.dayFields(info), {
        topCaption: info.topCaption,
        isOtherDay: false,
        titleText: '今日宜',
        listCaption: "TODAY'S LIST",
        eat: picks.eat,
        drink: picks.drink,
        fruits: picks.fruits,
        act: picks.act
      }));
    },

    // 页面 onShow 时调用，处理跨天（那日模式保持原样，真实跨天才回到今日）
    checkDayChange() {
      const info = getDayInfo(new Date());
      if (info.dateKey !== this._todayKey) {
        this.initToday();
      }
    },

    // 查看某一天：今天 → 恢复今日；其他日期 → 那日模式，重新抽一组宜（不落盘，每次进入都刷新）
    selectDay(date) {
      const info = getDayInfo(date);
      if (info.dateKey === this._todayKey) {
        this.initToday();
        return;
      }
      const mm = date.getMonth() + 1;
      const dd = date.getDate();
      this._viewDate = date;
      this._dateKey = info.dateKey;
      this.setData(Object.assign({}, this.dayFields(info), {
        topCaption: 'THAT DAY · ' + (mm < 10 ? '0' + mm : mm) + ' / ' + (dd < 10 ? '0' + dd : dd),
        isOtherDay: true,
        titleText: '那日宜',
        listCaption: "THAT DAY'S LIST",
        eat: pickOne(eatPool),
        drink: pickOne(drinkPool),
        fruits: pickFruits(),
        act: pickOne(activityOptions)
      }));
      wx.vibrateShort({ type: 'light', fail: () => {} });
    },

    // 从「那日」返回今日：今日之前选好的宜原样保留
    backToToday() {
      if (!this.data.isOtherDay) return;
      this.initToday();
    },

    // 点月历里的日期格
    onPickDate(e) {
      const day = Number(e.currentTarget.dataset.day);
      if (!day) return;
      const date = new Date(this.data.calYear, this.data.calMonth - 1, day);
      this.setData({ showCalendar: false });
      this.selectDay(date);
    },

    isValidPicks(picks) {
      return !!(
        picks &&
        picks.eat &&
        picks.drink &&
        picks.act &&
        Array.isArray(picks.fruits) &&
        picks.fruits.length > 0
      );
    },

    generatePicks() {
      const picks = {
        date: this._dateKey,
        eat: pickOne(eatPool),
        drink: pickOne(drinkPool),
        fruits: pickFruits(),
        act: pickOne(activityOptions)
      };
      wx.setStorageSync(PICK_STORAGE_KEY, picks);
      return picks;
    },

    savePicks(patch) {
      const next = {
        date: this._dateKey,
        eat: patch.eat !== undefined ? patch.eat : this.data.eat,
        drink: patch.drink !== undefined ? patch.drink : this.data.drink,
        fruits: patch.fruits !== undefined ? patch.fruits : this.data.fruits,
        act: patch.act !== undefined ? patch.act : this.data.act
      };
      // 只持久化今日的选择；那日模式的选择仅在内存，每次进入重新抽
      if (!this.data.isOtherDay) {
        wx.setStorageSync(PICK_STORAGE_KEY, next);
      }
      this.setData({
        eat: next.eat,
        drink: next.drink,
        fruits: next.fruits,
        act: next.act
      });
    },

    // 单项换一换
    refreshRow(e) {
      const row = e.currentTarget.dataset.row;
      let patch;
      if (row === 'eat') {
        patch = { eat: pickOne(eatPool, this.data.eat) };
      } else if (row === 'drink') {
        patch = { drink: pickOne(drinkPool, this.data.drink) };
      } else if (row === 'fruits') {
        patch = { fruits: pickFruits() };
      } else if (row === 'act') {
        patch = { act: pickOne(activityOptions, this.data.act) };
      } else {
        return;
      }
      this.savePicks(patch);
      wx.vibrateShort({ type: 'light', fail: () => {} });
    },

    // 整页刷新
    refreshAll() {
      if (this.data.spinning) return;
      const patch = {
        eat: pickOne(eatPool, this.data.eat),
        drink: pickOne(drinkPool, this.data.drink),
        fruits: pickFruits(),
        act: pickOne(activityOptions, this.data.act)
      };
      this.savePicks(patch);
      this.setData({ spinning: true });
      this._spinTimer = setTimeout(() => {
        this.setData({ spinning: false });
        this._spinTimer = null;
      }, 500);
      wx.vibrateShort({ type: 'medium', fail: () => {} });
    },

    // 顶部圆点切换主题，交给页面统一处理并持久化
    onSwatchTap(e) {
      const key = e.currentTarget.dataset.key;
      if (!key || key === this.data.theme) return;
      this.triggerEvent('themeswitch', { key });
    },

    // 打开月历弹窗（默认当前查看日期所在月）
    openCalendar() {
      const base = this._viewDate || new Date();
      this.showMonth(base.getFullYear(), base.getMonth() + 1);
      this.setData({ showCalendar: true });
    },

    closeCalendar() {
      this.setData({ showCalendar: false });
    },

    // 切换上一月 / 下一月（data-dir: -1 / 1）
    shiftMonth(e) {
      const dir = Number(e.currentTarget.dataset.dir);
      if (dir !== -1 && dir !== 1) return;
      let year = this.data.calYear;
      let month = this.data.calMonth + dir;
      if (month < 1) {
        year -= 1;
        month = 12;
      } else if (month > 12) {
        year += 1;
        month = 1;
      }
      // 向后不设上限，未收录节假日数据的年份只显示周末 / 今天样式
      this.showMonth(year, month);
    },

    showMonth(year, month) {
      this.setData({
        calYear: year,
        calMonth: month,
        calTitle: year + ' · ' + (month < 10 ? '0' + month : '' + month) + '月',
        calCells: getMonthGrid(year, month, new Date(), this._viewDate)
      });
    },

    // 阻止冒泡 / 滚动穿透
    noop() {}
  }
});
