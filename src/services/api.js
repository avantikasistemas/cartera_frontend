import axios from 'axios'
import apiUrl from '../../config.js'

const api = axios.create({
  baseURL: apiUrl,
  headers: {
    'Content-Type': 'application/json',
    'accept': 'application/json',
  },
})

// Adjunta el JWT en cada petición si existe en localStorage
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Desempaqueta el .data de axios → los llamadores reciben directamente el JSON del backend
// { code, message, data } en lugar del objeto axios completo
api.interceptors.response.use(
  (response) => response.data,
  (error) => Promise.reject(error)
)

// ── Auth ─────────────────────────────────────────────────────────────────────
export const loginUser = (payload) => api.post('/auth/login', payload)

// ── Estados / Envíos ─────────────────────────────────────────────────────────
export const getEstados    = (params = {}) => api.post('/estados/listar', params)
export const generarPdf    = (payload)     => api.post('/estados/pdf-preview', payload, { responseType: 'blob' })
export const enviarWhatsapp = (payload)    => api.post('/estados/enviar', payload)
export const enviarMasivo  = (payload)     => api.post('/estados/enviar-masivo', payload)
export const getKpis       = ()            => api.post('/kpis/listar', {})

// ── Contactos ─────────────────────────────────────────────────────────────────
export const getContactos   = (params = {}) => api.post('/contactos/listar', params)
export const createContacto = (payload)     => api.post('/contactos/crear', payload)

// ── Logs ──────────────────────────────────────────────────────────────────────
export const getLogs = () => api.post('/logs/listar', {})

// ── Gestiones ─────────────────────────────────────────────────────────────────
export const createGestion         = (payload) => api.post('/gestiones/crear', payload)
export const getHistorialGestiones = (nit)     => api.post('/gestiones/historial', { nit })

export default api
