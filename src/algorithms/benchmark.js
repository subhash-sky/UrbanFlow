import { bellmanFord } from './bellmanFord.js'
import { dijkstra } from './dijkstra.js'
import { generateGraph } from './graphUtils.js'

export function runBenchmarks(sizes = [10, 50, 100, 250, 500]) {
  return sizes.map((size) => {
    const graph = generateGraph(size, 2025)
    const source = graph.nodes[0].id
    const destination = graph.nodes.at(-1).id
    const d = dijkstra(graph.nodes, graph.roads, source, destination, { trace: false })
    const b = bellmanFord(graph.nodes, graph.roads, source, destination, { trace: false })
    return {
      size,
      roads: graph.roads.length,
      dijkstraTime: Number(d.time.toFixed(3)),
      bellmanTime: Number(b.time.toFixed(3)),
      dijkstraOps: d.operations,
      bellmanOps: b.operations,
      distance: d.distance,
    }
  })
}
