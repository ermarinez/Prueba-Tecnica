import type { ChangeEvent } from 'react'
import type { FilterOptions } from '../types/user'

interface UserFiltersProps {
  search: string
  city: string
  company: string
  options: FilterOptions
  onSearchChange: (v: string) => void
  onCityChange: (v: string) => void
  onCompanyChange: (v: string) => void
}

export function UserFilters({
  search,
  city,
  company,
  options,
  onSearchChange,
  onCityChange,
  onCompanyChange,
}: UserFiltersProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {/* Search — stays as free-text input */}
      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Search</label>
        <input
          type="text"
          value={search}
          onChange={(e: ChangeEvent<HTMLInputElement>) => onSearchChange(e.target.value)}
          placeholder="Name or email…"
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
        />
      </div>

      {/* City — dropdown populated from existing users */}
      <FilterSelect
        label="City"
        value={city}
        options={options.cities}
        onChange={onCityChange}
      />

      {/* Company — dropdown populated from existing users */}
      <FilterSelect
        label="Company"
        value={company}
        options={options.companies}
        onChange={onCompanyChange}
      />
    </div>
  )
}

function FilterSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: string
  options: string[]
  onChange: (v: string) => void
}) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">{label}</label>
      <select
        value={value}
        onChange={(e: ChangeEvent<HTMLSelectElement>) => onChange(e.target.value)}
        className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition bg-white"
      >
        <option value="">All {label.toLowerCase()}s</option>
        {options.map(opt => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </div>
  )
}
