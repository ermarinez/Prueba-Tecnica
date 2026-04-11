import axios, { AxiosError } from 'axios'
import type { ApiError, ApiValidationError } from '../types/user'

export const apiClient = axios.create({
  baseURL: '/api',
  timeout: 8000,
  headers: { 'Content-Type': 'application/json' },
})

export function isNetworkError(err: unknown): boolean {
  return err instanceof AxiosError && !err.response
}

export function getApiErrorMessage(err: unknown): string {
  if (!(err instanceof AxiosError)) return 'Error inesperado'
  if (!err.response) return 'No se pudo conectar al servidor. Revisá tu conexión.'

  const data = err.response.data as Partial<ApiError & ApiValidationError>

  if (err.response.status === 400 && data.errors) {
    return Object.values(data.errors).flat().join(' ')
  }

  return data.detail ?? data.title ?? `Error del servidor (${err.response.status})`
}
