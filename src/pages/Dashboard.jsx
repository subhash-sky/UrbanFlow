import { useMemo, useState } from 'react'
import { Activity, ArrowRight, Clock3, Gauge, GitBranch, MapPin, Route, Sparkles, Waypoints } from 'lucide-react'
import { Link } from 'react-router-dom'
import CityMap from '../components/CityMap'
import StatCard from '../components/StatCard'
import { formatDistance } from '../algorithms/graphUtils'

export default function Dashboard({ nodes, roads, result, history, source, destination, algorithm, setSource, setDestination, setAlgorithm, onCalculate }) {
  const [routeError, setRouteError] = useState('')
  const average = useMemo(() => roads.length ? roads.reduce((sum, road) => sum + Number(road.distance), 0) / roads.length : 0, [roads])
  const sourceName = nodes.find((node) => node.id === source)?.name ?? 'Choose origin'
  const destinationName = nodes.find((node) => node.id === destination)?.name ?? 'Choose destination'
  return (
    <div className="page-stack">
      <section className="welcome-row">
        <div><div className="eyebrow"><span className="status-light" /> LIVE CITY NETWORK <span className="eyebrow-separator">·</span> NEW DELHI, IN</div>
          <h1>Good morning, <span>operator.</span></h1><p>Your city network is running smoothly. Here's what's happening across the urban grid.</p></div>
        <Link className="button button-primary welcome-action" to="/planner"><Route size={16} /> Plan a route <ArrowRight size={15} /></Link>
      </section>
      <section className="stats-grid">
        <StatCard icon={MapPin} label="Connected locations" value={nodes.length} trend="NETWORK" footnote="Across the Delhi urban grid" accent="blue" />
        <StatCard icon={GitBranch} label="Active road links" value={roads.length} trend="LIVE" footnote="Weighted road connections" accent="purple" />
        <StatCard icon={Gauge} label="Average road distance" value={average.toFixed(1)} unit=" km" trend="AVG" footnote="Across all connected roads" accent="teal" />
        <StatCard icon={Route} label="Last route distance" value={result && Number.isFinite(result.distance) ? result.distance.toFixed(1) : '—'} unit={result && Number.isFinite(result.distance) ? ' km' : ''} trend={result ? result.algorithm : 'READY'} footnote={result ? 'Most recent calculation' : 'Calculate a route to begin'} accent="orange" />
      </section>
      <section className="dashboard-main-grid">
        <article className="panel map-panel">
          <div className="panel-heading"><div><div className="section-kicker">NETWORK OVERVIEW</div><h2>Live city operations map</h2></div><Link className="text-link" to="/map">Explore map <ArrowRight size={14} /></Link></div>
          <div className="map-wrapper dashboard-map"><CityMap nodes={nodes} roads={roads} route={result?.path ?? []} /></div>
          <div className="map-legend"><span><i className="legend-dot dot-blue" /> Location</span><span><i className="legend-line" /> Road link</span><span><i className="legend-line legend-route" /> Optimal route</span></div>
        </article>
        <article className="panel route-overview">
          <div className="panel-heading"><div><div className="section-kicker">QUICK ROUTE</div><h2>Find a connection</h2></div><div className="panel-icon"><Waypoints size={17} /></div></div>
          <p className="panel-description">Calculate the most efficient path across your city network.</p>
          <div className="quick-route-locations"><div className="quick-location"><i className="route-point point-start" /><div><small>ORIGIN</small><b>{sourceName}</b></div></div><div className="quick-route-line" /><div className="quick-location"><i className="route-point point-end" /><div><small>DESTINATION</small><b>{destinationName}</b></div></div></div>
          <label className="field-label quick-algo-label">ROUTING ENGINE<select className="select-control" value={algorithm} onChange={(event) => setAlgorithm(event.target.value)}><option value="dijkstra">Dijkstra · non-negative roads</option><option value="bellman">Bellman-Ford · edge relaxation</option></select></label>
          <div className="quick-actions"><select className="select-control compact-select" value={source} onChange={(event) => { if (event.target.value === destination) return setRouteError('Origin and destination must be different.'); setSource(event.target.value); setRouteError('') }} aria-label="Origin">{nodes.map((node) => <option key={node.id} value={node.id}>{node.name}</option>)}</select><select className="select-control compact-select" value={destination} onChange={(event) => { if (event.target.value === source) return setRouteError('Origin and destination must be different.'); setDestination(event.target.value); setRouteError('') }} aria-label="Destination">{nodes.map((node) => <option key={node.id} value={node.id}>{node.name}</option>)}</select></div>
          {routeError && <p className="inline-error" role="alert">{routeError}</p>}
          <button className="button button-primary full-button" onClick={() => { try { onCalculate(); setRouteError('') } catch (error) { setRouteError(error.message) } }}><Sparkles size={16} /> Calculate shortest route</button>
          {result && <div className="quick-result"><span>OPTIMAL DISTANCE</span><b>{formatDistance(result.distance)}</b><small>{result.algorithm} · {result.time.toFixed(3)} ms</small></div>}
        </article>
      </section>
      <section className="bottom-grid">
        <article className="panel activity-panel">
          <div className="panel-heading"><div><div className="section-kicker">ROUTE ACTIVITY</div><h2>Recent calculations</h2></div><Clock3 size={17} className="muted-icon" /></div>
          {history.length ? <div className="activity-list">{history.slice(0, 4).map((item) => <div className="activity-item" key={item.id}><span className="activity-icon"><Route size={15} /></span><div className="activity-copy"><b>{item.source} <span>to</span> {item.destination}</b><small>{item.algorithm} · {item.time.toFixed(3)} ms</small></div><strong>{formatDistance(item.distance)}</strong></div>)}</div> : <div className="empty-activity"><span className="empty-symbol"><Route size={18} /></span><div><b>No routes calculated yet</b><small>Run a route to see it appear here.</small></div></div>}
        </article>
        <article className="panel engine-panel"><div className="panel-heading"><div><div className="section-kicker">ENGINE HEALTH</div><h2>Algorithm status</h2></div><span className="engine-pill"><i className="status-light" /> OPERATIONAL</span></div>
          <div className="engine-card"><span className="engine-symbol dijkstra-symbol"><Activity size={18} /></span><div><b>Dijkstra</b><small>Greedy shortest path · O((V + E) log V)</small></div><span className="engine-tag">READY</span></div>
          <div className="engine-card"><span className="engine-symbol bellman-symbol"><GitBranch size={18} /></span><div><b>Bellman-Ford</b><small>Edge relaxation · O(V × E)</small></div><span className="engine-tag">READY</span></div>
          <Link className="text-link engine-link" to="/comparison">View performance analysis <ArrowRight size={14} /></Link>
        </article>
      </section>
    </div>
  )
}
