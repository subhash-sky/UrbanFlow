import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

export function BenchmarkChart({ data, metric = 'time', type = 'line' }) {
  const timeMetric = metric === 'time'
  const dKey = timeMetric ? 'dijkstraTime' : 'dijkstraOps'
  const bKey = timeMetric ? 'bellmanTime' : 'bellmanOps'
  const suffix = timeMetric ? ' ms' : ' ops'
  const Chart = type === 'bar' ? BarChart : LineChart
  return (
    <ResponsiveContainer width="100%" height="100%">
      <Chart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
        <CartesianGrid stroke="#253347" strokeDasharray="3 5" vertical={false} />
        <XAxis dataKey="size" stroke="#71819a" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} tickFormatter={(value) => `${value} nodes`} />
        <YAxis stroke="#71819a" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
        <Tooltip contentStyle={{ background: '#111c2c', border: '1px solid #293a50', borderRadius: 10, color: '#edf4ff' }} formatter={(value) => [`${value}${suffix}`]} labelFormatter={(value) => `${value} vertices`} />
        <Legend wrapperStyle={{ color: '#9aa9bd', fontSize: 12 }} />
        {type === 'bar' ? <>
          <Bar dataKey={dKey} name="Dijkstra" fill="#6ba6ff" radius={[4, 4, 0, 0]} />
          <Bar dataKey={bKey} name="Bellman-Ford" fill="#b68aff" radius={[4, 4, 0, 0]} />
        </> : <>
          <Line type="monotone" dataKey={dKey} name="Dijkstra" stroke="#6ba6ff" strokeWidth={2.5} dot={{ fill: '#6ba6ff', r: 4 }} activeDot={{ r: 6 }} />
          <Line type="monotone" dataKey={bKey} name="Bellman-Ford" stroke="#b68aff" strokeWidth={2.5} dot={{ fill: '#b68aff', r: 4 }} activeDot={{ r: 6 }} />
        </>}
      </Chart>
    </ResponsiveContainer>
  )
}
