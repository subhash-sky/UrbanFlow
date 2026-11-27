# UrbanFlow — Smart City Route Optimization

UrbanFlow is a responsive route-planning and graph-algorithm dashboard for a sample Delhi road network. It compares Dijkstra's shortest-path algorithm with Bellman–Ford and visualizes graph traversal on an OpenStreetMap-backed Leaflet map.

## Run locally

```sh
npm install
npm run dev
```

Create a production build with `npm run build`; run Oxlint with `npm run lint`.

## Features

- Dashboard with network statistics, recent route calculations, and a live map.
- City network editor for adding locations from the map, creating weighted roads, and editing or deleting locations and roads.
- Route planner with Dijkstra or Bellman–Ford, route steps, distance, visited-node count, execution time, and an estimated drive time based on 30 km/h.
- Step-by-step algorithm visualizer with playback, stepping, pause, reset, and speed controls.
- Reproducible benchmarks at 10, 50, 100, 250, and 500 vertices. Both algorithms run against the same connected graph at each size.
- Algorithm guide covering graph concepts, complexity, trade-offs, and negative-cycle detection.
- Custom city networks are saved in browser `localStorage` under `urbanflow-city-network-v1`.

The sample network contains ten locations in central Delhi. Road distances are positive and bidirectional. The city editor rejects non-positive weights; Bellman–Ford also supports directed negative-weight graph inputs and reports reachable negative cycles. Dijkstra requires non-negative weights.

Benchmark times use `performance.now()` and vary with the device, browser, and system load. OpenStreetMap tiles are used without a paid API key.
