// components/today-card/today-card.js

const {
  mealTypes,
  drinkFlavorOptions,
  drinkBrands,
  menuDrinkOptions,
  fruitOptions,
  activityOptions
} = require('../../utils/options.js');
const { getDayInfo } = require('../../utils/dayinfo.js');

const PICK_STORAGE_KEY = 'today_picks';

const REFRESH_ICON = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjOTk5OTk5IiBzdHJva2Utd2lkdGg9IjEuOCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIj48cGF0aCBkPSJNMjAgMTFhOCA4IDAgMSAxLTIuMy02LjMiLz48cGF0aCBkPSJNMjAgNHY3aC03Ii8+PC9zdmc+';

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
    spinning: false,
    photo: PHOTOS.winter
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
    // 初始化今日信息与今日宜（跨天或首次自动生成）
    initToday() {
      const info = getDayInfo(new Date());
      this._dateKey = info.dateKey;

      let picks = wx.getStorageSync(PICK_STORAGE_KEY);
      if (!picks || picks.date !== info.dateKey || !this.isValidPicks(picks)) {
        picks = this.generatePicks();
      }

      this.setData({
        season: info.season,
        seasonText: info.seasonText,
        seal: info.seal,
        phrase: info.phrase,
        topCaption: info.topCaption,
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
        photo: PHOTOS[info.season],
        eat: picks.eat,
        drink: picks.drink,
        fruits: picks.fruits,
        act: picks.act
      });
    },

    // 页面 onShow 时调用，处理跨天
    checkDayChange() {
      const info = getDayInfo(new Date());
      if (info.dateKey !== this._dateKey) {
        this.initToday();
      }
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
      wx.setStorageSync(PICK_STORAGE_KEY, next);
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
    }
  }
});
