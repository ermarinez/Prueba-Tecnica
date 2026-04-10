interface PaginationProps {
  page: number
  totalPages: number
  onPageChange: (page: number) => void
}

export function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
  if (totalPages <= 1) return null

  const pages = buildPageRange(page, totalPages)

  return (
    <nav className="flex items-center justify-center gap-1 py-4" aria-label="Pagination">
      <PageButton
        label="Anterior"
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
      />

      {pages.map((p, idx) =>
        p === '...' ? (
          <span key={`ellipsis-${idx}`} className="px-3 py-1 text-gray-400 select-none">
            …
          </span>
        ) : (
          <PageButton
            key={p}
            label={String(p)}
            onClick={() => onPageChange(p as number)}
            active={p === page}
          />
        )
      )}

      <PageButton
        label="Siguiente"
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages}
      />
    </nav>
  )
}

function PageButton({
  label,
  onClick,
  disabled = false,
  active = false,
}: {
  label: string
  onClick: () => void
  disabled?: boolean
  active?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={[
        'px-3 py-1 rounded text-sm font-medium transition-colors',
        active
          ? 'bg-indigo-600 text-white'
          : disabled
          ? 'text-gray-300 cursor-not-allowed'
          : 'text-gray-600 hover:bg-gray-100',
      ].join(' ')}
    >
      {label}
    </button>
  )
}

function buildPageRange(current: number, total: number): (number | '...')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  if (current <= 4) return [1, 2, 3, 4, 5, '...', total]
  if (current >= total - 3) return [1, '...', total - 4, total - 3, total - 2, total - 1, total]
  return [1, '...', current - 1, current, current + 1, '...', total]
}
