import { ArrowDownUp, Navigation, Route } from 'lucide-react'

export default function RouteForm({ nodes, source, destination, setSource, setDestination, algorithm, setAlgorithm, onCalculate, onClear, loading = false }) {
  const swap = () => {
    setSource(destination)
    setDestination(source)
  }
  return (
    <form className="route-form" onSubmit={(event) => { event.preventDefault(); onCalculate() }}>
      <label className="field-label">ORIGIN
        <span className="select-wrap"><Navigation size={15} /><select value={source} onChange={(event) => setSource(event.target.value)} required>
          {nodes.map((node) => <option key={node.id} value={node.id}>{node.name}</option>)}
        </select></span>
      </label>
      <button className="swap-button" type="button" aria-label="Swap route locations" onClick={swap}><ArrowDownUp size={16} /></button>
      <label className="field-label">DESTINATION
        <span className="select-wrap destination-select"><Navigation size={15} /><select value={destination} onChange={(event) => setDestination(event.target.value)} required>
          {nodes.map((node) => <option key={node.id} value={node.id}>{node.name}</option>)}
        </select></span>
      </label>
      <label className="field-label algorithm-field">ALGORITHM
        <select className="select-control" value={algorithm} onChange={(event) => setAlgorithm(event.target.value)}>
          <option value="dijkstra">Dijkstra</option><option value="bellman">Bellman-Ford</option>
        </select>
      </label>
      <div className="route-actions">
        <button className="button button-primary" disabled={loading || nodes.length < 2}><Route size={16} />{loading ? 'Calculating…' : 'Find optimal route'}</button>
        {onClear && <button className="button button-quiet" type="button" onClick={onClear}>Clear</button>}
      </div>
    </form>
  )
}
