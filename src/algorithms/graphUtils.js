export function validateGraph(nodes, roads) {
  const ids = new Set(nodes.map((node) => node.id))
  if (ids.size !== nodes.length) throw new Error('Location IDs must be unique.')
  for (const road of roads) {
    if (!ids.has(road.from) || !ids.has(road.to) || road.from === road.to) {
      throw new Error('Every road must connect two different existing locations.')
    }
    if (!Number.isFinite(Number(road.distance)) || Number(road.distance) <= 0) {
      throw new Error('Road distances must be positive numbers.')
    }
  }
}

export function createAdjacency(nodes, roads) {
  const adjacency = new Map(nodes.map(({ id }) => [id, []]))
  roads.forEach((road) => {
    const distance = Number(road.distance)
    adjacency.get(road.from)?.push({ to: road.to, distance, roadId: road.id })
    if (!road.directed) adjacency.get(road.to)?.push({ to: road.from, distance, roadId: road.id })
  })
  return adjacency
}

export function seededRandom(seed) {
  let state = seed >>> 0
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 4294967296
  }
}

export function generateGraph(size, seed = 42) {
  const random = seededRandom(seed + size)
  const nodes = Array.from({ length: size }, (_, index) => ({ id: `n${index}` }))
  const roads = []
  const addRoad = (from, to) => roads.push({
    id: `e${roads.length}`,
    from: `n${from}`,
    to: `n${to}`,
    distance: Math.round(2 + random() * 28),
  })
  for (let index = 1; index < size; index += 1) addRoad(index - 1, index)
  const extraCount = Math.min(size * 3, Math.floor(size * 1.7))
  for (let index = 0; index < extraCount; index += 1) {
    const from = Math.floor(random() * size)
    let to = Math.floor(random() * size)
    if (to === from) to = (to + 1) % size
    const alreadyExists = roads.some((road) =>
      (road.from === `n${from}` && road.to === `n${to}`) ||
      (road.from === `n${to}` && road.to === `n${from}`))
    if (!alreadyExists) addRoad(from, to)
  }
  return { nodes, roads }
}

export function formatDistance(value) {
  return Number.isFinite(value) ? `${value.toFixed(1)} km` : '—'
}
