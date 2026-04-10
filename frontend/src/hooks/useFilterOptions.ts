import { useState, useEffect, useCallback } from 'react'
import { usersApi } from '../api/usersApi'
import type { FilterOptions } from '../types/user'

const EMPTY: FilterOptions = { cities: [], companies: [] }

export function useFilterOptions() {
  const [options, setOptions] = useState<FilterOptions>(EMPTY)

  const refetchOptions = useCallback(() => {
    usersApi.getFilterOptions().then(setOptions).catch(() => {})
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    usersApi.getFilterOptions(controller.signal).then(setOptions).catch(() => {})
    return () => controller.abort()
  }, [])

  return { options, refetchOptions }
}
