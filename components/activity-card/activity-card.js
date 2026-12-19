// components/activity-card/activity-card.js

const { activityOptions } = require('../../utils/options.js');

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

  methods: {
    randomPick() {
      const randomIndex = Math.floor(Math.random() * activityOptions.length);
      const result = activityOptions[randomIndex];

      this.setData({
        resultText: result,
        resultClass: 'result-text',
        currentResult: result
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
