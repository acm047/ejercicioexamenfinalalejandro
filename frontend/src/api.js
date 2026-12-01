import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api',
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
  timeout: 15000,
})

/**
 * Devuelve un mensaje legible a partir de un error de axios.
 */
export function getErrorMessage(error) {
  if (error.response) {
    const data = error.response.data
    if (data && data.errors) {
      const first = Object.values(data.errors)[0]
      if (Array.isArray(first)) return first[0]
      if (first) return String(first)
    }
    if (data && data.message) return data.message
    return `El servidor respondió con el código ${error.response.status}.`
  }

  if (error.code === 'ECONNABORTED') {
    return 'La petición tardó demasiado. Inténtalo de nuevo.'
  }

  if (error.request) {
    return 'No se pudo conectar con el servidor. Verifica que la API esté en marcha.'
  }

  return error.message || 'Ha ocurrido un error inesperado.'
}

/**
 * Devuelve el objeto de errores por campo (respuesta 422 de Laravel).
 */
export function getFieldErrors(error) {
  const errors = error.response?.data?.errors
  return errors && typeof errors === 'object' ? errors : {}
}

/**
 * Sube la foto de un docente a Cloudinary a través del backend.
 */
export function uploadTeacherImage(id, file) {
  const data = new FormData()
  data.append('imagen', file)

  return api.post(`/teachers/${id}/image`, data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}

export default api
