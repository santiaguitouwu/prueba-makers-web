import api from './client'

export const getMyLoans  = ()         => api.get('/api/loans/me').then(r => r.data)
export const getAllLoans  = ()         => api.get('/api/loans').then(r => r.data)
export const createLoan  = (amount, termMonths) =>
  api.post('/api/loans', { amount, termMonths }).then(r => r.data)
export const approveLoan = id => api.patch(`/api/loans/${id}/approve`).then(r => r.data)
export const rejectLoan  = id => api.patch(`/api/loans/${id}/reject`).then(r => r.data)