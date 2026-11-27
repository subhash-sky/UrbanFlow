import { createAdjacency } from './graphUtils.js'

class MinHeap {
  items = []

  push(item) {
    this.items.push(item)
    let index = this.items.length - 1
    while (index > 0) {
      const parent = Math.floor((index - 1) / 2)
      if (this.items[parent].distance <= item.distance) break
      this.items[index] = this.items[parent]
      index = parent
    }
    this.items[index] = item
  }

  pop() {
    if (this.items.length === 0) return undefined
    const first = this.items[0]
    const last = this.items.pop()
    if (this.items.length && last) {
      let index = 0
      while (index * 2 + 1 < this.items.length) {
        let child = index * 2 + 1
        if (child + 1 < this.items.length &&
          this.items[child + 1].distance < this.items[child].distance) child += 1
        if (this.items[child].distance >= last.distance) break
        this.items[index] = this.items[child]
        index = child
      }
      this.items[index] = last
    }
    return first
  }

  get size() {
    return this.items.length
  }
}

export function dijkstra(nodes, roads, source, destination, { trace = true } = {}) {
  const startTime = performance.now()
  const adjacency = createAdjacency(nodes, roads)
  if (!adjacency.has(source) || !adjacency.has(destination)) throw new Error('Select valid locations.')
  if (roads.some((road) => Number(road.distance) < 0)) throw new Error('Dijkstra requires non-negative road weights.')

  const distances = new Map(nodes.map(({ id }) => [id, Infinity]))
  const previous = new Map()
  const visited = []
  const visitedSet = new Set()
  const steps = []
  const heap = new MinHeap()
  let operations = 0
  distances.set(source, 0)
  heap.push({ id: source, distance: 0 })

  while (heap.size) {
    const current = heap.pop()
    operations += 1
    if (!current || current.distance !== distances.get(current.id)) continue
    if (visitedSet.has(current.id)) continue
    visited.push(current.id)
    visitedSet.add(current.id)
    if (trace) steps.push({ type: 'visit', nodeId: current.id, visited: [...visited] })
    if (current.id === destination) break
    for (const edge of adjacency.get(current.id) ?? []) {
      operations += 1
      if (visitedSet.has(edge.to)) continue
      const candidate = current.distance + edge.distance
      if (candidate < distances.get(edge.to)) {
        distances.set(edge.to, candidate)
        previous.set(edge.to, current.id)
        heap.push({ id: edge.to, distance: candidate })
        if (trace) steps.push({ type: 'relax', nodeId: current.id, edgeId: edge.roadId, to: edge.to, visited: [...visited] })
      }
    }
  }

  const path = []
  if (Number.isFinite(distances.get(destination))) {
    let cursor = destination
    while (cursor !== undefined) {
      path.unshift(cursor)
      if (cursor === source) break
      cursor = previous.get(cursor)
    }
  }
  if (trace && path[0] === source) steps.push({ type: 'complete', path })
  return {
    algorithm: 'Dijkstra',
    path: path[0] === source ? path : [],
    distance: distances.get(destination),
    visited,
    operations,
    steps,
    time: performance.now() - startTime,
  }
}
