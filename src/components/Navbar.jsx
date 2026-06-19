import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { auth, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <nav className="app-navbar">
      <a href="#" className="brand">
        <span className="brand-icon">
          <i className="bi bi-bank2" style={{ color: '#fff' }} />
        </span>
        Banco Makers
      </a>

      <div className="ms-auto d-flex align-items-center gap-3">
        <span className="user-chip">
          <i className={`bi ${auth?.role === 'ADMIN' ? 'bi-shield-fill' : 'bi-person-fill'}`} />
          {auth?.email}
          <span style={{
            background: auth?.role === 'ADMIN' ? 'rgba(13,148,136,.4)' : 'rgba(255,255,255,.15)',
            borderRadius: '999px',
            padding: '1px 8px',
            fontSize: '.65rem',
            fontWeight: 800,
            letterSpacing: '.06em',
          }}>
            {auth?.role}
          </span>
        </span>
        <button className="btn-logout" onClick={handleLogout}>
          <i className="bi bi-box-arrow-right me-1" />
          Salir
        </button>
      </div>
    </nav>
  )
}