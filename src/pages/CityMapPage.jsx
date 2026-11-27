import { useMemo, useState } from 'react'
import { Check, MapPin, Plus, Radio, Trash2, Pencil, X, Waypoints } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import CityMap from '../components/CityMap'

export default function CityMapPage({ nodes, roads, setNodes, setRoads, route }) {
  const [searchParams] = useSearchParams()
  const focusId = searchParams.get('location')
  const [addMode, setAddMode] = useState(false)
  const [locationName, setLocationName] = useState('')
  const [roadFrom, setRoadFrom] = useState(nodes[0]?.id ?? '')
  const [roadTo, setRoadTo] = useState(nodes[1]?.id ?? '')
  const [roadDistance, setRoadDistance] = useState('2.5')
  const [editingNodeId, setEditingNodeId] = useState('')
  const [editingNodeName, setEditingNodeName] = useState('')
  const [editingRoadId, setEditingRoadId] = useState('')
  const [editingRoadDistance, setEditingRoadDistance] = useState('')
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')
  const labels = useMemo(() => new Map(nodes.map((node) => [node.id, node.name])), [nodes])

  const addLocation = (lat, lng) => {
    const name = locationName.trim() || `New location ${nodes.length + 1}`
    const id = `location-${Date.now()}`
    setNodes((current) => [...current, { id, name, lat, lng, district: 'Custom area' }])
    setLocationName('')
    setAddMode(false)
    setToast(`${name} added to the network`)
    setError('')
  }
  const addRoad = (event) => {
    event.preventDefault()
    const distance = Number(roadDistance)
    if (roadFrom === roadTo) return setError('Choose two different locations for a road.')
    if (!Number.isFinite(distance) || distance <= 0) return setError('Road distance must be a positive number.')
    if (roads.some((road) => (road.from === roadFrom && road.to === roadTo) || (road.from === roadTo && road.to === roadFrom))) return setError('A road already connects these locations.')
    setRoads((current) => [...current, { id: `road-${Date.now()}`, from: roadFrom, to: roadTo, distance }])
    setError('')
    setToast('Road connection added')
  }
  const removeNode = (node) => {
    if (!window.confirm(`Remove ${node.name} and its connected roads?`)) return
    setNodes((current) => current.filter((item) => item.id !== node.id))
    setRoads((current) => current.filter((road) => road.from !== node.id && road.to !== node.id))
    setToast(`${node.name} removed`)
  }
  const editNode = (node) => {
    setEditingNodeId(node.id)
    setEditingNodeName(node.name)
    setError('')
  }
  const saveNodeEdit = (event, node) => {
    event.preventDefault()
    if (!editingNodeName.trim()) return setError('Location name cannot be empty.')
    setNodes((current) => current.map((item) => item.id === node.id ? { ...item, name: editingNodeName.trim() } : item))
    setEditingNodeId('')
    setToast('Location updated')
    setError('')
  }
  const editRoad = (road) => {
    setEditingRoadId(road.id)
    setEditingRoadDistance(String(road.distance))
    setError('')
  }
  const saveRoadEdit = (event, road) => {
    event.preventDefault()
    const distance = Number(editingRoadDistance)
    if (!Number.isFinite(distance) || distance <= 0) return setError('Road distance must be a positive number.')
    setRoads((current) => current.map((item) => item.id === road.id ? { ...item, distance } : item))
    setEditingRoadId('')
    setToast('Road distance updated')
    setError('')
  }
  return (
    <div className="page-stack">
      <section className="page-title-row"><div><div className="eyebrow"><Radio size={13} /> NETWORK MANAGEMENT</div><h1>City <span>network</span></h1><p>Explore and manage the locations and road connections that power route optimization.</p></div><div className="network-live"><i className="status-light" /> LIVE NETWORK</div></section>
      {(error || toast) && <div className={`notice ${error ? 'notice-error' : ''}`} role="status">{error || toast}<button className="icon-button" onClick={() => { setError(''); setToast('') }} aria-label="Dismiss"><X size={15} /></button></div>}
      <div className="map-management-layout">
        <section className="panel map-panel large-map-panel"><div className="panel-heading"><div><div className="section-kicker">OPENSTREETMAP · NEW DELHI</div><h2>Urban road network</h2></div><button className={`button ${addMode ? 'button-muted' : 'button-secondary'}`} onClick={() => setAddMode((value) => !value)}><Plus size={16} />{addMode ? 'Click map to place' : 'Add location'}</button></div>
          {addMode && <div className="map-add-banner"><MapPin size={15} /> Click anywhere on the map to add <b>{locationName.trim() || 'a new location'}</b><input value={locationName} onChange={(event) => setLocationName(event.target.value)} placeholder="Location name" aria-label="New location name" /></div>}
          <div className="map-wrapper management-map"><CityMap nodes={nodes} roads={roads} route={route ?? []} addMode={addMode} focusId={focusId} onMapClick={({ lat, lng }) => addLocation(lat, lng)} /></div>
          <div className="map-legend"><span><i className="legend-dot dot-blue" /> Location</span><span><i className="legend-line" /> Road connection</span><span><i className="legend-line legend-route" /> Selected route</span><small>{nodes.length} locations · {roads.length} roads</small></div>
        </section>
        <aside className="panel road-editor"><div className="panel-heading"><div><div className="section-kicker">NETWORK TOOLS</div><h2>Create a road</h2></div><Waypoints size={17} className="muted-icon" /></div><p className="panel-description">Connect two locations with a weighted, bidirectional road.</p>
          <form onSubmit={addRoad} className="road-form">
            <label className="field-label">FROM<select className="select-control" value={roadFrom} onChange={(event) => setRoadFrom(event.target.value)}>{nodes.map((node) => <option key={node.id} value={node.id}>{node.name}</option>)}</select></label>
            <label className="field-label">TO<select className="select-control" value={roadTo} onChange={(event) => setRoadTo(event.target.value)}>{nodes.map((node) => <option key={node.id} value={node.id}>{node.name}</option>)}</select></label>
            <label className="field-label">DISTANCE · KM<input className="input-control" type="number" min="0.1" step="0.1" value={roadDistance} onChange={(event) => setRoadDistance(event.target.value)} /></label>
            <button className="button button-primary full-button" disabled={nodes.length < 2}><Plus size={16} /> Add road connection</button>
          </form>
          <div className="editor-divider" /><div className="editor-list-title"><div><div className="section-kicker">LOCATIONS</div><b>Manage locations</b></div><span className="count-badge">{nodes.length}</span></div>
          <div className="managed-list">{nodes.map((node, index) => <div className="managed-item" key={node.id}><span className="location-index">{String(index + 1).padStart(2, '0')}</span>{editingNodeId === node.id ? <form className="managed-edit-form" onSubmit={(event) => saveNodeEdit(event, node)}><input className="input-control" aria-label="Location name" value={editingNodeName} onChange={(event) => setEditingNodeName(event.target.value)} /><button className="tiny-action save-action" aria-label="Save location"><Check size={14} /></button><button type="button" className="tiny-action" aria-label="Cancel location edit" onClick={() => setEditingNodeId('')}><X size={14} /></button></form> : <><div className="managed-name"><b>{node.name}</b><small>{node.district || 'Custom location'}</small></div><button className="tiny-action" aria-label={`Edit ${node.name}`} onClick={() => editNode(node)}><Pencil size={14} /></button><button className="tiny-action danger-action" aria-label={`Delete ${node.name}`} onClick={() => removeNode(node)}><Trash2 size={14} /></button></>}</div>)}</div>
          <div className="editor-list-title roads-title"><div><div className="section-kicker">ROAD LINKS</div><b>Manage roads</b></div><span className="count-badge">{roads.length}</span></div>
          <div className="managed-list road-list">{roads.map((road) => <div className="managed-item" key={road.id}><span className="road-mini-line" />{editingRoadId === road.id ? <form className="managed-edit-form" onSubmit={(event) => saveRoadEdit(event, road)}><input className="input-control" aria-label="Road distance in kilometres" type="number" min="0.1" step="0.1" value={editingRoadDistance} onChange={(event) => setEditingRoadDistance(event.target.value)} /><button className="tiny-action save-action" aria-label="Save road"><Check size={14} /></button><button type="button" className="tiny-action" aria-label="Cancel road edit" onClick={() => setEditingRoadId('')}><X size={14} /></button></form> : <><div className="managed-name"><b>{labels.get(road.from)} ↔ {labels.get(road.to)}</b><small>{Number(road.distance).toFixed(1)} km · bidirectional</small></div><button className="tiny-action" aria-label={`Edit road ${labels.get(road.from)} to ${labels.get(road.to)}`} onClick={() => editRoad(road)}><Pencil size={14} /></button><button className="tiny-action danger-action" aria-label={`Delete road ${labels.get(road.from)} to ${labels.get(road.to)}`} onClick={() => setRoads((current) => current.filter((item) => item.id !== road.id))}><Trash2 size={14} /></button></>}</div>)}</div>
        </aside>
      </div>
    </div>
  )
}
