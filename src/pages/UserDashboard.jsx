import { useEffect, useState, useCallback, useRef } from 'react'
import { Modal } from 'bootstrap'
import Navbar from '../components/Navbar'
import { getMyLoans, createLoan } from '../api/loans'

const STATUS_LABEL = { PENDING: 'Pendiente', APPROVED: 'Aprobado', REJECTED: 'Rechazado' }
const STATUS_DESC  = {
  PENDING:  'Tu solicitud está siendo revisada por el equipo.',
  APPROVED: '¡Felicitaciones! Tu préstamo fue aprobado.',
  REJECTED: 'Tu solicitud no fue aprobada en esta oportunidad.',
}

const fmt = amount =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(amount)

const fmtDate = iso =>
  iso ? new Date(iso).toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'

function LoanCard({ loan }) {
  return (
    <div className="loan-card">
      <div className={`loan-card-stripe ${loan.status}`} />
      <div className="loan-card-body">
        <div className="loan-card-amount">{fmt(loan.amount)}</div>
        <div className="loan-card-meta">
          <span><i className="bi bi-calendar3 me-1" />{loan.termMonths} meses</span>
          <span><i className="bi bi-clock-history me-1" />Solicitado {fmtDate(loan.createdAt)}</span>
        </div>
        <div className="loan-card-footer">
          <span className={`status-badge ${loan.status}`}>
            {STATUS_LABEL[loan.status]}
          </span>
          <span style={{ fontSize: '.72rem', color: '#94A3B8' }}>
            {STATUS_DESC[loan.status]}
          </span>
        </div>
      </div>
    </div>
  )
}

