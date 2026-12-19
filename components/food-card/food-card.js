// components/food-card/food-card.js

const { mealTypes } = require('../../utils/options.js');
const { rollPick, stopRoll } = require('../../utils/util.js');

Component({
  data: {
    typeOptions: ['在公司吃', '在家吃 (单人版)', '在家吃 (双人版)', '出去吃'],
    typeIndex: 0,
    resultText: '点击按钮开始选择',
    resultClass: 'result-hint',
    considerList: [],
    considerSet: {},
    currentResult: '',
    finalResult: '',
    showInfoModal: false,
    mealTypes: mealTypes
  },

  lifetimes: {
    detached() {
      stopRoll(this);
    }
  },

  methods: {
    onMealTypeChange(e) {
      this.setData({
        typeIndex: e.detail.value
      });
    },

    randomPick() {
      const typeIndex = this.data.typeIndex;
      const options = mealTypes[typeIndex].options;

      const randomIndex = Math.floor(Math.random() * options.length);
      const result = options[randomIndex];

      // 抽签滚动：先快速轮播候选文字，定格后再写入当前结果
      rollPick(this, options, result, text => {
        this.setData({
          resultText: text,
          resultClass: 'result-text rolling',
          currentResult: ''
        });
      }, () => {
        this.setData({
          resultClass: 'result-text',
          currentResult: result
        });
        wx.vibrateShort({ type: 'light', fail: () => {} });
      });
    },

    addToConsider() {
      const { currentResult, considerList, considerSet } = this.data;
      if (!currentResult) {
        wx.showToast({ title: '请先随机选择', icon: 'none' });
        return;
      }
      if (considerList.includes(currentResult)) {
        wx.showToast({ title: '已经在列表中了', icon: 'none' });
        return;
      }
      if (considerList.length >= 5) {
        wx.showToast({ title: '别什么都想要', icon: 'none' });
        return;
      }
      const newSet = Object.assign({}, considerSet);
      newSet[currentResult] = true;
      this.setData({
        considerList: [...considerList, currentResult],
        considerSet: newSet,
        finalResult: ''
      });
    },

    toggleFromModal(e) {
      const item = e.currentTarget.dataset.item;
      const { considerList, considerSet } = this.data;
      if (considerSet[item]) {
        const newSet = Object.assign({}, considerSet);
        delete newSet[item];
        this.setData({
          considerList: considerList.filter(name => name !== item),
          considerSet: newSet,
          finalResult: ''
        });
        wx.showToast({ title: '已取消', icon: 'none', duration: 600 });
        return;
      }
      if (considerList.length >= 5) {
        wx.showToast({ title: '别什么都想要', icon: 'none' });
        return;
      }
      const newSet = Object.assign({}, considerSet);
      newSet[item] = true;
      this.setData({
        considerList: [...considerList, item],
        considerSet: newSet,
        finalResult: ''
      });
      wx.showToast({ title: '已加入候选', icon: 'success', duration: 800 });
    },

    finalPick() {
      const { considerList } = this.data;
      if (considerList.length === 0) {
        wx.showToast({ title: '请先添加候选项', icon: 'none' });
        return;
      }
      const randomIndex = Math.floor(Math.random() * considerList.length);
      const result = considerList[randomIndex];
      this.setData({
        finalResult: result
      });
      this.triggerEvent('celebrate', { result });
      wx.vibrateShort({ type: 'heavy' });
    },

    clearConsider() {
      this.setData({
        considerList: [],
        considerSet: {},
        finalResult: ''
      });
    },

    removeConsider(e) {
      const index = e.currentTarget.dataset.index;
      const considerList = [...this.data.considerList];
      const removed = considerList.splice(index, 1)[0];
      const newSet = Object.assign({}, this.data.considerSet);
      delete newSet[removed];
      this.setData({
        considerList,
        considerSet: newSet,
        finalResult: ''
      });
    },

    confirmChoice() {
      const { currentResult } = this.data;
      if (!currentResult) {
        wx.showToast({ title: '请先随机选择', icon: 'none' });
        return;
      }
      this.triggerEvent('celebrate', { result: currentResult });
      wx.vibrateShort({ type: 'heavy' });
    },

    showInfo() {
      this.setData({
        showInfoModal: true
      });
    },

    closeInfoModal() {
      this.setData({
        showInfoModal: false
      });
    }
  }
});
