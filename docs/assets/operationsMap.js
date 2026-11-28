import { businessNodes } from "./operationsData.js"

export function addOperationsMapLabels(world, { Group, Vector3, Sprite, SpriteMaterial }) {
  const group = new Group()
  group.rotation.x = -Math.PI / 2
  group.visible = false
  world.scene.add(group)
  world.InfoPointGroup = group

  const { features } = JSON.parse(world.assets.instance.getResource("mapJson"))
  const businessCities = new Set(businessNodes.map(node => node.city))
  const labels = world.label3d
  const place = (coordinates, height) => {
    const [x, y] = world.geoProjection(coordinates)
    return new Vector3(x, -y, height)
  }

  for (const { properties } of features) {
    if (businessCities.has(properties.name)) continue
    const label = labels.create("", "operations-city-label", true)
    label.init("", place(properties.centroid ?? properties.center, world.depth + 0.51))
    label.element.textContent = properties.name
    labels.setLabelStyle(label, 0.011)
    label.setParent(group)
  }

  const texture = world.assets.instance.getResource("point")
  const popups = new Map()
  world.showOperationsNode = (city, toggle = false) => {
    const selected = popups.get(city)
    if (!selected || !group.visible) return
    const next = !toggle || !selected.popup.visible
    for (const entry of popups.values()) {
      entry.popup.visible = entry === selected && next
      entry.button.setAttribute("aria-expanded", String(entry.popup.visible))
    }
  }

  for (const [i, data] of businessNodes.entries()) {
    const sprite = new Sprite(new SpriteMaterial({
      map: texture, color: i === 0 ? 0x77fbf5 : 0x73d0ff,
      fog: false, transparent: true, depthTest: false,
    }))
    const scale = i === 0 ? 0.95 : 0.65
    sprite.scale.setScalar(scale)
    sprite.position.copy(place(data.coordinates, world.depth + 0.7))
    sprite.renderOrder = 23
    group.add(sprite)

    const marker = labels.create("", "operations-map-node", true)
    marker.init('<button type="button" aria-expanded="false"></button>', place(data.coordinates, world.depth + 1.08))
    labels.setLabelStyle(marker, 0.017, "x", Math.PI / 2, "auto")
    marker.setParent(group)
    const button = marker.element.querySelector("button")
    button.textContent = data.label

    const popup = labels.create("", "operations-map-popup", true)
    popup.init("", place(data.coordinates, world.depth + (i === 0 ? 2.85 : 2.42)))
    const title = document.createElement("strong")
    title.textContent = data.title
    popup.element.append(title)
    if (data.rows) {
      const rows = document.createElement("dl")
      for (const { label, value } of data.rows) {
        const key = document.createElement("dt")
        const amount = document.createElement("dd")
        key.textContent = label
        amount.textContent = value
        rows.append(key, amount)
      }
      popup.element.append(rows)
      const foot = document.createElement("small")
      foot.textContent = "演示数据"
      popup.element.append(foot)
    } else {
      const detail = document.createElement("p")
      detail.textContent = data.description
      popup.element.append(detail)
    }
    labels.setLabelStyle(popup, 0.018)
    popup.setParent(group)
    popup.visible = false
    popups.set(data.city, { popup, button })
    button.addEventListener("click", () => world.showOperationsNode(data.city, true))
  }
}
