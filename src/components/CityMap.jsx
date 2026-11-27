import { CircleMarker, MapContainer, Polyline, TileLayer, Tooltip, useMap, useMapEvents } from 'react-leaflet'
import { useEffect, useMemo } from 'react'

function MapClick({ enabled, onMapClick }) {
  useMapEvents({ click(event) { if (enabled) onMapClick(event.latlng) } })
  return null
}

function MapFocus({ node }) {
  const map = useMap()
  useEffect(() => {
    if (node) map.flyTo([node.lat, node.lng], 14, { duration: 0.8 })
  }, [map, node])
  return null
}

export default function CityMap({ nodes, roads, route = [], visited = [], relaxedEdges = [], addMode = false, onMapClick, focusId, height = '100%' }) {
  const byId = useMemo(() => new Map(nodes.map((node) => [node.id, node])), [nodes])
  const pathSet = useMemo(() => new Set(route.slice(1).map((id, index) => {
    const pair = [route[index], id].sort()
    return pair.join('|')
  })), [route])
  const visitedSet = useMemo(() => new Set(visited), [visited])
  const relaxedSet = useMemo(() => new Set(relaxedEdges), [relaxedEdges])
  return (
    <MapContainer center={[28.625, 77.22]} zoom={12} scrollWheelZoom className={`city-map ${addMode ? 'map-add-mode' : ''}`} style={{ height, width: '100%' }}>
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <MapClick enabled={addMode} onMapClick={onMapClick ?? (() => {})} />
      <MapFocus node={nodes.find((item) => item.id === focusId)} />
      {roads.map((road) => {
        const from = byId.get(road.from)
        const to = byId.get(road.to)
        if (!from || !to) return null
        const key = [road.from, road.to].sort().join('|')
        const isRoute = pathSet.has(key)
        const isRelaxed = relaxedSet.has(road.id)
        return <Polyline key={road.id} positions={[[from.lat, from.lng], [to.lat, to.lng]]} pathOptions={{
          color: isRoute ? '#5d9dff' : isRelaxed ? '#f5ae4b' : '#658098',
          weight: isRoute ? 5 : isRelaxed ? 3 : 2,
          opacity: isRoute ? 1 : isRelaxed ? 0.9 : 0.5,
          dashArray: isRoute ? undefined : '5 7',
        }}>
          <Tooltip sticky>{Number(road.distance).toFixed(1)} km · {from.name} ↔ {to.name}</Tooltip>
        </Polyline>
      })}
      {nodes.map((node) => {
        const isSource = route[0] === node.id
        const isDestination = route.at(-1) === node.id && route.length > 1
        const color = isSource ? '#38d6a5' : isDestination ? '#fa7184' : visitedSet.has(node.id) ? '#ad8dff' : '#72a9ff'
        return <CircleMarker key={node.id} center={[node.lat, node.lng]} radius={isSource || isDestination ? 9 : 7} pathOptions={{ color, fillColor: color, fillOpacity: 0.95, weight: 2 }}>
          <Tooltip direction="top" offset={[0, -6]}>{node.name}{node.district ? ` · ${node.district}` : ''}</Tooltip>
        </CircleMarker>
      })}
    </MapContainer>
  )
}
