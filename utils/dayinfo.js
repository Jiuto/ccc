// utils/dayinfo.js
// 日期、星期、农历、季节、工作日/休息日信息

// 农历数据表（1900-2100）
const lunarInfo = [
  0x04bd8, 0x04ae0, 0x0a570, 0x054d5, 0x0d260, 0x0d950, 0x16554, 0x056a0, 0x09ad0, 0x055d2,
  0x04ae0, 0x0a5b6, 0x0a4d0, 0x0d250, 0x1d255, 0x0b540, 0x0d6a0, 0x0ada2, 0x095b0, 0x14977,
  0x04970, 0x0a4b0, 0x0b4b5, 0x06a50, 0x06d40, 0x1ab54, 0x02b60, 0x09570, 0x052f2, 0x04970,
  0x06566, 0x0d4a0, 0x0ea50, 0x06e95, 0x05ad0, 0x02b60, 0x186e3, 0x092e0, 0x1c8d7, 0x0c950,
  0x0d4a0, 0x1d8a6, 0x0b550, 0x056a0, 0x1a5b4, 0x025d0, 0x092d0, 0x0d2b2, 0x0a950, 0x0b557,
  0x06ca0, 0x0b550, 0x15355, 0x04da0, 0x0a5b0, 0x14573, 0x052b0, 0x0a9a8, 0x0e950, 0x06aa0,
  0x0aea6, 0x0ab50, 0x04b60, 0x0aae4, 0x0a570, 0x05260, 0x0f263, 0x0d950, 0x05b57, 0x056a0,
  0x096d0, 0x04dd5, 0x04ad0, 0x0a4d0, 0x0d4d4, 0x0d250, 0x0d558, 0x0b540, 0x0b6a0, 0x195a6,
  0x095b0, 0x049b0, 0x0a974, 0x0a4b0, 0x0b27a, 0x06a50, 0x06d40, 0x0af46, 0x0ab60, 0x09570,
  0x04af5, 0x04970, 0x064b0, 0x074a3, 0x0ea50, 0x06b58, 0x055c0, 0x0ab60, 0x096d5, 0x092e0,
  0x0c960, 0x0d954, 0x0d4a0, 0x0da50, 0x07552, 0x056a0, 0x0abb7, 0x025d0, 0x092d0, 0x0cab5,
  0x0a950, 0x0b4a0, 0x0baa4, 0x0ad50, 0x055d9, 0x04ba0, 0x0a5b0, 0x15176, 0x052b0, 0x0a930,
  0x07954, 0x06aa0, 0x0ad50, 0x05b52, 0x04b60, 0x0a6e6, 0x0a4e0, 0x0d260, 0x0ea65, 0x0d530,
  0x05aa0, 0x076a3, 0x096d0, 0x04afb, 0x04ad0, 0x0a4d0, 0x1d0b6, 0x0d250, 0x0d520, 0x0dd45,
  0x0b5a0, 0x056d0, 0x055b2, 0x049b0, 0x0a577, 0x0a4b0, 0x0aa50, 0x1b255, 0x06d20, 0x0ada0,
  0x14b63, 0x09370, 0x049f8, 0x04970, 0x064b0, 0x168a6, 0x0ea50, 0x06b20, 0x1a6c4, 0x0aae0,
  0x0a2e0, 0x0d2e3, 0x0c960, 0x0d557, 0x0d4a0, 0x0da50, 0x05d55, 0x056a0, 0x0a6d0, 0x055d4,
  0x052d0, 0x0a9b8, 0x0a950, 0x0b4a0, 0x0b6a6, 0x0ad50, 0x055a0, 0x0aba4, 0x0a5b0, 0x052b0,
  0x0b273, 0x06930, 0x07337, 0x06aa0, 0x0ad50, 0x14b55, 0x04b60, 0x0a570, 0x054e4, 0x0d160,
  0x0e968, 0x0d520, 0x0daa0, 0x16aa6, 0x056d0, 0x04ae0, 0x0a9d4, 0x0a2d0, 0x0d150, 0x0f252,
  0x0d520
];

const LUNAR_MONTH_NAMES = ['正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '冬', '腊'];
const LUNAR_DAY_NAMES = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];

const WEEK_NAMES = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
const WEEK_EN = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
const WEEK_LABELS = ['一', '二', '三', '四', '五', '六', '日'];

const SEASONS = {
  spring: { cn: '春', en: 'SPRING', phrase: '万物生' },
  summer: { cn: '夏', en: 'SUMMER', phrase: '风正暖' },
  autumn: { cn: '秋', en: 'AUTUMN', phrase: '天渐凉' },
  winter: { cn: '冬', en: 'WINTER', phrase: '岁将暮' }
};

