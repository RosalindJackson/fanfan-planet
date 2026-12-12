const PREFIX = 'fanfan_wheel_v2_'

// ============ 系列配置：以后加新系列，复制一块改一改就行 ============
// id    ：唯一英文标识，上线后不要再改（用户数据按它存）
// name  ：方块和转盘页标题
// icon  ：方块上的图标（emoji）
// desc  ：方块上的小字说明
// verb  ：结果提示，"今天吃 xxx" / "今天喝 xxx"
// color ：方块渐变色 [起点, 终点]
// items ：转盘默认选项
const SERIES = [
  {
    id: 'fastfood',
    name: '快餐系列',
    icon: '🍔',
    desc: '肯德基 · 麦当劳 · 汉堡王…',
    verb: '吃',
    color: ['#ffb347', '#ff7e5f'],
    items: ['肯德基', '麦当劳', '汉堡王', '华莱士', '塔斯汀', '德克士', '必胜客',  '赛百味', '乡村基', '老乡鸡', 
    '大米先生', '杨国福麻辣烫', '郑恩强麻辣烫', '刘文祥麻辣烫',
    '小菜园', '绿茶餐厅', '螺狮粉','新疆炒米粉',
    '海底捞',  '比格比萨','寿司郎', '滨寿司',  '味千拉面', 
    '和府捞面', '达美乐', '尊宝比萨', '萨莉亚', 
    '西贝莜面村', '必胜客']
  },
  {
    id: 'drink',
    name: '饮品系列',
    icon: '🧋',
    desc: '蜜雪冰城 · 古茗 · 瑞幸…',
    verb: '喝',
    color: ['#7ed6a5', '#36b9cc'],
    items: [    '蜜雪冰城', '古茗', '茶百道', '沪上阿姨', 
    '喜茶', '奈雪的茶', '霸王茶姬', 'CoCo都可', '一点点',
     '书亦烧仙草', '益禾堂', '茶颜悦色', '快乐番薯', 
    '爷爷不泡茶', '柠季', '茉莉奶白','茉酸奶',  '茶话弄',
    '7分甜', '茶屿水果茶',
    '茉酸奶', '哈根达斯', 
    '瑞幸咖啡', '库迪咖啡', '星巴克','幸运咖']
  },

  {
    id: 'custom',
    name: '自定义系列',
    icon: '✨',
    desc: '想随机什么，自己来添加',
    verb: '选中',
    color: ['#a18cd1', '#fbc2eb'],
    items: []
  }
]
// ====================================================================

function getSeries(id) {
  return SERIES.find(s => s.id === id)
}

function defaultItems(id) {
  const s = getSeries(id)
  return s ? s.items.map(name => ({ name, weight: 1 })) : []
}

function getItems(id) {
  let items = wx.getStorageSync(PREFIX + id)
  if (!items) {
    items = defaultItems(id)
    wx.setStorageSync(PREFIX + id, items)
  }
  return items
}

function saveItems(id, items) {
  wx.setStorageSync(PREFIX + id, items)
}

function resetItems(id) {
  const items = defaultItems(id)
  wx.setStorageSync(PREFIX + id, items)
  return items
}

module.exports = { SERIES, getSeries, getItems, saveItems, resetItems }