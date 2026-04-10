export interface User {
  id: string
  name: string
  email: string
  phone: string | null
  company: string | null
  city: string | null
  createdAt: string
}

export interface PagedResult<T> {
  items: T[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}

export interface UserQueryParams {
  page: number
  pageSize: number
  search?: string
  city?: string
  company?: string
}

export interface UserCreatePayload {
  name: string
  email: string
  phone: string | null
  company: string | null
  city: string | null
}

export interface ApiValidationError {
  title: string
  status: number
  errors: Record<string, string[]>
}

export interface ApiError {
  title: string
  status: number
  detail?: string
}

export interface FilterOptions {
  cities: string[]
  companies: string[]
}
