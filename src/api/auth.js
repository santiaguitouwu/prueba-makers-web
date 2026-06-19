import api from './client'

export const loginApi = (email, password) =>
  api.post('/api/auth/login', { email, password }).then(r => r.data)

export const registerApi = (email, password, fullName) =>
  api.post('/api/auth/register', { email, password, fullName }).then(r => r.data)