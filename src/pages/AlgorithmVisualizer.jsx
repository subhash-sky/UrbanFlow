import { useEffect, useState } from 'react'
import { Activity, CirclePause, CirclePlay, RotateCcw, SkipBack, SkipForward, Waypoints } from 'lucide-react'
import GraphVisualization from '../components/GraphVisualization'
import { dijkstra } from '../algorithms/dijkstra'
import { bellmanFord } from '../algorithms/bellmanFord'
import { formatDistance } from '../algorithms/graphUtils'

export default function AlgorithmVisualizer({ nodes, roads, source, setSource, destination, setDestination, algorithm, setAlgorithm }) {
  const [result, setResult] = useState(null)
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(550)
  const [error, setError] = useState('')
  const run = () => {
    try {
      if (source === destination) throw new Error('Choose two different locations to visualize a route.')
      const next = algorithm === 'dijkstra' ? dijkstra(nodes, roads, source, destination) : bellmanFord(nodes, roads, source, destination)
      setResult(next)
      setStep(0)
      setPlaying(true)
      setError('')
    } catch (issue) { setPlaying(false); setError(issue.message) }
  }
  useEffect(() => {
    if (!playing || !result) return undefined
    const timer = window.setInterval(() => setStep((current) => {
      if (current >= result.steps.length) {
        setPlaying(false)
        return current
      }
      return current + 1
    }), speed)
    return () => window.clearInterval(timer)
  }, [playing, result, speed])
  const reset = () => { setPlaying(false); setStep(0); setResult(null); setError('') }
  const currentStep = result?.steps[Math.max(0, step - 1)]
  const currentNode = nodes.find((node) => node.id === currentStep?.nodeId)?.name
  const isComplete = result && step >= result.steps.length

  return (
    <div className="page-stack">
      <section className="page-title-row"><div><div className="eyebrow"><Activity size={13} /> INTERACTIVE ALGORITHM LAB</div><h1>Algorithm <span>visualizer</span></h1><p>Watch shortest-path algorithms explore the network, one operation at a time.</p></div><div className="visualizer-badge"><span className="pulse-ring" /> STEP-BY-STEP MODE</div></section>
      {error && <div className="notice notice-error" role="alert">{error}</div>}
      <section className="visualizer-layout">
        <aside className="panel visualizer-controls">
          <div className="panel-heading"><div><div className="section-kicker">SIMULATION SETUP</div><h2>Configure run</h2></div><div className="panel-icon"><Waypoints size={17} /></div></div>
          <label className="field-label">ALGORITHM<select className="select-control" value={algorithm} onChange={(event) => { setAlgorithm(event.target.value); reset() }}><option value="dijkstra">Dijkstra</option><option value="bellman">Bellman-Ford</option></select></label>
          <label className="field-label">START LOCATION<select className="select-control" value={source} onChange={(event) => { setSource(event.target.value); reset() }}>{nodes.map((node) => <option key={node.id} value={node.id}>{node.name}</option>)}</select></label>
          <label className="field-label">TARGET LOCATION<select className="select-control" value={destination} onChange={(event) => { setDestination(event.target.value); reset() }}>{nodes.map((node) => <option key={node.id} value={node.id}>{node.name}</option>)}</select></label>
          <div className="control-divider" />
          <div className="playback-title"><span>SIMULATION CONTROLS</span><span>{result ? `${step} / ${result.steps.length}` : 'READY'}</span></div>
          <div className="playback-buttons">
            {!playing ? <button className="button button-primary play-button" onClick={isComplete ? reset : result ? () => setPlaying(true) : run}><CirclePlay size={18} />{isComplete ? 'Run again' : result ? 'Resume' : 'Start simulation'}</button> : <button className="button button-warning play-button" onClick={() => setPlaying(false)}><CirclePause size={18} />Pause simulation</button>}
          </div>
          <div className="secondary-playback"><button className="button button-secondary" disabled={!result || step === 0} onClick={() => { setPlaying(false); setStep((value) => Math.max(0, value - 1)) }}><SkipBack size={15} /> Previous</button><button className="button button-secondary" disabled={!result || step >= result.steps.length} onClick={() => { setPlaying(false); setStep((value) => Math.min(result.steps.length, value + 1)) }}>Next <SkipForward size={15} /></button></div>
          <button className="reset-button" onClick={reset}><RotateCcw size={14} /> Reset visualization</button>
          <div className="speed-control"><label htmlFor="speed">ANIMATION SPEED <b>{speed <= 300 ? 'Fast' : speed >= 800 ? 'Slow' : 'Normal'}</b></label><input id="speed" type="range" min="150" max="1200" step="50" value={speed} onChange={(event) => setSpeed(Number(event.target.value))} /><div className="range-labels"><span>FASTER</span><span>SLOWER</span></div></div>
          <div className="legend-stack"><div><i className="legend-dot dot-blue" /> Unvisited location</div><div><i className="legend-dot dot-purple" /> Visited location</div><div><i className="legend-line legend-relaxed" /> Relaxed edge</div><div><i className="legend-line legend-route" /> Final shortest route</div></div>
        </aside>
        <div className="visualizer-canvas-column">
          <article className="panel visualization-panel"><div className="panel-heading"><div><div className="section-kicker">LIVE GRAPH STATE</div><h2>{algorithm === 'dijkstra' ? 'Dijkstra' : 'Bellman-Ford'} exploration</h2></div><span className={`simulation-state ${playing ? 'state-running' : isComplete ? 'state-done' : ''}`}><i />{playing ? 'RUNNING' : isComplete ? 'COMPLETE' : result ? 'PAUSED' : 'IDLE'}</span></div>
            <div className="visualizer-map"><GraphVisualization nodes={nodes} roads={roads} step={step} result={result} /></div>
            <div className="visualization-footer"><div className="current-operation"><span className="operation-icon"><Activity size={16} /></span><div><small>CURRENT OPERATION</small><b>{playing ? 'Exploring graph…' : isComplete ? 'Shortest path found' : currentNode ? `${currentStep?.type === 'relax' ? 'Relaxing from' : 'Visiting'} ${currentNode}` : 'Ready to simulate'}</b></div></div><div className="step-count"><b>{String(step).padStart(2, '0')}</b><small>STEP</small></div></div>
          </article>
          {result && <div className="visualizer-metrics"><article className="panel mini-metric"><small>SHORTEST DISTANCE</small><b>{formatDistance(result.distance)}</b></article><article className="panel mini-metric"><small>VISITED NODES</small><b>{currentStep?.visited?.length ?? 0}<span> / {nodes.length}</span></b></article><article className="panel mini-metric"><small>OPERATIONS</small><b>{result.operations.toLocaleString()}</b></article><article className="panel mini-metric"><small>ELAPSED TIME</small><b>{result.time.toFixed(3)}<span> ms</span></b></article></div>}
        </div>
      </section>
      <div className="planner-note"><div className="note-icon"><Activity size={17} /></div><p>Each marker and edge updates as the algorithm progresses. Relaxed roads appear amber; visited locations are violet. Use step controls to inspect each operation.</p></div>
    </div>
  )
}
