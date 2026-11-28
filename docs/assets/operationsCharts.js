import {
  weeks, inspection, processingReasons, weeklyStock, processingProgress, useProgress,
  fulfillment, orderTotal, channels, channelTotal, weeklyDeals, weeklyShipments,
  formatTons, formatUnits,
} from "./operationsData.js"

const cyan = "#73D0FF"
const teal = "#4DFFB5"
const ringColors = ["#17E6C3", "#40CFFF", "#1979FF", "#FFC472"]
const ringDark = ["#0B4D2C", "#034180", "#17346B", "#996926"]
const axisLabel = { color: "#CFDAE6", fontSize: 10, interval: 0 }
const gradient = (top, bottom) => ({
  type: "linear", x: 0, y: 0, x2: 0, y2: 1,
  colorStops: [{ offset: 0, color: top }, { offset: 1, color: bottom }],
})
const tooltip = (formatter, trigger = "axis") => ({
  trigger, formatter, confine: true, backgroundColor: "rgba(6,19,34,0.97)",
  borderColor: "#4B87A6", padding: [7, 9], textStyle: { color: "#EAFBFF", fontSize: 11 },
  extraCssText: "white-space:normal;max-width:275px;line-height:1.55",
})
const unitTitle = text => ({ text, left: "5%", top: 4, textStyle: { color: "#BEE9F6", fontSize: 10 } })
const metricTitle = text => ({ ...unitTitle(text), left: undefined, right: 16, textStyle: { color: "#84FFE6", fontSize: 12 } })
const legend = names => ({
  top: 3, right: 16, icon: "circle", itemWidth: 8, itemHeight: 8,
  data: names, selectedMode: false, textStyle: { color: "#CFDAE6", fontSize: 11 },
})
const axes = (labels, unit, max) => ({
  title: unitTitle(unit),
  grid: { left: 41, right: 18, top: 33, bottom: 25 },
  xAxis: {
    type: "category", data: labels, axisLabel, axisTick: { show: false },
    axisLine: { show: false },
  },
  yAxis: {
    type: "value", max, minInterval: unit === "支" ? 1 : 0.1,
    axisTick: { show: false }, axisLine: { show: false },
    axisLabel: { color: "#8B9EA4", fontSize: 9 },
    splitLine: { lineStyle: { type: "dashed", color: "rgba(198,238,255,.28)", width: 0.5 } },
  },
})
const names = data => data.map(item => item.name)
const values = data => data.map(item => item.value)
const valueTooltip = (format, note) => tooltip(items => {
  const item = items[0]
  return item.name + " " + format(item.value) + (note ? "<br>" + note : "")
})
const comparisonTooltip = tooltip(items =>
  [items[0].axisValue, ...items.map(item => item.marker + item.seriesName + " " + formatUnits(item.value))].join("<br>")
)
const lineSeries = (name, data, color, fill) => ({
  name, data, type: "line", smooth: true, symbol: "circle", symbolSize: 6,
  showSymbol: false, itemStyle: { color },
  lineStyle: { color, width: 2, shadowColor: color, shadowBlur: 7 },
  areaStyle: fill ? { color: gradient("rgba(25,255,236,0.32)", "rgba(51,153,255,0)") } : undefined,
})
const barLabel = formatter => ({
  show: true, color: "#E8FAFF", fontSize: 10, position: "top", distance: 5, formatter,
})

function inspectionOption() {
  return {
    ...axes(names(inspection), "吨", 14),
    tooltip: valueTooltip(value => value.toFixed(1) + " 吨", "送验量分为验收合格和退回，合格果再分流至鲜销和加工。"),
    series: [{
      name: "验收与分流", type: "bar", data: values(inspection), barWidth: 4,
      showBackground: true, backgroundStyle: { color: "rgba(122,140,153,.15)" },
      label: barLabel(item => item.value.toFixed(1)),
      itemStyle: { borderRadius: 2, color: gradient("#19FFC6", "#33AAFF") },
    }],
  }
}

function coldStockOption() {
  return {
    ...axes(weeks, "吨", 3),
    title: [unitTitle("吨"), metricTitle("在库 " + formatTons(weeklyStock[5]))],
    tooltip: valueTooltip(formatTons),
    series: [lineSeries("周末在库", weeklyStock, cyan, true)],
  }
}

function processingOption() {
  return {
    ...axes(names(processingProgress), "吨", 5.5),
    title: [unitTitle("吨"), metricTitle("制浆领用进度 " + useProgress.toFixed(1) + "%")],
    tooltip: valueTooltip(formatTons, "制浆领用进度 3.00 ÷ 4.40。已排待领与待排产拆分 1.40 吨待加工库存。"),
    series: [{
      name: "转加工进度", type: "pictorialBar",
      symbol: "path://M0,10 L10,10 C5.5,10 5.5,5 5,0 C4.5,5 4.5,10 0,10 z",
      symbolSize: ["70%", "100%"],
      label: barLabel(item => item.value.toFixed(2)),
      data: processingProgress.map((item, i) => ({
        value: item.value,
        itemStyle: { color: gradient(i % 2 ? "#19FFC6" : "#40AFFF", "rgba(64,175,255,.1)") },
      })),
    }],
  }
}

