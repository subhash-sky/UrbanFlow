import { lazy, Suspense, useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route as RouterRoute, Routes } from 'react-router-dom'
import { initialNodes, initialRoads } from './data/cityData'
import { dijkstra } from './algorithms/dijkstra'
import { bellmanFord } from './algorithms/bellmanFord'
import { validateGraph } from './algorithms/graphUtils'
import Sidebar from './components/Sidebar'
import Navbar from './components/Navbar'
const Dashboard = lazy(() => import('./pages/Dashboard'))
const CityMapPage = lazy(() => import('./pages/CityMapPage'))
const RoutePlanner = lazy(() => import('./pages/RoutePlanner'))
const AlgorithmVisualizer = lazy(() => import('./pages/AlgorithmVisualizer'))
const AlgorithmComparison = lazy(() => import('./pages/AlgorithmComparison'))
const AboutAlgorithms = lazy(() => import('./pages/AboutAlgorithms'))

const STORAGE_KEY = 'urbanflow-city-network-v1'

function readNetwork() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return { nodes: initialNodes, roads: initialRoads }
    const parsed = JSON.parse(saved)
    if (!Array.isArray(parsed.nodes) || !Array.isArray(parsed.roads)) throw new Error('Saved city data has an invalid shape.')
    validateGraph(parsed.nodes, parsed.roads)
    return parsed
  } catch (error) {
    console.error('Unable to load saved city network. Using sample data instead.', error)
    return { nodes: initialNodes, roads: initialRoads }
  }
}

function Workspace() {
  const [network, setNetwork] = useState(readNetwork)
  const [source, setSource] = useState('connaught-place')
  const [destination, setDestination] = useState('nizamuddin')
  const [algorithm, setAlgorithm] = useState('dijkstra')
  const [result, setResult] = useState(null)
  const [history, setHistory] = useState([])
  const [menuOpen, setMenuOpen] = useState(false)
  const { nodes, roads } = network
  const activeSource = nodes.some((node) => node.id === source) ? source : nodes[0]?.id ?? ''
  const activeDestination = nodes.some((node) => node.id === destination) && destination !== activeSource
    ? destination
    : nodes.find((node) => node.id !== activeSource)?.id ?? ''

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(network)) } catch (error) {
      console.error('Unable to save city network to local storage.', error)
    }
  }, [network])
  const updateCollection = (key, update) => {
    setResult(null)
    setNetwork((current) => ({
      ...current,
      [key]: typeof update === 'function' ? update(current[key]) : update,
    }))
  }
  const calculate = (from = activeSource, to = activeDestination, using = algorithm) => {
    if (from === to) throw new Error('Origin and destination must be different.')
    validateGraph(nodes, roads)
    const next = using === 'dijkstra' ? dijkstra(nodes, roads, from, to) : bellmanFord(nodes, roads, from, to)
    setResult(next)
    setHistory((previous) => [{
      id: `${Date.now()}-${Math.random()}`,
      source: nodes.find((node) => node.id === from)?.name ?? from,
      destination: nodes.find((node) => node.id === to)?.name ?? to,
      algorithm: next.algorithm,
      distance: next.distance,
      time: next.time,
    }, ...previous].slice(0, 8))
    return next
  }
  const clearRoute = () => setResult(null)

  return (
    <div className="app-shell">
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="workspace">
        <Navbar onMenu={() => setMenuOpen(true)} nodes={nodes} />
        <main className="main-content">
          <Routes>
            <RouterRoute path="/" element={<Suspense fallback={<div className="loading-view">Loading city overview…</div>}><Dashboard nodes={nodes} roads={roads} result={result} history={history} source={activeSource} destination={activeDestination} algorithm={algorithm} setSource={setSource} setDestination={setDestination} setAlgorithm={setAlgorithm} onCalculate={() => calculate()} /></Suspense>} />
            <RouterRoute path="/map" element={<Suspense fallback={<div className="loading-view">Loading city network…</div>}><CityMapPage nodes={nodes} roads={roads} setNodes={(update) => updateCollection('nodes', update)} setRoads={(update) => updateCollection('roads', update)} route={result?.path} /></Suspense>} />
            <RouterRoute path="/planner" element={<Suspense fallback={<div className="loading-view">Loading route planner…</div>}><RoutePlanner nodes={nodes} roads={roads} calculate={calculate} result={result} source={activeSource} setSource={setSource} destination={activeDestination} setDestination={setDestination} algorithm={algorithm} setAlgorithm={setAlgorithm} clearRoute={clearRoute} /></Suspense>} />
            <RouterRoute path="/visualizer" element={<Suspense fallback={<div className="loading-view">Loading algorithm lab…</div>}><AlgorithmVisualizer nodes={nodes} roads={roads} source={activeSource} setSource={setSource} destination={activeDestination} setDestination={setDestination} algorithm={algorithm} setAlgorithm={setAlgorithm} /></Suspense>} />
            <RouterRoute path="/comparison" element={<Suspense fallback={<div className="loading-view">Loading performance analytics…</div>}><AlgorithmComparison /></Suspense>} />
            <RouterRoute path="/algorithms" element={<Suspense fallback={<div className="loading-view">Loading algorithm guide…</div>}><AboutAlgorithms /></Suspense>} />
            <RouterRoute path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <footer className="app-footer"><span>URBANFLOW <i>·</i> SMART CITY ROUTE OPTIMIZATION</span><span>Designed for connected cities <b>●</b></span></footer>
      </div>
    </div>
  )
}

export default function App() {
  return <BrowserRouter><Workspace /></BrowserRouter>
}