// 法定节假日安排（国务院办公厅每年年底发布后手动补充；未收录的年份按周末判断）
// rest: 放假日期（含周末连休）；work: 调休上班日
// 2027 年依据：国务院办公厅关于 2027 年部分节假日安排的通知（2026-11-05）
const HOLIDAY_DATA = {
  2027: {
    rest: [
      // 元旦（1/1 周五至 1/3 周日，不调休）
      '2027-01-01', '2027-01-02', '2027-01-03',
      // 春节（2/5 周五至 2/13 周六）
      '2027-02-05', '2027-02-06', '2027-02-07', '2027-02-08', '2027-02-09',
      '2027-02-10', '2027-02-11', '2027-02-12', '2027-02-13',
      // 清明节（4/3 周六至 4/5 周一，不调休）
      '2027-04-03', '2027-04-04', '2027-04-05',
      // 劳动节（5/1 周六至 5/5 周三）
      '2027-05-01', '2027-05-02', '2027-05-03', '2027-05-04', '2027-05-05',
      // 端午节（6/9 周三，不调休）
      '2027-06-09',
      // 中秋节（9/15 周三，不调休）
      '2027-09-15',
      // 国庆节（10/1 周五至 10/7 周四）
      '2027-10-01', '2027-10-02', '2027-10-03', '2027-10-04', '2027-10-05',
      '2027-10-06', '2027-10-07'
    ],
    work: [
      '2027-01-31', // 春节调休（周日上班）
      '2027-02-14', // 春节调休（周日上班）
      '2027-05-08', // 劳动节调休（周六上班）
      '2027-09-26', // 国庆调休（周日上班）
      '2027-10-09'  // 国庆调休（周六上班）
    ]
  }
};

function pad2(n) {
  return n < 10 ? '0' + n : '' + n;
}

// 生日列表（每年重复）：type 为 solar = 阳历，lunar = 农历（按每年非闰月实时换算成对应的公历日期）
const BIRTHDAYS = [
  { name: '聪仔', type: 'solar', month: 2, day: 13 },
  { name: '高小小', type: 'lunar', month: 2, day: 2 },
  { name: '麻麻', type: 'lunar', month: 3, day: 3 },
  { name: '鱼丸', type: 'lunar', month: 3, day: 26 },
  { name: '部花', type: 'solar', month: 5, day: 23 },
  { name: '鱼饼', type: 'lunar', month: 5, day: 16 },
  { name: '续宝', type: 'lunar', month: 5, day: 8 },
  { name: '续宝', type: 'solar', month: 6, day: 6 },
  { name: '冬冬', type: 'lunar', month: 8, day: 1 },
  { name: '罗麻麻', type: 'lunar', month: 8, day: 23 },
  { name: '万万', type: 'solar', month: 10, day: 26 },
  { name: 'PP', type: 'lunar', month: 12, day: 7 }
];

// 某天的节假日角标：法定放假日返回 '休'，调休上班日返回 '班'，普通日子返回 ''
function getBadge(date) {
  const yearData = HOLIDAY_DATA[date.getFullYear()];
  if (!yearData) return '';
  const key = date.getFullYear() + '-' + pad2(date.getMonth() + 1) + '-' + pad2(date.getDate());
  if (yearData.rest.indexOf(key) !== -1) return '休';
  if (yearData.work.indexOf(key) !== -1) return '班';
  return '';
}

// 判断某天是否休息日：优先法定节假日安排，未收录的年份按周末（周六、周日）判断
function isRestDate(date) {
  const badge = getBadge(date);
  if (badge) return badge === '休';
  const weekday = date.getDay();
  return weekday === 0 || weekday === 6;
}

// 某月的完整日历格子（6 行 × 7 列，周一起始）
// 每格：key、day（0 为空位）、isWeekend、isRest、isToday、isSelected（当前查看日）、badge
function getMonthGrid(year, month, today, selected) {
  const first = new Date(year, month - 1, 1);
  const startIdx = (first.getDay() + 6) % 7; // 周一 = 0
  const total = new Date(year, month, 0).getDate();
  const sameDay = (d, dayNum) => !!(
    d &&
    d.getFullYear() === year &&
    d.getMonth() + 1 === month &&
    d.getDate() === dayNum
  );
  const cells = [];
  for (let i = 0; i < 42; i++) {
    const dayNum = i - startIdx + 1;
    if (dayNum < 1 || dayNum > total) {
      cells.push({ key: i, day: 0, isWeekend: false, isRest: false, isToday: false, isSelected: false, badge: '' });
      continue;
    }
    const col = i % 7;
    const dd = new Date(year, month - 1, dayNum);
    cells.push({
      key: i,
      day: dayNum,
      isWeekend: col >= 5,
      isRest: isRestDate(dd),
      isToday: sameDay(today, dayNum),
      isSelected: sameDay(selected, dayNum),
      badge: getBadge(dd)
    });
  }
  return cells;
}

