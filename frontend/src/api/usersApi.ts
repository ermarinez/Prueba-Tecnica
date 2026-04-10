import { apiClient } from './axiosClient'
import type { FilterOptions, PagedResult, User, UserCreatePayload, UserQueryParams } from '../types/user'

export const usersApi = {
  getUsers(params: UserQueryParams, signal: AbortSignal): Promise<PagedResult<User>> {
    return apiClient
      .get<PagedResult<User>>('/users', { params, signal })
      .then(r => r.data)
  },

  getUserById(id: string, signal?: AbortSignal): Promise<User> {
    return apiClient
      .get<User>(`/users/${id}`, { signal })
      .then(r => r.data)
  },

  createUser(payload: UserCreatePayload): Promise<User> {
    return apiClient
      .post<User>('/users', payload)
      .then(r => r.data)
  },

  updateUser(id: string, payload: UserCreatePayload): Promise<User> {
    return apiClient
      .put<User>(`/users/${id}`, payload)
      .then(r => r.data)
  },

  deleteUser(id: string): Promise<void> {
    return apiClient
      .delete(`/users/${id}`)
      .then(() => undefined)
  },

  getFilterOptions(signal?: AbortSignal): Promise<FilterOptions> {
    return apiClient
      .get<FilterOptions>('/users/options', { signal })
      .then(r => r.data)
  },
}
