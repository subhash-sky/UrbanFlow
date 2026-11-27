import { useState } from 'react'
import { Activity, BarChart3, Clock3, Gauge, GitCompare, RefreshCw } from 'lucide-react'
import { runBenchmarks } from '../algorithms/benchmark'
import { BenchmarkChart } from '../components/PerformanceChart'

export default function AlgorithmComparison() {
  const [data, setData] = useState(() => runBenchmarks())
  const [metric, setMetric] = useState('time')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const run = () => {
    setBusy(true)
    setError('')
    try { setData(runBenchmarks()); setBusy(false) } catch (issue) { setError(issue.message); setBusy(false) }
  }
  const last = data.at(-1)
  const faster = last && last.dijkstraTime < last.bellmanTime ? 'Dijkstra' : 'Bellman-Ford'
  return (
    <div className="page-stack">
      <section className="page-title-row"><div><div className="eyebrow"><GitCompare size={13} /> ALGORITHM BENCHMARKS</div><h1>Performance <span>analytics</span></h1><p>Compare both algorithms on reproducibly generated, identical city graphs.</p></div><button className="button button-secondary" onClick={run} disabled={busy}><RefreshCw size={15} className={busy ? 'spin-icon' : ''} />{busy ? 'Benchmarking…' : 'Run benchmarks'}</button></section>
      <div className="benchmark-info"><span className="info-icon"><Activity size={17} /></span><div><b>Fair, repeatable comparison</b><p>Both algorithms process the same seeded graph at every size. Timings use <code>performance.now()</code> and depend on your device, browser, and current system load.</p></div></div>
      {error && <div className="notice notice-error">{error}</div>}
      <section className="benchmark-summary">
        <article className="panel summary-card"><span className="summary-icon summary-blue"><Clock3 size={17} /></span><div><small>GRAPH SIZES TESTED</small><b>{data.length ? data.map((item) => item.size).join(' · ') : '—'}</b><span>vertices per graph</span></div></article>
        <article className="panel summary-card"><span className="summary-icon summary-purple"><BarChart3 size={17} /></span><div><small>LARGEST GRAPH</small><b>{last ? `${last.roads.toLocaleString()} roads` : '—'}</b><span>{last ? `${last.size} vertices` : 'benchmark pending'}</span></div></article>
        <article className="panel summary-card"><span className="summary-icon summary-teal"><Gauge size={17} /></span><div><small>FASTEST · LARGEST GRAPH</small><b>{last ? faster : '—'}</b><span>{last ? 'in this browser run' : 'benchmark pending'}</span></div></article>
      </section>
      <section className="chart-grid">
        <article className="panel chart-panel"><div className="panel-heading"><div><div className="section-kicker">RUNTIME SCALING</div><h2>Execution time by graph size</h2></div><div className="chart-controls"><button className={metric === 'time' ? 'chart-toggle selected' : 'chart-toggle'} onClick={() => setMetric('time')}>Time</button><button className={metric === 'ops' ? 'chart-toggle selected' : 'chart-toggle'} onClick={() => setMetric('ops')}>Operations</button></div></div><div className="chart-area">{data.length ? <BenchmarkChart data={data} metric={metric} /> : <div className="chart-placeholder">{busy ? 'Generating graph benchmarks…' : 'Run benchmarks to display results.'}</div>}</div><div className="chart-footnote">All benchmark graphs are connected, undirected, and use non-negative weighted roads.</div></article>
        <article className="panel chart-panel operation-chart"><div className="panel-heading"><div><div className="section-kicker">SIDE-BY-SIDE</div><h2>Operation count</h2></div><span className="panel-icon"><BarChart3 size={17} /></span></div><div className="chart-area">{data.length ? <BenchmarkChart data={data} metric="ops" type="bar" /> : <div className="chart-placeholder">{busy ? 'Benchmarking…' : 'No results yet'}</div>}</div><div className="chart-footnote">Operations count graph traversal and edge checks.</div></article>
      </section>
      <section className="panel benchmark-table-panel"><div className="panel-heading"><div><div className="section-kicker">DETAILED RESULTS</div><h2>Benchmark data</h2></div><span className="measured-tag"><i className="status-light" /> MEASURED LOCALLY</span></div><div className="table-scroll"><table className="benchmark-table"><thead><tr><th>VERTICES</th><th>ROADS</th><th>DIJKSTRA · TIME</th><th>BELLMAN-FORD · TIME</th><th>DIJKSTRA · OPS</th><th>BELLMAN-FORD · OPS</th><th>SHORTEST DISTANCE</th></tr></thead><tbody>{data.map((row) => <tr key={row.size}><td><span className="vertex-pill">{row.size}</span></td><td>{row.roads.toLocaleString()}</td><td className="blue-text">{row.dijkstraTime.toFixed(3)} ms</td><td className="purple-text">{row.bellmanTime.toFixed(3)} ms</td><td>{row.dijkstraOps.toLocaleString()}</td><td>{row.bellmanOps.toLocaleString()}</td><td>{row.distance.toFixed(1)} km</td></tr>)}</tbody></table></div></section>
    </div>
  )
}
