interface EmptyStateProps {
  title?: string
  description?: string
}

export function EmptyState({
  title = 'No se encontraron usuarios',
  description = 'Intenta ajustar tu búsqueda o filtros, o crea un nuevo usuario.',
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <svg
        className="w-16 h-16 text-gray-300 mb-4"
        fill="none"
        viewBox="0 0 64 64"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <circle cx="32" cy="26" r="12" stroke="currentColor" strokeWidth="2" />
        <path
          d="M10 54c0-12.15 9.85-22 22-22s22 9.85 22 22"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      <p className="text-lg font-medium text-gray-500">{title}</p>
      <p className="text-sm text-gray-400 mt-1 max-w-xs">{description}</p>
    </div>
  )
}
