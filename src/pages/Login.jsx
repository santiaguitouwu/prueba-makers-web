import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [error, setError]       = useState('')
  const [loading, setLoading]   = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await login(email, password)
      navigate(data.role === 'ADMIN' ? '/admin' : '/dashboard', { replace: true })
    } catch (err) {
      const msg = err?.response?.data?.message
      setError(msg || 'Credenciales incorrectas. Verifica tu correo y contraseña.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      {/* ── Left: brand panel ── */}
      <div className="login-panel-brand">
        <div className="login-brand-logo">
          <div className="logo-icon">
            <i className="bi bi-bank2" style={{ color: '#fff', fontSize: '1.1rem' }} />
          </div>
          <span>Banco Makers</span>
        </div>

        <div className="login-brand-body">
          <h2>Gestión de préstamos en tiempo real</h2>
          <p>
            Plataforma integral para solicitar, revisar y autorizar créditos.
            Transparente, rápida y segura para clientes y administradores.
          </p>
        </div>

        <div className="login-brand-stats">
          <div className="stat">
            <div className="n">360</div>
            <div className="l">Meses máx.</div>
          </div>
          <div className="stat">
            <div className="n">3</div>
            <div className="l">Estados</div>
          </div>
          <div className="stat">
            <div className="n">JWT</div>
            <div className="l">Seguridad</div>
          </div>
        </div>
      </div>

      {/* ── Right: form panel ── */}
      <div className="login-panel-form">
        <div className="login-form-box">
          <h1>Iniciar sesión</h1>
          <p className="subtitle">Ingresa tus credenciales para continuar.</p>

          {error && (
            <div className="alert-error">
              <i className="bi bi-exclamation-triangle-fill" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div style={{ marginBottom: '1.1rem' }}>
              <label className="form-label-custom">Correo electrónico</label>
              <input
                type="email"
                className="form-control-custom"
                placeholder="tu@correo.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                autoFocus
              />
            </div>

            <div style={{ marginBottom: '1.5rem' }}>
              <label className="form-label-custom">Contraseña</label>
              <input
                type="password"
                className="form-control-custom"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn-login" disabled={loading}>
              {loading && <span className="spinner-teal" />}
              {loading ? 'Verificando...' : 'Ingresar'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}