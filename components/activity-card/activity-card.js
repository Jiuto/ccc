// components/activity-card/activity-card.js

const { activityOptions } = require('../../utils/options.js');
const { rollPick, stopRoll } = require('../../utils/util.js');

Component({
  data: {
    resultText: '点击按钮开始选择',
    resultClass: 'result-hint',
    considerList: [],
    currentResult: '',
    finalResult: '',
    showInfoModal: false,
    activityOptions: activityOptions
  },

  lifetimes: {
    detached() {
      stopRoll(this);
    }
  },

  methods: {
    randomPick() {
      const randomIndex = Math.floor(Math.random() * activityOptions.length);
      const result = activityOptions[randomIndex];

      // 抽签滚动：先快速轮播候选文字，定格后再写入当前结果
      rollPick(this, activityOptions, result, text => {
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
      const { currentResult, considerList } = this.data;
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
      this.setData({
        considerList: [...considerList, currentResult],
        finalResult: ''
      });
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
        finalResult: ''
      });
    },

    removeConsider(e) {
      const index = e.currentTarget.dataset.index;
      const considerList = [...this.data.considerList];
      considerList.splice(index, 1);
      this.setData({
        considerList,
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
