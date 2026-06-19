import { useEffect, useState, useCallback } from 'react'
import Navbar from '../components/Navbar'
import { getAllLoans, approveLoan, rejectLoan } from '../api/loans'

const STATUS_LABEL = { PENDING: 'Pendiente', APPROVED: 'Aprobado', REJECTED: 'Rechazado' }

const fmt = amount =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(amount)

const fmtDate = iso =>
  iso ? new Date(iso).toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'

export default function AdminDashboard() {
  const [loans, setLoans]       = useState([])
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState('')
  const [actionId, setActionId] = useState(null)

  const load = useCallback(async () => {
    try {
      setLoading(true)
      setError('')
      const data = await getAllLoans()
      setLoans(data)
    } catch {
      setError('No se pudo cargar la lista de préstamos.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  async function handleAction(id, action) {
    setActionId(id)
    try {
      const updated = await action(id)
      setLoans(prev => prev.map(l => l.id === updated.id ? updated : l))
    } catch {
      alert('Error al procesar la acción. Intenta de nuevo.')
    } finally {
      setActionId(null)
    }
  }

  const counts = {
    total:    loans.length,
    pending:  loans.filter(l => l.status === 'PENDING').length,
    approved: loans.filter(l => l.status === 'APPROVED').length,
    rejected: loans.filter(l => l.status === 'REJECTED').length,
  }

  return (
    <>
      <Navbar />
      <main className="page-main" style={{ maxWidth: 1100, margin: '0 auto' }}>

        {/* Header */}
        <div className="page-header d-flex align-items-center justify-content-between flex-wrap gap-2">
          <div>
            <h1>Gestión de Préstamos</h1>
            <p>Revisa y autoriza las solicitudes de los clientes.</p>
          </div>
          <button
            className="btn btn-primary d-flex align-items-center gap-2"
            onClick={load}
            disabled={loading}
            style={{ borderRadius: 10 }}
          >
            <i className={`bi bi-arrow-clockwise ${loading ? 'spin-icon' : ''}`} />
            Actualizar
          </button>
        </div>

        {/* Stats */}
        <div className="row g-3 mb-4">
          {[
            { key: 'total',    label: 'Total',     icon: 'bi-files',            cls: 'total'    },
            { key: 'pending',  label: 'Pendientes',icon: 'bi-hourglass-split',  cls: 'pending'  },
            { key: 'approved', label: 'Aprobados', icon: 'bi-check-circle-fill',cls: 'approved' },
            { key: 'rejected', label: 'Rechazados',icon: 'bi-x-circle-fill',   cls: 'rejected' },
          ].map(({ key, label, icon, cls }) => (
            <div key={key} className="col-6 col-md-3">
              <div className={`stat-card ${cls}`}>
                <div className="d-flex align-items-center justify-content-between">
                  <div className="stat-value">{counts[key]}</div>
                  <i className={`bi ${icon}`} style={{ fontSize: '1.4rem', opacity: .35 }} />
                </div>
                <div className="stat-label">{label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Error */}
        {error && (
          <div className="alert alert-danger d-flex align-items-center gap-2 rounded-3" role="alert">
            <i className="bi bi-exclamation-triangle-fill" />
            {error}
          </div>
        )}

        {/* Table */}
        <div className="loans-table-wrap">
          {loading && !loans.length ? (
            <div className="d-flex align-items-center justify-content-center py-5 gap-3" style={{ color: '#64748B' }}>
              <div className="spinner-border spinner-border-sm" style={{ color: '#0D9488' }} />
              Cargando préstamos...
            </div>
          ) : loans.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon"><i className="bi bi-inbox" /></div>
              <p>No hay préstamos registrados todavía.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table loans-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Cliente</th>
                    <th>Monto</th>
                    <th>Plazo</th>
                    <th>Estado</th>
                    <th>Solicitado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {loans.map(loan => (
                    <tr key={loan.id}>
                      <td style={{ color: '#94A3B8', fontWeight: 600 }}>#{loan.id}</td>
                      <td>
                        <span style={{ fontSize: '.8rem', fontWeight: 600, color: '#475569' }}>
                          <i className="bi bi-person-circle me-1" />
                          ID {loan.userId}
                        </span>
                      </td>
                      <td className="amount-cell">{fmt(loan.amount)}</td>
                      <td style={{ color: '#475569' }}>{loan.termMonths} meses</td>
                      <td>
                        <span className={`status-badge ${loan.status}`}>
                          {STATUS_LABEL[loan.status]}
                        </span>
                      </td>
                      <td style={{ color: '#94A3B8', fontSize: '.8rem' }}>{fmtDate(loan.createdAt)}</td>
                      <td>
                        {loan.status === 'PENDING' ? (
                          <>
                            <button
                              className="btn-approve mb-2"
                              disabled={actionId === loan.id}
                              onClick={() => handleAction(loan.id, approveLoan)}
                            >
                              {actionId === loan.id ? '...' : <><i className="bi bi-check-lg me-1" />Aprobar</>}
                            </button>
                            <button
                              className="btn-reject"
                              disabled={actionId === loan.id}
                              onClick={() => handleAction(loan.id, rejectLoan)}
                            >
                              {actionId === loan.id ? '...' : <><i className="bi bi-x-lg me-1" />Rechazar</>}
                            </button>
                          </>
                        ) : (
                          <span style={{ fontSize: '.75rem', color: '#CBD5E1' }}>
                            {loan.status === 'APPROVED'
                              ? `Aprobado ${fmtDate(loan.reviewedAt)}`
                              : `Rechazado ${fmtDate(loan.reviewedAt)}`}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </main>
    </>
  )
}