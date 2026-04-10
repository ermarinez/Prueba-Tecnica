import axios, { AxiosError } from 'axios'
import type { ApiError, ApiValidationError } from '../types/user'

export const apiClient = axios.create({
  baseURL: '/api',
  timeout: 8000,
  headers: { 'Content-Type': 'application/json' },
})

/** Returns true when err is a network/timeout error (no response received). */
export function isNetworkError(err: unknown): boolean {
  return err instanceof AxiosError && !err.response
}

/** Extracts a human-readable message from an Axios error. */
export function getApiErrorMessage(err: unknown): string {
  if (!(err instanceof AxiosError)) return 'Unexpected error'
  if (!err.response) return 'Could not connect to the server. Check your connection.'

  const data = err.response.data as Partial<ApiError & ApiValidationError>

  if (err.response.status === 400 && data.errors) {
    const messages = Object.values(data.errors).flat()
    return messages.join(' ')
  }

  return data.detail ?? data.title ?? `Server error (${err.response.status})`
}