function fulfillmentOption() {
  return {
    grid: { left: 86, right: 106, top: 12, bottom: 12 },
    xAxis: { type: "value", min: 0, max: orderTotal, show: false },
    yAxis: {
      type: "category", inverse: true, data: names(fulfillment), axisTick: { show: false },
      axisLine: { show: false }, axisLabel: { ...axisLabel, fontSize: 11 },
    },
    tooltip: valueTooltip(formatUnits, "各环节均以已确认订单量 12,000 支为基准。"),
    series: [{
      name: "订单履约", type: "bar", barWidth: 8, showBackground: true,
      backgroundStyle: { color: "rgba(115,208,255,.16)", borderRadius: 3 },
      itemStyle: { color: gradient(cyan, "#034180"), borderRadius: 3 },
      label: {
        show: true, position: "right", color: "#DCFAFF", fontSize: 10,
        formatter: item => formatUnits(item.value) + "（" + (100 * item.value / orderTotal).toFixed(0) + "%）",
      },
      data: values(fulfillment),
    }],
  }
}

function salesDonutOption() {
  return {
    tooltip: tooltip(item => item.name + "<br>" + formatUnits(item.value) + "（" + item.percent + "%）", "item"),
    series: [{
      name: "渠道销量", type: "pie", radius: ["55%", "72%"], label: { show: false },
      itemStyle: { borderWidth: 4, borderColor: "#1A394D" },
      data: channels.map((item, i) => ({
        name: item.name, value: item.value, itemStyle: { color: gradient(ringColors[i], ringDark[i]) },
      })),
    }],
  }
}

function weeklySalesOption() {
  return {
    ...axes(weeks, "支", 4000),
    color: [cyan, teal], legend: legend(["净成交", "发货"]), tooltip: comparisonTooltip,
    series: [lineSeries("净成交", weeklyDeals, cyan), lineSeries("发货", weeklyShipments, teal)],
  }
}

function channelTargetsOption() {
  return {
    ...axes(names(channels), "支", 6000),
    color: [teal, cyan], legend: legend(["目标", "实际"]), tooltip: comparisonTooltip,
    series: [
      { name: "目标", type: "bar", data: channels.map(item => item.goal), barWidth: 5, itemStyle: { color: gradient(teal, "#0B6360") } },
      { name: "实际", type: "bar", data: values(channels), barWidth: 5, barGap: "100%", itemStyle: { color: gradient(cyan, "#25567A") } },
    ],
  }
}

export const operationPanels = [
  { id: "inspection", side: "left", title: "南果梨验收与分流", option: inspectionOption },
  { id: "reasons", side: "left", title: "转加工原因", pie: "reasons" },
  { id: "storage", side: "left", title: "加工用果冷库库存", option: coldStockOption },
  { id: "processing", side: "left", title: "鲜销受限果转加工进度", option: processingOption },
  { id: "fulfillment", side: "right", title: "能量胶订单履约", option: fulfillmentOption },
  { id: "channels", side: "right", title: "能量胶渠道销量占比", option: salesDonutOption, pie: "sales" },
  { id: "weekly-sales", side: "right", title: "周成交与发货趋势", option: weeklySalesOption },
  { id: "targets", side: "right", title: "渠道销量目标达成", option: channelTargetsOption },
]

export function makeOperationPanel(panel, { h, Card, Chart, Pie }) {
  return {
    setup() {
      const option = panel.option?.()
      const renderChart = () => h(Chart, { option, autoresize: true })
      const pieCenter = (value, label) => h("div", { class: "operations-pie-center" }, [
        h("strong", value), h("span", label),
      ])
      const renderLegend = (items, tooltipFor, percentFor) => h("div", { class: "operations-legend" },
        items.map((item, i) => h("div", {
          key: item.name, class: "operations-legend-row", title: tooltipFor(item),
        }, [
          h("span", { class: "operations-legend-color", style: { borderColor: ringColors[i] } }),
          h("span", item.name), h("b", percentFor(item)),
        ]))
      )

      function renderReasons() {
        const total = processingProgress[0].value
        const note = "仅统计验收合格的加工用果，每批按主要原因归类。"
        const description = item => item.fullName + " " + item.value + "%，" + formatTons(total * item.value / 100) + "。" + note
        return h("div", { class: "operations-pie-layout" }, [
          h("div", { class: "operations-pie-3d", title: note }, [
            h(Pie, { data: processingReasons, colors: ringColors, opacity: 0.6, delay: 3000, class: "operations-pie-canvas" }, {
              default: ({ data }) => h("div", { class: "operations-pie-hover", title: description(data) }, [
                pieCenter(formatTons(total), "加工用果"),
                h("span", { class: "operations-pie-detail" }, data.fullName + " " + data.value + "%"),
              ]),
            }),
          ]),
          renderLegend(processingReasons, description, item => item.value + "%"),
        ])
      }

      function renderSales() {
        return h("div", { class: "operations-pie-layout" }, [
          h("div", { class: "population-proportion-chart operations-pie-sales" }, [
            renderChart(),
            h("div", { class: "operations-pie-sales-caption" }, [pieCenter(formatUnits(channelTotal), "净成交")]),
          ]),
          renderLegend(channels, item => item.name + " " + formatUnits(item.value),
            item => (100 * item.value / channelTotal).toFixed(0) + "% · " + formatUnits(item.value)),
        ])
      }

      const render = panel.pie === "reasons" ? renderReasons : panel.pie === "sales" ? renderSales : renderChart
      return () => h("div", { class: panel.side + "-card", id: "operations-" + panel.id }, [
        h(Card, { title: panel.title }, { default: render }),
      ])
    },
  }
}