export default function UserDashboard() {
  const [loans, setLoans]     = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState('')

  /* Modal state */
  const [amount, setAmount]       = useState('')
  const [term, setTerm]           = useState('')
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess]     = useState(false)
  const modalRef = useRef(null)

  const load = useCallback(async () => {
    try {
      setLoading(true)
      setError('')
      const data = await getMyLoans()
      setLoans(data)
    } catch {
      setError('No se pudieron cargar tus préstamos.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  function openModal() {
    setAmount('')
    setTerm('')
    setFormError('')
    setSuccess(false)
    const modal = new Modal(modalRef.current)
    modal.show()
  }

  function closeModal() {
    const instance = Modal.getInstance(modalRef.current)
    instance?.hide()
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setFormError('')
    const amt = parseFloat(amount)
    const mo  = parseInt(term, 10)
    if (!amt || amt <= 0)         { setFormError('El monto debe ser mayor a cero.'); return }
    if (!mo || mo < 1 || mo > 360){ setFormError('El plazo debe ser entre 1 y 360 meses.'); return }

    setSubmitting(true)
    try {
      const newLoan = await createLoan(amt, mo)
      setLoans(prev => [newLoan, ...prev])
      setSuccess(true)
      setTimeout(closeModal, 1500)
    } catch (err) {
      setFormError(err?.response?.data?.message || 'Error al crear el préstamo.')
    } finally {
      setSubmitting(false)
    }
  }

  const counts = {
    pending:  loans.filter(l => l.status === 'PENDING').length,
    approved: loans.filter(l => l.status === 'APPROVED').length,
    rejected: loans.filter(l => l.status === 'REJECTED').length,
  }

  return (
    <>
      <Navbar />
      <main className="page-main" style={{ maxWidth: 900, margin: '0 auto' }}>

        {/* Header */}
        <div className="page-header d-flex align-items-center justify-content-between flex-wrap gap-2">
          <div>
            <h1>Mis Préstamos</h1>
            <p>Consulta el estado de tus solicitudes o crea una nueva.</p>
          </div>
          <button
            className="btn btn-primary d-flex align-items-center gap-2"
            onClick={openModal}
            style={{ borderRadius: 10, padding: '.55rem 1.1rem' }}
          >
            <i className="bi bi-plus-lg" />
            Nueva solicitud
          </button>
        </div>

        {/* Mini stats */}
        {loans.length > 0 && (
          <div className="row g-3 mb-4">
            {[
              { key: 'pending',  label: 'Pendientes', icon: 'bi-hourglass-split',  cls: 'pending'  },
              { key: 'approved', label: 'Aprobados',  icon: 'bi-check-circle-fill',cls: 'approved' },
              { key: 'rejected', label: 'Rechazados', icon: 'bi-x-circle-fill',   cls: 'rejected' },
            ].map(({ key, label, icon, cls }) => (
              <div key={key} className="col-4">
                <div className={`stat-card ${cls}`}>
                  <div className="d-flex align-items-center justify-content-between">
                    <div className="stat-value">{counts[key]}</div>
                    <i className={`bi ${icon}`} style={{ fontSize: '1.3rem', opacity: .3 }} />
                  </div>
                  <div className="stat-label">{label}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="alert alert-danger d-flex align-items-center gap-2 rounded-3" role="alert">
            <i className="bi bi-exclamation-triangle-fill" />
            {error}
          </div>
        )}

        {/* Loans list */}
        {loading ? (
          <div className="d-flex align-items-center justify-content-center py-5 gap-3" style={{ color: '#64748B' }}>
            <div className="spinner-border spinner-border-sm" style={{ color: '#0D9488' }} />
            Cargando préstamos...
          </div>
        ) : loans.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon"><i className="bi bi-file-earmark-plus" /></div>
            <p style={{ fontWeight: 600, color: '#475569' }}>Aún no tienes préstamos</p>
            <p style={{ marginTop: '.5rem', fontSize: '.85rem' }}>
              Haz clic en "Nueva solicitud" para crear tu primer préstamo.
            </p>
          </div>
        ) : (
          <div className="d-flex flex-column gap-3">
            {loans.map(loan => <LoanCard key={loan.id} loan={loan} />)}
          </div>
        )}

      </main>

      {/* ── New Loan Modal ── */}
      <div className="modal fade" ref={modalRef} tabIndex="-1" aria-labelledby="loanModalLabel" aria-hidden="true">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content" style={{ borderRadius: 16, border: 'none', boxShadow: '0 20px 60px rgba(0,0,0,.15)' }}>
            <div className="modal-header" style={{ padding: '1.25rem 1.5rem' }}>
              <h5 className="modal-title" id="loanModalLabel">
                <i className="bi bi-file-earmark-plus me-2" style={{ color: '#0D9488' }} />
                Solicitar préstamo
              </h5>
              <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Cerrar" />
            </div>

            {success ? (
              <div className="modal-body text-center py-5">
                <div style={{ fontSize: '2.5rem', color: '#10B981' }}>
                  <i className="bi bi-check-circle-fill" />
                </div>
                <p style={{ fontWeight: 700, fontSize: '1.1rem', marginTop: '.75rem', color: '#047857' }}>
                  ¡Solicitud enviada!
                </p>
                <p style={{ color: '#64748B', fontSize: '.9rem' }}>
                  Tu préstamo quedó en estado <strong>Pendiente</strong>.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <div className="modal-body" style={{ padding: '1.5rem' }}>
                  {formError && (
                    <div className="alert-error mb-3">
                      <i className="bi bi-exclamation-triangle-fill" />
                      {formError}
                    </div>
                  )}

                  <div className="mb-3">
                    <label className="form-label-custom">Monto solicitado</label>
                    <div style={{ position: 'relative' }}>
                      <span style={{
                        position: 'absolute', left: '.9rem', top: '50%', transform: 'translateY(-50%)',
                        color: '#94A3B8', fontWeight: 700, fontSize: '.85rem',
                      }}>$</span>
                      <input
                        type="number"
                        className="form-control-custom"
                        style={{ paddingLeft: '1.75rem' }}
                        placeholder="500000"
                        value={amount}
                        onChange={e => setAmount(e.target.value)}
                        min="0.01"
                        step="any"
                        required
                      />
                    </div>
                    <div style={{ fontSize: '.72rem', color: '#94A3B8', marginTop: '.3rem' }}>
                      Monto mínimo: $0.01
                    </div>
                  </div>

                  <div className="mb-1">
                    <label className="form-label-custom">Plazo (meses)</label>
                    <input
                      type="number"
                      className="form-control-custom"
                      placeholder="12"
                      value={term}
                      onChange={e => setTerm(e.target.value)}
                      min="1"
                      max="360"
                      required
                    />
                    <div style={{ fontSize: '.72rem', color: '#94A3B8', marginTop: '.3rem' }}>
                      Entre 1 y 360 meses
                    </div>
                  </div>
                </div>

                <div className="modal-footer" style={{ padding: '1rem 1.5rem', gap: '.5rem' }}>
                  <button
                    type="button"
                    className="btn btn-light"
                    data-bs-dismiss="modal"
                    style={{ borderRadius: 10, fontWeight: 600 }}
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary d-flex align-items-center gap-2"
                    style={{ borderRadius: 10, fontWeight: 700 }}
                    disabled={submitting}
                  >
                    {submitting && <span className="spinner-teal" />}
                    {submitting ? 'Enviando...' : 'Solicitar préstamo'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
