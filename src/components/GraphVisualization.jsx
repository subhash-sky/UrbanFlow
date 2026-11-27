import CityMap from './CityMap'

export default function GraphVisualization({ nodes, roads, step, result }) {
  const currentStep = result?.steps[Math.max(0, step - 1)]
  const visited = currentStep?.visited ?? []
  const relaxedEdges = result?.steps.slice(0, step).filter((item) => item.type === 'relax').map((item) => item.edgeId) ?? []
  return <CityMap nodes={nodes} roads={roads} route={step >= (result?.steps.length ?? Infinity) ? result?.path ?? [] : []} visited={visited} relaxedEdges={relaxedEdges} />
}