// 生日的原始日期文本：农历生日「农历 腊月初七」，阳历生日「阳历 02 / 13」
function birthdayTag(b) {
  if (b.type === 'lunar') {
    return '农历 ' + LUNAR_MONTH_NAMES[b.month - 1] + '月' + lunarDayName(b.day);
  }
  return '阳历 ' + pad2(b.month) + ' / ' + pad2(b.day);
}

// 某一天过生日的人名列表（实时判断：阳历直接比对，农历当天换算后比对，闰月不重复过）
function getBirthdaysOn(date) {
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const lunar = solarToLunar(y, m, d);
  const names = [];
  BIRTHDAYS.forEach(b => {
    if (b.type === 'solar') {
      if (b.month === m && b.day === d) names.push(b.name);
    } else if (!lunar.isLeap && b.month === lunar.month && b.day === lunar.day) {
      names.push(b.name);
    }
  });
  return names;
}

// 某个公历月里的全部生日（打开 / 切换月份时实时计算：农历生日换算成当年对应的公历日），按日升序
// 返回 [{ key, day, dayText, name, tag }]
function getBirthdaysInMonth(year, month) {
  const total = new Date(year, month, 0).getDate();
  const list = [];
  for (let d = 1; d <= total; d++) {
    const lunar = solarToLunar(year, month, d);
    BIRTHDAYS.forEach(b => {
      const hit = b.type === 'solar'
        ? (b.month === month && b.day === d)
        : (!lunar.isLeap && b.month === lunar.month && b.day === lunar.day);
      if (hit) {
        list.push({
          key: d + '-' + b.name,
          day: d,
          dayText: pad2(d),
          name: b.name,
          tag: birthdayTag(b)
        });
      }
    });
  }
  return list;
}

// 某农历年闰哪个月，0 为不闰
function leapMonth(y) {
  return lunarInfo[y - 1900] & 0xf;
}

// 某农历年闰月天数
function leapDays(y) {
  if (leapMonth(y)) {
    return (lunarInfo[y - 1900] & 0x10000) ? 30 : 29;
  }
  return 0;
}

// 某农历年某月天数（非闰月）
function monthDays(y, m) {
  return (lunarInfo[y - 1900] & (0x10000 >> m)) ? 30 : 29;
}

// 某农历年总天数
function yearDays(y) {
  let sum = 348;
  for (let i = 0x8000; i > 0x8; i >>= 1) {
    sum += (lunarInfo[y - 1900] & i) ? 1 : 0;
  }
  return sum + leapDays(y);
}

// 公历转农历，返回 { year, month, day, isLeap }
function solarToLunar(y, m, d) {
  let offset = Math.floor((Date.UTC(y, m - 1, d) - Date.UTC(1900, 0, 31)) / 86400000);
  let i;
  let temp = 0;

  for (i = 1900; i < 2101 && offset > 0; i++) {
    temp = yearDays(i);
    offset -= temp;
  }
  if (offset < 0) {
    offset += temp;
    i--;
  }

  const year = i;
  const leap = leapMonth(i);
  let isLeap = false;

  for (i = 1; i < 13 && offset > 0; i++) {
    if (leap > 0 && i === leap + 1 && isLeap === false) {
      --i;
      isLeap = true;
      temp = leapDays(year);
    } else {
      temp = monthDays(year, i);
    }
    if (isLeap === true && i === leap + 1) {
      isLeap = false;
    }
    offset -= temp;
  }

  if (offset === 0 && leap > 0 && i === leap + 1) {
    if (isLeap) {
      isLeap = false;
    } else {
      isLeap = true;
      --i;
    }
  }
  if (offset < 0) {
    offset += temp;
    --i;
  }

  return {
    year,
    month: i,
    day: offset + 1,
    isLeap
  };
}

function lunarDayName(day) {
  if (day === 10) return '初十';
  if (day === 20) return '二十';
  if (day === 30) return '三十';
  const tens = Math.floor(day / 10);
  const ones = day % 10;
  if (tens === 0) return '初' + LUNAR_DAY_NAMES[ones - 1];
  if (tens === 1) return '十' + LUNAR_DAY_NAMES[ones - 1];
  return '廿' + LUNAR_DAY_NAMES[ones - 1];
}

// ===== 二十四节气：按太阳视黄经实时计算（北京时间），不写死日期 =====
const SOLAR_TERM_NAMES = ['小寒', '大寒', '立春', '雨水', '惊蛰', '春分', '清明', '谷雨', '立夏', '小满', '芒种', '夏至',
  '小暑', '大暑', '立秋', '处暑', '白露', '秋分', '寒露', '霜降', '立冬', '小雪', '大雪', '冬至'];

