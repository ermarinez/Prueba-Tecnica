import { useState, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useUsers } from '../hooks/useUsers'
import { useDebounce } from '../hooks/useDebounce'
import { useFilterOptions } from '../hooks/useFilterOptions'
import { usersApi } from '../api/usersApi'
import { UserTable } from '../components/UserTable'
import { UserFilters } from '../components/UserFilters'
import { Pagination } from '../components/Pagination'
import { CreateUserModal } from '../components/CreateUserModal'
import { UserDetailModal } from '../components/UserDetailModal'
import { TableSkeleton } from '../components/ui/Skeleton'
import { EmptyState } from '../components/ui/EmptyState'
import { ErrorState } from '../components/ui/ErrorState'

const PAGE_SIZE = 20

/** Read a safe integer from URLSearchParams; returns fallback when value is invalid. */
function safeInt(value: string | null, fallback: number, min = 1): number {
  const n = parseInt(value ?? '', 10)
  return Number.isFinite(n) && n >= min ? n : fallback
}

export default function UsersPage() {
  const [searchParams, setSearchParams] = useSearchParams()

  // ── Read state from URL ────────────────────────────────────────────────────
  const page = safeInt(searchParams.get('page'), 1)
  const rawSearch = searchParams.get('search') ?? ''
  const rawCity = searchParams.get('city') ?? ''
  const rawCompany = searchParams.get('company') ?? ''

  // ── Local controlled filter inputs (before debounce) ──────────────────────
  const [searchInput, setSearchInput] = useState(rawSearch)
  const [cityInput, setCityInput] = useState(rawCity)
  const [companyInput, setCompanyInput] = useState(rawCompany)

  // ── Debounced values (400 ms) — only these hit the URL / API ──────────────
  const search = useDebounce(searchInput, 400)
  const city = useDebounce(cityInput, 400)
  const company = useDebounce(companyInput, 400)

  // Sync debounced values → URL (resets to page 1 when filters change)
  useMemo(() => {
    const next = new URLSearchParams()
    next.set('page', page.toString())
    if (search) next.set('search', search)
    if (city) next.set('city', city)
    if (company) next.set('company', company)
    setSearchParams(next, { replace: true })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, city, company])

  // When filters change reset to page 1
  const handleFilterChange = (setter: (v: string) => void) => (v: string) => {
    setter(v)
    setSearchParams(prev => {
      const next = new URLSearchParams(prev)
      next.set('page', '1')
      return next
    }, { replace: true })
  }

  const handlePageChange = (newPage: number) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev)
      next.set('page', newPage.toString())
      return next
    }, { replace: true })
  }

  // ── Query params memo keeps object identity stable while values are same ──
  const queryParams = useMemo(
    () => ({ page, pageSize: PAGE_SIZE, search: search || undefined, city: city || undefined, company: company || undefined }),
    [page, search, city, company]
  )

  const { data, status, errorMessage, refetch } = useUsers(queryParams)
  const { options, refetchOptions } = useFilterOptions()

  // ── Modals ────────────────────────────────────────────────────────────────
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null)

  const handleDelete = async (id: string) => {
    if (!window.confirm('¿Eliminar este usuario?')) return
    await usersApi.deleteUser(id)
    refetch()
    setSelectedUserId(null)
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Usuarios</h1>
          {data && (
            <p className="text-sm text-gray-500 mt-0.5">
              {data.totalCount} usuario{data.totalCount !== 1 ? 's' : ''} en total
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
        >
          + Crear usuario
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 mb-4">
        <UserFilters
          search={searchInput}
          city={cityInput}
          company={companyInput}
          onSearchChange={handleFilterChange(setSearchInput)}
          options={options}
          onCityChange={handleFilterChange(setCityInput)}
          onCompanyChange={handleFilterChange(setCompanyInput)}
        />
      </div>

      {/* Table card */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        {status === 'loading' && <TableSkeleton rows={PAGE_SIZE} />}

        {status === 'error' && (
          <ErrorState message={errorMessage ?? 'Algo salió mal.'} onRetry={refetch} />
        )}

        {status === 'success' && data && (
          <>
            {data.items.length === 0 ? (
              <EmptyState />
            ) : (
              <>
                <UserTable users={data.items} onRowClick={setSelectedUserId} />
                <div className="border-t border-gray-100 px-6 py-3 flex items-center justify-between">
                  <span className="text-xs text-gray-400">
                    Página {data.page} de {data.totalPages}
                  </span>
                  <Pagination
                    page={data.page}
                    totalPages={data.totalPages}
                    onPageChange={handlePageChange}
                  />
                </div>
              </>
            )}
          </>
        )}
      </div>

      <CreateUserModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreated={() => { refetch(); refetchOptions() }}
      />

      <UserDetailModal
        userId={selectedUserId}
        onClose={() => setSelectedUserId(null)}
        onUpdated={() => { refetch(); refetchOptions() }}
        onDelete={handleDelete}
      />
    </div>
  )
}
