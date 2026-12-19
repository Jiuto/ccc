// components/today-card/today-card.js

const {
  mealTypes,
  drinkFlavorOptions,
  drinkBrands,
  menuDrinkOptions,
  fruitOptions,
  activityOptions
} = require('../../utils/options.js');
const { getDayInfo, getMonthGrid, getBirthdaysOn, getBirthdaysInMonth } = require('../../utils/dayinfo.js');

const PICK_STORAGE_KEY = 'today_picks';

const REFRESH_ICON = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjOTk5OTk5IiBzdHJva2Utd2lkdGg9IjEuOCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIj48cGF0aCBkPSJNMjEgMTJhOSA5IDAgMSAxLTktOWMyLjUyIDAgNC45MyAxIDYuNzQgMi43NEwyMSA4Ii8+PHBhdGggZD0iTTIxIDN2NWgtNSIvPjwvc3ZnPg==';
const CALENDAR_ICON = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjOTk5OTk5IiBzdHJva2Utd2lkdGg9IjEuOCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIj48cmVjdCB4PSIzIiB5PSI0IiB3aWR0aD0iMTgiIGhlaWdodD0iMTciIHJ4PSIyIi8+PHBhdGggZD0iTTE2IDJ2NE04IDJ2NE0zIDEwaDE4Ii8+PC9zdmc+';
const CLOSE_ICON = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjOTk5OTk5IiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCI+PHBhdGggZD0iTTUgNWwxNCAxNE0xOSA1TDUgMTkiLz48L3N2Zz4=';
const ARROW_LEFT_ICON = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjOTk5OTk5IiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHBhdGggZD0iTTE1IDE4bC02LTYgNi02Ii8+PC9zdmc+';
const ARROW_RIGHT_ICON = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjOTk5OTk5IiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHBhdGggZD0iTTkgMThsNi02LTYtNiIvPjwvc3ZnPg==';

// 生日蛋糕图标：SVG → base64 data URI（小程序没有 btoa，手写编码；颜色按当前季节 / 主题动态拼）
const B64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

function svgDataUri(svg) {
  let out = '';
  for (let i = 0; i < svg.length; i += 3) {
    const a = svg.charCodeAt(i);
    const b = i + 1 < svg.length ? svg.charCodeAt(i + 1) : 0;
    const c = i + 2 < svg.length ? svg.charCodeAt(i + 2) : 0;
    out += B64_CHARS.charAt(a >> 2);
    out += B64_CHARS.charAt(((a & 3) << 4) | (b >> 4));
    out += i + 1 < svg.length ? B64_CHARS.charAt(((b & 15) << 2) | (c >> 6)) : '=';
    out += i + 2 < svg.length ? B64_CHARS.charAt(c & 63) : '=';
  }
  return 'data:image/svg+xml;base64,' + out;
}

// 线条蛋糕（首页当天提示 / 月历底部条）
function cakeLineIcon(color) {
  return svgDataUri(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="' + color +
    '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="13" width="16" height="7.5" rx="1.5"/><path d="M12 13V9"/><path d="M12 5.4c.9 1.1.9 2.4 0 3.4-.9-1-.9-2.3 0-3.4z"/></svg>'
  );
}

// 实心蛋糕剪影（月历格内小图标）
function cakeMarkIcon(color) {
  return svgDataUri(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="' + color +
    '"><rect x="4" y="14" width="16" height="6.5" rx="1.5"/><rect x="11.2" y="9.5" width="1.6" height="3.6"/><path d="M12 5.2c1.3 1.6 1.3 3.3 0 4.3-1.3-1-1.3-2.7 0-4.3z"/></svg>'
  );
}

// 四季点缀色（与 today-card.wxss 的 --accent 定义保持一致，生日图标跟随季节 / 主题变色）
const SEASON_ACCENT = {
  spring: { light: '#7C9A6D', dark: '#8FAE7F' },
  summer: { light: '#5F8AA6', dark: '#7FA6BF' },
  autumn: { light: '#B08050', dark: '#C79A6B' },
  winter: { light: '#7E8B99', dark: '#9AA8B8' }
};

