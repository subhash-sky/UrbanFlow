export function bellmanFord(nodes, roads, source, destination, { trace = true } = {}) {
  const startTime = performance.now()
  const ids = new Set(nodes.map(({ id }) => id))
  if (!ids.has(source) || !ids.has(destination)) throw new Error('Select valid locations.')
  const edges = roads.flatMap((road) => {
    const edge = { from: road.from, to: road.to, distance: Number(road.distance), id: road.id }
    return road.directed ? [edge] : [edge, { ...edge, from: road.to, to: road.from }]
  })
  const distances = new Map(nodes.map(({ id }) => [id, Infinity]))
  const previous = new Map()
  const visited = new Set()
  const steps = []
  let operations = 0
  let iterations = 0
  distances.set(source, 0)

  for (let pass = 0; pass < nodes.length - 1; pass += 1) {
    iterations += 1
    let changed = false
    for (const edge of edges) {
      operations += 1
      const fromDistance = distances.get(edge.from)
      if (Number.isFinite(fromDistance) && fromDistance + edge.distance < distances.get(edge.to)) {
        distances.set(edge.to, fromDistance + edge.distance)
        previous.set(edge.to, edge.from)
        visited.add(edge.from)
        visited.add(edge.to)
        changed = true
        if (trace) steps.push({ type: 'relax', nodeId: edge.from, edgeId: edge.id, to: edge.to, visited: [...visited] })
      }
    }
    if (!changed) break
  }

  const hasNegativeCycle = edges.some((edge) => {
    operations += 1
    return Number.isFinite(distances.get(edge.from)) &&
      distances.get(edge.from) + edge.distance < distances.get(edge.to)
  })
  if (hasNegativeCycle) throw new Error('A reachable negative-weight cycle was detected.')

  const path = []
  if (Number.isFinite(distances.get(destination))) {
    let cursor = destination
    for (let count = 0; cursor !== undefined && count <= nodes.length; count += 1) {
      path.unshift(cursor)
      if (cursor === source) break
      cursor = previous.get(cursor)
    }
  }
  if (trace) {
    for (const id of ids) {
      visited.add(id)
      steps.push({ type: 'visit', nodeId: id, visited: [...visited] })
    }
  }
  if (trace && path[0] === source) steps.push({ type: 'complete', path })
  return {
    algorithm: 'Bellman-Ford',
    path: path[0] === source ? path : [],
    distance: distances.get(destination),
    visited: [...visited],
    operations,
    iterations,
    steps,
    time: performance.now() - startTime,
  }
}
