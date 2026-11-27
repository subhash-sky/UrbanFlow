import { useState } from 'react'
import { Clock3, Gauge, MapPin, Route as RouteIcon, Waypoints } from 'lucide-react'
import CityMap from '../components/CityMap'
import RouteForm from '../components/RouteForm'
import { formatDistance } from '../algorithms/graphUtils'

export default function RoutePlanner({ nodes, roads, calculate, result, source, setSource, destination, setDestination, algorithm, setAlgorithm, clearRoute }) {
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const run = () => {
    if (source === destination) return setError('Origin and destination must be different.')
    try { calculate(source, destination, algorithm); setError(''); setNotice('Route calculated successfully') } catch (issue) { setError(issue.message) }
  }
  const pathNames = result?.path.map((id) => nodes.find((node) => node.id === id)?.name ?? id) ?? []
  return (
    <div className="page-stack">
      <section className="page-title-row"><div><div className="eyebrow"><RouteIcon size={13} /> INTELLIGENT ROUTING</div><h1>Route <span>planner</span></h1><p>Find the most efficient path between any two points in the Delhi network.</p></div><span className="engine-pill"><i className="status-light" /> ENGINE READY</span></section>
      {(error || notice) && <div className={`notice ${error ? 'notice-error' : ''}`} role="status">{error || notice}<button className="icon-button" onClick={() => { setError(''); setNotice('') }} aria-label="Dismiss"><span>×</span></button></div>}
      <section className="planner-layout">
        <article className="panel planner-controls"><div className="panel-heading"><div><div className="section-kicker">ROUTE CONFIGURATION</div><h2>Plan your journey</h2></div><div className="panel-icon"><Waypoints size={17} /></div></div><p className="panel-description">Set your start and end locations, then select a shortest-path algorithm.</p>
          <RouteForm nodes={nodes} source={source} destination={destination} setSource={(value) => { setSource(value); clearRoute(); setError(''); setNotice('') }} setDestination={(value) => { setDestination(value); clearRoute(); setError(''); setNotice('') }} algorithm={algorithm} setAlgorithm={(value) => { setAlgorithm(value); clearRoute() }} onCalculate={run} onClear={() => { clearRoute(); setError(''); setNotice('') }} />
          <div className="planner-separator" />
          {result ? <div className="route-result"><div className="result-label"><span>OPTIMAL ROUTE</span><i className="status-light" /></div><div className="result-distance">{formatDistance(result.distance)}<small>total distance</small></div>{result.path.length ? <div className="route-steps">{pathNames.map((name, index) => <div className="route-step" key={`${name}-${index}`}><i className={`route-step-dot ${index === 0 ? 'step-origin' : index === pathNames.length - 1 ? 'step-destination' : ''}`} /><div><b>{name}</b>{index < pathNames.length - 1 && <small>{Number(roads.find((road) => (road.from === result.path[index] && road.to === result.path[index + 1]) || (road.to === result.path[index] && road.from === result.path[index + 1]))?.distance ?? 0).toFixed(1)} km to next stop</small>}</div></div>)}</div> : <div className="unreachable-message">No connected route exists between these locations.</div>}
            <div className="result-meta-grid"><div><span>ALGORITHM</span><b>{result.algorithm}</b></div><div><span>VISITED NODES</span><b>{result.visited.length}</b></div><div><span>EXECUTION TIME</span><b>{result.time.toFixed(3)} ms</b></div><div><span>EST. DRIVE · 30 KM/H</span><b>{Number.isFinite(result.distance) ? `${Math.ceil(result.distance * 2)} min` : '—'}</b></div></div>
          </div> : <div className="planner-hint"><span className="hint-icon"><MapPin size={18} /></span><div><b>Your route will appear here</b><small>Choose locations and run the optimizer to see the distance, stops, and route metrics.</small></div></div>}
        </article>
        <article className="panel map-panel planner-map-panel"><div className="panel-heading"><div><div className="section-kicker">LIVE NETWORK VIEW</div><h2>{result ? 'Optimized journey' : 'Delhi road network'}</h2></div><span className="map-live-tag"><i className="status-light" /> OPENSTREETMAP</span></div><div className="map-wrapper planner-map"><CityMap nodes={nodes} roads={roads} route={result?.path ?? []} visited={result?.visited ?? []} /></div><div className="route-map-footer"><span><MapPin size={14} /> {nodes.length} connected locations</span><span><Gauge size={14} /> {roads.length} weighted roads</span>{result && <span><Clock3 size={14} /> {result.algorithm}</span>}</div></article>
      </section>
      <section className="planner-note"><div className="note-icon"><Gauge size={17} /></div><p><b>Travel time estimate:</b> calculated using a 30 km/h average urban speed. Actual journey times vary with traffic and road conditions.</p></section>
    </div>
  )
}
