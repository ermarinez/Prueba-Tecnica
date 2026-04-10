import { useState, useEffect, useRef } from 'react'
import { usersApi } from '../api/usersApi'
import { getApiErrorMessage, isNetworkError } from '../api/axiosClient'
import type { PagedResult, User, UserQueryParams } from '../types/user'

type Status = 'idle' | 'loading' | 'success' | 'error'

interface UseUsersState {
  data: PagedResult<User> | null
  status: Status
  errorMessage: string | null
  isNetworkFailure: boolean
}

export function useUsers(params: UserQueryParams) {
  const [state, setState] = useState<UseUsersState>({
    data: null,
    status: 'idle',
    errorMessage: null,
    isNetworkFailure: false,
  })

  // Use a ref for the latest params so the effect can always see the current values
  // without needing params in its dependency array (which would change every render).
  const paramsRef = useRef(params)
  paramsRef.current = params

  // Serialize to a stable key so the effect fires only when values actually change.
  const paramsKey = JSON.stringify(params)

  const retryRef = useRef<() => void>(() => undefined)

  useEffect(() => {
    const controller = new AbortController()

    setState((s: UseUsersState) => ({ ...s, status: 'loading', errorMessage: null, isNetworkFailure: false }))

    usersApi
      .getUsers(paramsRef.current, controller.signal)
      .then(data => {
        setState({ data, status: 'success', errorMessage: null, isNetworkFailure: false })
      })
      .catch(err => {
        if ((err as { name?: string }).name === 'CanceledError') return
        const networkFail = isNetworkError(err)
        setState((s: UseUsersState) => ({
          ...s,
          status: 'error',
          errorMessage: getApiErrorMessage(err),
          isNetworkFailure: networkFail,
        }))
      })

    // Expose a retry function that restarts the same effect imperatively
    retryRef.current = () => controller.abort()

    return () => controller.abort()
  }, [paramsKey]) // eslint-disable-line react-hooks/exhaustive-deps

  const refetch = () => {
    setState((s: UseUsersState) => ({ ...s, status: 'loading', errorMessage: null }))
    const controller = new AbortController()
    usersApi
      .getUsers(paramsRef.current, controller.signal)
      .then(data => setState({ data, status: 'success', errorMessage: null, isNetworkFailure: false }))
      .catch(err => {
        if ((err as { name?: string }).name === 'CanceledError') return
        setState((s: UseUsersState) => ({
          ...s,
          status: 'error',
          errorMessage: getApiErrorMessage(err),
          isNetworkFailure: isNetworkError(err),
        }))
      })
  }

  return { ...state, refetch }
}
