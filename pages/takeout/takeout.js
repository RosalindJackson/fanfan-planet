// pages/takeout/takeout.js
const { SERIES } = require('../../utils/series')

Page({
  data: {
    // 只取方块需要的字段
    series: SERIES.map(({ id, name, icon, desc, color }) => ({ id, name, icon, desc, color }))
  },

  openSeries(e) {
    wx.navigateTo({ url: '/pages/wheel/wheel?id=' + e.currentTarget.dataset.id })
  }
})