function seasonAccent(season, theme) {
  const s = SEASON_ACCENT[season] || SEASON_ACCENT.winter;
  return theme === 'dark' ? s.dark : s.light;
}

// 某季节下两种主题的线条蛋糕图标（wxml 里按 theme 取）
function lineCakeIcons(season) {
  return {
    light: cakeLineIcon(seasonAccent(season, 'light')),
    dark: cakeLineIcon(seasonAccent(season, 'dark'))
  };
}

// 每个季节一组横条图，首页按当前季节随机抽一张
const PHOTOS = {
  spring: ['/assets/today/spring-1.jpg', '/assets/today/spring-2.jpg', '/assets/today/spring-3.jpg'],
  summer: ['/assets/today/summer-1.jpg', '/assets/today/summer-2.jpg', '/assets/today/summer-3.jpg'],
  autumn: ['/assets/today/autumn-1.jpg', '/assets/today/autumn-2.jpg'],
  winter: ['/assets/today/winter-1.jpg', '/assets/today/winter-2.jpg']
};

// 从对应季节的图片组里随机抽一张（多张时尽量避开上一次出现的那张）
function pickPhoto(season, prev) {
  const pool = PHOTOS[season] || PHOTOS.winter;
  const candidates = pool.length > 1 && prev ? pool.filter(item => item !== prev) : pool;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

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
    photo: PHOTOS.winter[0],
    showCalendar: false,
    calYear: 0,
    calMonth: 0,
    calTitle: '',
    calCells: [],
    calBirthdays: [],
    cakeLineIcons: {},
    todayBirthdayTip: '',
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
        solarTerm: info.solarTerm,
        isRest: info.isRest,
        dayTypeName: info.dayTypeName,
        dayTypeEn: info.dayTypeEn,
        dayTypePhrase: info.dayTypePhrase,
        weekDays: info.weekDays,
        photo: pickPhoto(info.season, this.data.photo)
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

      // 每天实时判断今天是不是有人生日
      const bdNames = getBirthdaysOn(now);

      this.setData(Object.assign({}, this.dayFields(info), {
        topCaption: info.topCaption,
        isOtherDay: false,
        titleText: '今日宜',
        listCaption: "TODAY'S LIST",
        cakeLineIcons: lineCakeIcons(info.season),
        todayBirthdayTip: bdNames.length ? bdNames.join('、') + ' 生日' : '',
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
      const bdNames = getBirthdaysOn(date);
      this.setData(Object.assign({}, this.dayFields(info), {
        topCaption: 'THAT DAY · ' + (mm < 10 ? '0' + mm : mm) + ' / ' + (dd < 10 ? '0' + dd : dd),
        isOtherDay: true,
        titleText: '那日宜',
        listCaption: "THAT DAY'S LIST",
        cakeLineIcons: lineCakeIcons(info.season),
        todayBirthdayTip: bdNames.length ? bdNames.join('、') + ' 生日' : '',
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

    // 切到某月：格子里标出生日当天的小图标，底部列出当月生日（每次打开 / 切换月份都实时算）
    showMonth(year, month) {
      const birthdays = getBirthdaysInMonth(year, month);
      const bdDays = {};
      birthdays.forEach(b => {
        bdDays[b.day] = true;
      });
      const theme = this.data.theme === 'dark' ? 'dark' : 'light';
      const markIcon = cakeMarkIcon(seasonAccent(this.data.season, theme));
      // 今天格是反色块，格里的蛋糕图标也跟着反色
      const markTodayIcon = cakeMarkIcon(theme === 'dark' ? '#0C0C0C' : '#FFFFFF');
      const cells = getMonthGrid(year, month, new Date(), this._viewDate).map(cell => {
        if (cell.day && bdDays[cell.day]) {
          cell.bdIcon = cell.isToday ? markTodayIcon : markIcon;
        }
        return cell;
      });
      this.setData({
        calYear: year,
        calMonth: month,
        calTitle: year + ' · ' + (month < 10 ? '0' + month : '' + month) + '月',
        calCells: cells,
        calBirthdays: birthdays
      });
    },

    // 阻止冒泡 / 滚动穿透
    noop() {}
  }
});
