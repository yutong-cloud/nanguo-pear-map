import { businessNodes } from "./operationsData.js"

const segments = 48
const sides = 6
const indicesPerSegment = sides * 6

export function createOperationsTransport(world, {
  Group, Vector3, Mesh, MeshBasicMaterial, BufferGeometry, TubeGeometry,
  QuadraticBezierCurve3, DoubleSide, AdditiveBlending,
}) {
  const group = new Group()
  group.visible = false
  group.rotation.x = -Math.PI / 2
  group.position.y = world.depth + 0.44
  world.flyLineGroup = group
  world.scene.add(group)

  const place = coordinates => {
    const [x, y] = world.geoProjection(coordinates)
    return new Vector3(x, -y, 0)
  }
  const origin = place(world.flyLineCenter)
  const [source, dalian] = businessNodes
  const { features } = JSON.parse(world.assets.instance.getResource("mapJson"))
  const destinations = [
    { name: dalian.city, coordinates: dalian.coordinates, priority: true },
    ...features
      .filter(({ properties }) => properties.name !== source.city && properties.name !== dalian.city)
      .map(({ properties }) => ({
        name: properties.name,
        coordinates: properties.centroid ?? properties.center,
      })),
  ]

  const glow = (color, opacity) => new MeshBasicMaterial({
    color, opacity, transparent: true, side: DoubleSide, blending: AdditiveBlending,
    depthTest: false, depthWrite: false, fog: false,
  })
  const mesh = (geometry, material, parent, order) => {
    const item = new Mesh(geometry, material)
    item.renderOrder = order
    parent.add(item)
    return item
  }
  const ringPoints = []
  const ringPoint = (radius, angle) => new Vector3(radius * Math.cos(angle), radius * Math.sin(angle), 0)
  for (let step = 0; step < 40; step++) {
    const angle = step * Math.PI / 20
    const next = (step + 1) * Math.PI / 20
    ringPoints.push(
      ringPoint(0.84, angle), ringPoint(1, angle), ringPoint(1, next),
      ringPoint(0.84, angle), ringPoint(1, next), ringPoint(0.84, next),
    )
  }
  const ringGeometry = new BufferGeometry().setFromPoints(ringPoints)
  const arrowGeometry = new BufferGeometry().setFromPoints([
    [0.44, 0], [-0.29, 0.26], [-0.12, 0],
    [0.44, 0], [-0.12, 0], [-0.29, -0.26],
  ].map(([x, y]) => new Vector3(x, y, 0)))

  const ring = (parent, at, color, opacity, radius) => {
    const item = mesh(ringGeometry, glow(color, opacity), parent, 22)
    item.position.copy(at)
    item.scale.setScalar(radius)
    return item
  }
  const launchRings = Array.from({ length: 2 }, () => ring(group, origin, 0x63fff0, 0, 0.16))
  const routes = destinations.map(({ name, coordinates, priority }, index) => {
    const end = place(coordinates)
    const distance = origin.distanceTo(end)
    const bend = priority ? 0.18 : (index % 2 ? 0.10 : -0.10)
    const control = origin.clone().lerp(end, 0.5)
    control.x -= (end.y - origin.y) * bend
    control.y += (end.x - origin.x) * bend
    control.z = Math.min(3.4, 0.68 + distance * 0.46 + (priority ? 0.38 : 0))
    const curve = new QuadraticBezierCurve3(origin, control, end)
    const color = priority ? 0xffbb55 : 0x37caff
    const tube = radius => new TubeGeometry(curve, segments, radius, sides, false)
    const route = new Group()
    route.name = name
    group.add(route)
    mesh(tube(priority ? 0.037 : 0.022), glow(color, priority ? 0.32 : 0.12), route, 20)
    const wake = mesh(tube(priority ? 0.062 : 0.041), glow(color, 0.46), route, 21)
    const core = mesh(tube(priority ? 0.026 : 0.018), glow(priority ? 0xffe6a6 : 0x9af8ff, 0.9), route, 22)
    const arrow = new Group()
    arrow.scale.setScalar(priority ? 0.94 : 0.71)
    route.add(arrow)
    const halo = mesh(arrowGeometry, glow(color, 0.3), arrow, 24)
    halo.scale.setScalar(1.35)
    mesh(arrowGeometry, glow(priority ? 0xffedbd : 0xb3ffff, 1), arrow, 25)
    ring(route, end, color, priority ? 0.48 : 0.28, priority ? 0.22 : 0.14)
    const arrival = ring(route, end, color, 0, 0.12)
    wake.visible = core.visible = arrow.visible = false
    return {
      curve, wake, core, arrow, arrival, priority,
      delay: priority ? 0 : 0.22 + 0.33 * (index - 1),
      period: priority ? 3.45 : 7.5,
      duration: Math.min(2.95, 0.92 + distance * 0.28),
    }
  })

  const tangent = new Vector3()
  let startedAt
  world.time.on("tick", (_delta, elapsed) => {
    if (!group.visible) return
    startedAt ??= elapsed
    const time = elapsed - startedAt
    for (const [index, pulse] of launchRings.entries()) {
      const phase = ((time + index * 0.55) % 1.1) / 1.1
      pulse.scale.setScalar(0.13 + phase * 0.71)
      pulse.material.opacity = 0.84 * (1 - phase) ** 2
    }
    for (const { curve, wake, core, arrow, arrival, priority, delay, period, duration } of routes) {
      const phase = (time - delay) % period
      const flying = phase >= 0 && phase < duration
      wake.visible = core.visible = arrow.visible = flying
      if (flying) {
        const progress = phase / duration
        const head = Math.floor(progress * segments)
        const wakeStart = Math.max(0, head - 11)
        const coreStart = Math.max(0, head - 6)
        wake.geometry.setDrawRange(wakeStart * indicesPerSegment, (head - wakeStart) * indicesPerSegment)
        core.geometry.setDrawRange(coreStart * indicesPerSegment, (head - coreStart) * indicesPerSegment)
        curve.getPointAt(progress, arrow.position)
        curve.getTangentAt(progress, tangent)
        arrow.rotation.set(0, -Math.atan2(tangent.z, Math.hypot(tangent.x, tangent.y)),
          Math.atan2(tangent.y, tangent.x), "ZYX")
      }
      const landing = (phase - duration) / 0.75
      arrival.visible = landing >= 0 && landing < 1
      if (arrival.visible) {
        arrival.scale.setScalar(0.12 + landing * (priority ? 0.6 : 0.44))
        arrival.material.opacity = (priority ? 0.95 : 0.72) * (1 - landing)
      }
    }
  })
}
