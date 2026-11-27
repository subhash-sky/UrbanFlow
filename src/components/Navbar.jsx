import { Bell, Menu, Search } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useState } from 'react'

const pageNames = {
  '/': 'City overview',
  '/map': 'City network',
  '/planner': 'Route planner',
  '/visualizer': 'Algorithm lab',
  '/comparison': 'Performance analytics',
  '/algorithms': 'Algorithm guide',
}

export default function Navbar({ onMenu, nodes }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [searchError, setSearchError] = useState('')
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const search = (event) => {
    event.preventDefault()
    const match = nodes.find((node) => node.name.toLowerCase().includes(query.trim().toLowerCase()))
    if (!query.trim() || !match) {
      setSearchError(query.trim() ? 'No matching location found.' : 'Enter a location name.')
      return
    }
    setSearchError('')
    setQuery('')
    navigate(`/map?location=${encodeURIComponent(match.id)}`)
  }
  return (
    <header className="topbar">
      <button className="icon-button mobile-menu" aria-label="Open navigation" onClick={onMenu}><Menu size={20} /></button>
      <div className="crumb"><span>UrbanFlow</span><b>/</b><strong>{pageNames[pathname] ?? 'City overview'}</strong></div>
      <div className="top-actions">
        <form className="searchbox" onSubmit={search}><Search size={16} /><input value={query} onChange={(event) => { setQuery(event.target.value); setSearchError('') }} placeholder="Search locations..." aria-label="Search locations" aria-describedby={searchError ? 'search-error' : undefined} />{searchError && <span id="search-error" className="search-error" role="status">{searchError}</span>}</form>
        <div className="top-divider" />
        <button className="icon-button notification-button" aria-label="Notifications" aria-expanded={notificationsOpen} onClick={() => setNotificationsOpen((open) => !open)}><Bell size={18} /><i /></button>
        {notificationsOpen && <div className="notification-popover"><div className="notification-title"><b>System status</b><span>NOW</span></div><div className="notification-item"><i className="status-light" /><span><b>City network online</b><small>{nodes.length} locations · {nodes.length ? 'road data synced' : 'add locations to begin'}</small></span></div><div className="notification-item"><i className="status-light" /><span><b>Routing engines ready</b><small>Dijkstra and Bellman-Ford available</small></span></div><button className="notification-dismiss" onClick={() => setNotificationsOpen(false)}>Dismiss</button></div>}
        <div className="user-avatar">DK</div>
      </div>
    </header>
  )
}
