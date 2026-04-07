import { Link2, Library, Eye, RefreshCcw, Heart } from 'lucide-react'

export default function Header({ synced, fontCount, onSync, view, onViewChange }) {
  return (
    <header className="header">
      <div className="header-left">
        <div className="logo">
          <span className="logo-mark">lf</span>
          <span className="logo-text">LocalFont</span>
        </div>

        {synced && (
          <span className="font-count">{fontCount} fonts</span>
        )}
      </div>

      {synced && (
        <nav className="header-nav">
          <button
            className={`nav-btn ${view === 'combos' ? 'active' : ''}`}
            onClick={() => onViewChange('combos')}
          >
            <span className="nav-icon"><Link2 size={15} /></span>
            Pairings
          </button>
          <button
            className={`nav-btn ${view === 'library' ? 'active' : ''}`}
            onClick={() => onViewChange('library')}
          >
            <span className="nav-icon"><Library size={15} /></span>
            Library
          </button>
          <button
            className={`nav-btn ${view === 'preview' ? 'active' : ''}`}
            onClick={() => onViewChange('preview')}
          >
            <span className="nav-icon"><Eye size={15} /></span>
            Preview
          </button>
          <button
            className={`nav-btn ${view === 'favorites' ? 'active' : ''}`}
            onClick={() => onViewChange('favorites')}
          >
            <span className="nav-icon"><Heart size={15} /></span>
            Favorites
          </button>
        </nav>
      )}

      <div className="header-right">
        {synced && (
          <button className="btn btn-ghost" onClick={onSync}>
            <RefreshCcw size={14} />
            Re-sync
          </button>
        )}
      </div>
    </header>
  )
}
