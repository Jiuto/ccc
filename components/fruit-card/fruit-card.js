// components/fruit-card/fruit-card.js

const { fruitOptions } = require('../../utils/options.js');

Component({
  data: {
    resultText: '点击按钮开始选择',
    resultClass: 'result-hint',
    currentResult: '',
    considerList: [],
    showFinalModal: false,
    showInfoModal: false,
    fruitOptions: fruitOptions
  },

  methods: {
    randomPick() {
      const randomIndex = Math.floor(Math.random() * fruitOptions.length);
      const result = fruitOptions[randomIndex];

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
      if (considerList.length >= 10) {
        wx.showToast({ title: '少吃点叭！', icon: 'none' });
        return;
      }
      this.setData({
        considerList: [...considerList, currentResult]
      });
    },

    finalPick() {
      const { considerList } = this.data;

      // 显示最终选择弹窗
      this.setData({
        showFinalModal: true
      });

      // 震动反馈
      wx.vibrateShort({ type: 'heavy' });
    },

    closeFinalModal() {
      this.setData({
        showFinalModal: false
      });
    },

    clearConsider() {
      this.setData({
        considerList: []
      });
    },

    removeConsider(e) {
      const index = e.currentTarget.dataset.index;
      const considerList = [...this.data.considerList];
      considerList.splice(index, 1);
      this.setData({
        considerList
      });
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
