// index.js
const { TYPES, getMenu, pickWeighted } = require('../../utils/data')

Page({
  data: {
    types: TYPES,
    current: TYPES[1],
    count: 0,
    result: '?',
    rolling: false
  },

  timer: null,

  onShow() {
    // 从编辑页返回后刷新菜品数量
    const saved = wx.getStorageSync('current_type')
    const current = saved && TYPES.includes(saved) ? saved : this.data.current
    this.setData({ current })
    this.refreshCount()
  },

  onHide() { this.stopTimer() },
  onUnload() { this.stopTimer() },

  stopTimer() {
    if (this.timer) {
      clearInterval(this.timer)
      this.timer = null
      this.setData({ rolling: false })
    }
  },

  refreshCount() {
    const list = getMenu()[this.data.current] || []
    this.setData({ count: list.length })
  },

  selectType(e) {
    if (this.data.rolling) return
    const current = e.currentTarget.dataset.type
    wx.setStorageSync('current_type', current)
    this.setData({ current, result: '?' })
    this.refreshCount()
  },

  goEdit() {
    if (this.data.rolling) return
    wx.navigateTo({
      url: '/pages/edit/edit?type=' + encodeURIComponent(this.data.current)
    })
  },

  pick() {
    if (this.data.rolling) return
    const list = getMenu()[this.data.current] || []
    const final = pickWeighted(list)
    if (!final) {
      wx.showToast({ title: '这个类型还没有可抽的菜，去编辑添加吧', icon: 'none' })
      return
    }
    const names = list.map(d => d.name)
    let count = 0
    this.setData({ rolling: true })
    this.timer = setInterval(() => {
      count++
      if (count >= 15) {
        clearInterval(this.timer)
        this.timer = null
        this.setData({ result: final.name, rolling: false })
      } else {
        this.setData({ result: names[Math.floor(Math.random() * names.length)] })
      }
    }, 80)
  }
})