// 太阳视黄经（度），jd 为儒略日（低精度公式，时刻误差约 10 分钟内，足以确定节气日期）
function sunEclipticLongitude(jd) {
  const t = (jd - 2451545.0) / 36525;
  const l0 = 280.46646 + 36000.76983 * t + 0.0003032 * t * t;
  const m = (357.52911 + 35999.05029 * t - 0.0001537 * t * t) * Math.PI / 180;
  const c = (1.914602 - 0.004817 * t - 0.000014 * t * t) * Math.sin(m)
    + (0.019993 - 0.000101 * t) * Math.sin(2 * m)
    + 0.000289 * Math.sin(3 * m);
  const omega = (125.04 - 1934.136 * t) * Math.PI / 180;
  const lambda = l0 + c - 0.00569 - 0.00478 * Math.sin(omega);
  return ((lambda % 360) + 360) % 360;
}

// 某年第 index 个节气（0 = 小寒，黄经 285°，此后每 15° 一个）的儒略日时刻
function solarTermJd(year, index) {
  const target = (285 + 15 * index) % 360;
  const month = Math.floor(index / 2) + 1;
  // 粗略初值：下半月节气约 21 号，其余约 6 号；迭代逼近黄经恰好等于目标值的时刻
  let jd = Date.UTC(year, month - 1, index % 2 === 0 ? 6 : 21) / 86400000 + 2440587.5;
  for (let i = 0; i < 8; i++) {
    let diff = target - sunEclipticLongitude(jd);
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;
    if (Math.abs(diff) < 0.0001) break;
    jd += diff * 365.2422 / 360;
  }
  return jd;
}

// 某年 24 节气落在北京时间的月 / 日（按年缓存，每年算一次真实日期）
const solarTermCache = {};
function solarTermsOfYear(year) {
  if (solarTermCache[year]) return solarTermCache[year];
  const list = [];
  for (let i = 0; i < 24; i++) {
    const bj = new Date((solarTermJd(year, i) + 8 / 24 - 2440587.5) * 86400000);
    list.push({ month: bj.getUTCMonth() + 1, day: bj.getUTCDate() });
  }
  solarTermCache[year] = list;
  return list;
}

// 某天是不是节气日：是则返回节气名（如「冬至」），否则返回 ''
function getSolarTerm(year, month, day) {
  const terms = solarTermsOfYear(year);
  const first = (month - 1) * 2;
  if (terms[first].month === month && terms[first].day === day) return SOLAR_TERM_NAMES[first];
  if (terms[first + 1].month === month && terms[first + 1].day === day) return SOLAR_TERM_NAMES[first + 1];
  return '';
}

function getSeason(month) {
  if (month >= 3 && month <= 5) return 'spring';
  if (month >= 6 && month <= 8) return 'summer';
  if (month >= 9 && month <= 11) return 'autumn';
  return 'winter';
}

// 获取某天的全部展示信息
function getDayInfo(date) {
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const weekday = date.getDay();

  const seasonKey = getSeason(m);
  const season = SEASONS[seasonKey];
  const lunar = solarToLunar(y, m, d);
  const lunarText = '农历' + (lunar.isLeap ? '闰' : '') + LUNAR_MONTH_NAMES[lunar.month - 1] + '月' + lunarDayName(lunar.day);
  const solarTerm = getSolarTerm(y, m, d);

  // 本周（周一起始）
  const todayIdx = (weekday + 6) % 7;
  const monday = new Date(y, m - 1, d - todayIdx);
  const weekDays = WEEK_LABELS.map((label, i) => {
    const dd = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
    return {
      label,
      num: dd.getDate(),
      isRest: isRestDate(dd),
      badge: getBadge(dd),
      isToday: i === todayIdx
    };
  });

  const isRest = isRestDate(date);

  return {
    dateKey: y + '-' + pad2(m) + '-' + pad2(d),
    season: seasonKey,
    seasonText: season.cn + ' / ' + season.en,
    seal: season.cn,
    phrase: season.phrase,
    topCaption: 'TODAY · ' + pad2(m) + ' / ' + pad2(d),
    dateText: y + ' · ' + pad2(m) + '月',
    day: pad2(d),
    week: WEEK_NAMES[weekday],
    weekEn: WEEK_EN[weekday],
    lunarText,
    solarTerm,
    isRest,
    dayTypeName: isRest ? '休息日' : '工作日',
    dayTypeEn: isRest ? 'DAY OFF' : 'WORKDAY',
    dayTypePhrase: isRest ? '睡到自然醒' : '认真搬砖',
    weekDays
  };
}

module.exports = {
  getDayInfo,
  solarToLunar,
  isRestDate,
  getBadge,
  getMonthGrid,
  getBirthdaysOn,
  getBirthdaysInMonth,
  getSolarTerm
};
