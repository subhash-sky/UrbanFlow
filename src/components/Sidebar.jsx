import { NavLink } from 'react-router-dom'
import { Activity, BookOpen, GitCompare, LayoutDashboard, Map, Route, Waypoints, X } from 'lucide-react'

const links = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/map', label: 'City network', icon: Map },
  { to: '/planner', label: 'Route planner', icon: Route },
  { to: '/visualizer', label: 'Algorithm lab', icon: Waypoints },
  { to: '/comparison', label: 'Performance', icon: GitCompare },
  { to: '/algorithms', label: 'About algorithms', icon: BookOpen },
]

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {open && <button className="sidebar-backdrop" aria-label="Close navigation" onClick={onClose} />}
      <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><Activity size={21} /></div>
          <div><strong>URBAN<span>FLOW</span></strong><small>SMART CITY SYSTEMS</small></div>
          <button className="icon-button sidebar-close" aria-label="Close navigation" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="nav-caption">WORKSPACE</div>
        <nav className="side-nav">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} onClick={onClose} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Icon size={18} strokeWidth={1.8} /><span>{label}</span>{label === 'Algorithm lab' && <i className="live-dot" />}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="city-status"><span className="status-light" /><div><b>Network online</b><small>Delhi urban grid</small></div></div>
          <div className="sidebar-foot">URBANFLOW CONSOLE <span>v1.0.0</span></div>
        </div>
      </aside>
    </>
  )
}
