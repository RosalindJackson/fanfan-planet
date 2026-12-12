// pages/edit/edit.js
const { TYPES, getMenu, saveMenu } = require('../../utils/data')

Page({
  data: {
    types: TYPES,
    current: TYPES[0],
    list: [],
    newName: ''
  },

  menu: null,

  onLoad(options) {
    const type = options.type ? decodeURIComponent(options.type) : ''
    this.menu = getMenu()
    this.setData({ current: TYPES.includes(type) ? type : TYPES[0] })
    this.render()
  },

  // 把当前类型的数据（带概率百分比）渲染到页面
  render() {
    const arr = this.menu[this.data.current] || []
    const total = arr.reduce((s, d) => s + d.weight, 0)
    const list = arr.map(d => ({
      name: d.name,
      weight: d.weight,
      percent: total ? (Math.round(d.weight / total * 1000) / 10) : 0
    }))
    this.setData({ list })
  },

  save() {
    saveMenu(this.menu)
    this.render()
  },

  switchType(e) {
    this.setData({ current: e.currentTarget.dataset.type, newName: '' })
    wx.setStorageSync('current_type', e.currentTarget.dataset.type)
    this.render()
  },

  onInput(e) {
    this.setData({ newName: e.detail.value })
  },

  add() {
    const name = this.data.newName.trim()
    if (!name) return
    const arr = this.menu[this.data.current]
    if (arr.some(d => d.name === name)) {
      wx.showToast({ title: '已经有这道菜啦', icon: 'none' })
      return
    }
    arr.push({ name, weight: 1 })
    this.setData({ newName: '' })
    this.save()
  },

  plus(e) {
    const item = this.menu[this.data.current][e.currentTarget.dataset.index]
    if (item.weight < 10) {
      item.weight++
      this.save()
    }
  },

  minus(e) {
    const item = this.menu[this.data.current][e.currentTarget.dataset.index]
    if (item.weight > 0) {
      item.weight--
      this.save()
    }
  },

  remove(e) {
    const index = e.currentTarget.dataset.index
    const arr = this.menu[this.data.current]
    wx.showModal({
      title: '删除',
      content: `确定删除「${arr[index].name}」吗？`,
      success: (res) => {
        if (res.confirm) {
          arr.splice(index, 1)
          this.save()
        }
      }
    })
  }
})