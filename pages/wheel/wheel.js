const { getSeries, getItems, saveItems, resetItems } = require('../../utils/series')

const COLORS = ['#ff7875', '#ff9c4a', '#f5b82e', '#5fc956', '#2fc4bd', '#4c9bff', '#9a6bff', '#f66fb0']
const MAX_ITEMS = 20
const DURATION = 5000   // 转动时长（毫秒），要和 wheel.wxss 里 .rotor 的 transition 时间保持一致

function shorten(s, n) {
  return s.length > n ? s.slice(0, n - 1) + '…' : s
}

Page({
  data: {
    verb: '吃',
    rotation: 0,
    spinning: false,
    result: '',
    sectors: [],
    wheelBg: '#f0f0f0',
    showEdit: false,
    list: [],
    newName: ''
  },

  id: '',
  items: [],
  spinTimer: null,

  onLoad(options) {
    const series = getSeries(options.id)
    if (!series) {
      wx.showToast({ title: '没有找到这个系列', icon: 'none' })
      setTimeout(() => wx.navigateBack(), 1200)
      return
    }
    this.id = series.id
    this.items = getItems(series.id)
    wx.setNavigationBarTitle({ title: series.name })
    this.setData({ verb: series.verb || '吃' })
    this.renderWheel()
  },

  onUnload() {
    if (this.spinTimer) clearTimeout(this.spinTimer)
  },

  /* ---------- 转盘数据 ---------- */

  // 只取权重 > 0 的选项，按权重算出每个扇形的角度（从正上方开始，顺时针）
  getSectors() {
    const valid = this.items.filter(i => i.weight > 0)
    const total = valid.reduce((s, i) => s + i.weight, 0)
    let acc = 0
    const sectors = valid.map((it, i) => {
      const angle = it.weight / total * 360
      const s = { name: it.name, start: acc, end: acc + angle, color: COLORS[i % COLORS.length] }
      acc += angle
      return s
    })
    const n = sectors.length
    if (n) sectors[n - 1].end = 360
    // 首尾相邻的扇形颜色不能一样
    if (n > 1 && sectors[n - 1].color === sectors[0].color) {
      sectors[n - 1].color = COLORS[n % COLORS.length]
    }
    return sectors
  },

  // 生成转盘背景（锥形渐变）和每个扇形上的文字
  renderWheel() {
    const sectors = this.getSectors()
    let wheelBg = '#f0f0f0'
    if (sectors.length) {
      wheelBg = 'conic-gradient(' + sectors.map(s =>
        s.color + ' ' + s.start.toFixed(3) + 'deg, ' + s.color + ' ' + s.end.toFixed(3) + 'deg'
      ).join(', ') + ')'
    }
    this.setData({
      wheelBg,
      sectors: sectors.map(s => {
        const angle = s.end - s.start
        return {
          name: s.name,
          label: shorten(s.name, 6),
          start: Number(s.start.toFixed(3)),
          mid: Number(((s.start + s.end) / 2).toFixed(3)),
          fs: angle >= 30 ? 28 : angle >= 18 ? 24 : 20
        }
      })
    })
  },

  /* ---------- 转动 ---------- */

  spin() {
    if (this.data.spinning) return
    const sectors = this.getSectors()
    if (!sectors.length) {
      wx.showToast({ title: '先长按转盘添加选项吧', icon: 'none' })
      return
    }

    // 在 0~360° 随机取一个落点，扇形越大越容易被取到，这就是"概率"
    const point = Math.random() * 360
    const target = sectors.find(s => point >= s.start && point < s.end) || sectors[sectors.length - 1]
    let t = point
    if (target.end - target.start > 4) {
      t = Math.min(Math.max(t, target.start + 2), target.end - 2)   // 避免停在分割线上
    }

    // 指针在正上方：转盘顺时针转 R 度后，指针指向转盘上 (360 - R) 度的位置
    const cur = this.data.rotation
    const mod = ((cur % 360) + 360) % 360
    const delta = ((360 - t) - mod + 720) % 360
    const rotation = cur + 360 * 6 + delta

    this.setData({ spinning: true, result: '', rotation })

    this.spinTimer = setTimeout(() => {
      this.setData({ spinning: false, result: target.name })
    }, DURATION + 100)
  },

  /* ---------- 编辑选项 ---------- */

  openEdit() {
    if (this.data.spinning) return
    this.refreshList()
    this.setData({ showEdit: true })
  },

  closeEdit() {
    this.setData({ showEdit: false, newName: '' })
  },

  noop() {},

  refreshList() {
    const total = this.items.reduce((s, d) => s + d.weight, 0)
    const list = this.items.map(d => ({
      name: d.name,
      weight: d.weight,
      percent: total ? Math.round(d.weight / total * 1000) / 10 : 0
    }))
    this.setData({ list })
  },

  persist() {
    saveItems(this.id, this.items)
    this.refreshList()
    this.renderWheel()
  },

  onInput(e) {
    this.setData({ newName: e.detail.value })
  },

  add() {
    const name = this.data.newName.trim()
    if (!name) return
    if (this.items.some(d => d.name === name)) {
      wx.showToast({ title: '已经有这个选项啦', icon: 'none' })
      return
    }
    if (this.items.length >= MAX_ITEMS) {
      wx.showToast({ title: '最多 ' + MAX_ITEMS + ' 个选项', icon: 'none' })
      return
    }
    this.items.push({ name, weight: 1 })
    this.setData({ newName: '' })
    this.persist()
  },

  plus(e) {
    const item = this.items[e.currentTarget.dataset.index]
    if (item.weight < 10) {
      item.weight++
      this.persist()
    }
  },

  minus(e) {
    const item = this.items[e.currentTarget.dataset.index]
    if (item.weight > 0) {
      item.weight--
      this.persist()
    }
  },

  remove(e) {
    const index = e.currentTarget.dataset.index
    wx.showModal({
      title: '删除',
      content: '确定删除「' + this.items[index].name + '」吗？',
      success: (res) => {
        if (res.confirm) {
          this.items.splice(index, 1)
          this.persist()
        }
      }
    })
  },

  reset() {
    wx.showModal({
      title: '恢复默认',
      content: '会清掉你添加和修改过的选项，确定吗？',
      success: (res) => {
        if (res.confirm) {
          this.items = resetItems(this.id)
          this.persist()
        }
      }
    })
  }
})