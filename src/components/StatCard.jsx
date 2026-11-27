export default function StatCard({ icon: Icon, label, value, unit, trend, accent = 'blue', footnote }) {
  return (
    <article className={`stat-card accent-${accent}`}>
      <div className="stat-top"><span className="stat-icon"><Icon size={17} /></span>{trend && <span className="stat-trend">{trend}</span>}</div>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}<small>{unit}</small></div>
      <div className="stat-foot">{footnote}</div>
    </article>
  )
}
