export const dashboardTitle = "鞍梨动力 · 南果梨产销运营大屏"
export const dashboardSubtitle = "Nanguo Pear Supply & Sales Dashboard"
export const demoPeriod = "采收季六周 · 运营演示"
export const mapRegion = "鞍山·南果梨产地｜辽宁省 14 个地级市"

export const topNavigation = ["产地收购", "冷库仓储", "加工排产", "订单履约", "渠道销售", "助农成效"]
export const bottomNavigation = ["运营总览", "原料收储", "加工转化", "销售履约"]

export const projectTotals = [
  { icon: "xiaoshoujine", zh: "项目运营总收入", en: "项目阶段累计", value: 25.7, unit: "万元", decimals: 1 },
  { icon: "zongxiaoliang", zh: "累计带动农户增收", en: "项目阶段累计", value: 7, unit: "万元", decimals: 0, prefix: "约" },
]

export const weeks = ["第1周", "第2周", "第3周", "第4周", "第5周", "第6周"]

const sent = 12
const fresh = 6.4
const processing = 4.4
const consumed = 3
const allocated = 0.4

export const qualified = Number((fresh + processing).toFixed(2))
export const coldStock = Number((processing - consumed).toFixed(2))
export const pending = Number((coldStock - allocated).toFixed(2))
export const useProgress = 100 * consumed / processing

export const inspection = [
  { name: "送验", value: sent },
  { name: "合格", value: qualified },
  { name: "鲜销", value: fresh },
  { name: "加工", value: processing },
  { name: "退回", value: Number((sent - qualified).toFixed(2)) },
]

export const processingReasons = [
  { name: "规格偏小", fullName: "规格偏小", value: 50 },
  { name: "果形不规则", fullName: "果形不规则", value: 25 },
  { name: "表皮擦痕", fullName: "轻微表皮擦痕", value: 15 },
  { name: "鲜销转加工", fullName: "鲜销备货转加工", value: 10 },
]

export const weeklyStock = [0.6, 1.4, 2.2, 2.5, 2.0, coldStock]
export const processingProgress = [
  { name: "加工入库", value: processing },
  { name: "制浆领用", value: consumed },
  { name: "冷库待加工", value: coldStock },
  { name: "已排待领", value: allocated },
  { name: "待排产", value: pending },
]

export const weeklyDeals = [1000, 1200, 1700, 2000, 2600, 3500]
export const weeklyShipments = [600, 800, 1100, 1500, 1800, 2600]
const sum = values => values.reduce((total, value) => total + value, 0)
export const orderTotal = sum(weeklyDeals)

export const fulfillment = [
  { name: "已确认", value: orderTotal },
  { name: "已分配库存", value: 10200 },
  { name: "已发货", value: sum(weeklyShipments) },
  { name: "已签收", value: 7200 },
]

export const channels = [
  { name: "电商零售", goal: 5000, value: 4800 },
  { name: "跑团校园", goal: 3200, value: 3000 },
  { name: "赛事团购", goal: 2600, value: 2400 },
  { name: "门店经销", goal: 2000, value: 1800 },
]
export const channelTotal = sum(channels.map(channel => channel.value))

export const formatTons = value => value.toFixed(2) + " 吨"
export const formatUnits = value => value.toLocaleString("zh-CN") + " 支"

export const businessNodes = [
  {
    city: "鞍山市",
    label: "鞍山·海城｜原料收储",
    title: "鞍山·海城收储点",
    coordinates: [122.685176, 40.882548],
    rows: [
      { label: "加工果库存", value: formatTons(coldStock) },
      { label: "已排产待领用", value: formatTons(allocated) },
      { label: "待排产", value: formatTons(pending) },
    ],
  },
  {
    city: "大连市",
    label: "大连｜校园与赛事销售",
    title: "大连｜校园与赛事销售",
    coordinates: [121.618622, 38.91459],
    description: "与鞍山原料收储相连的校园与赛事销售场景。",
  },
]
