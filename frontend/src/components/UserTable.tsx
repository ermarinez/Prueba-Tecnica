import type { User } from '../types/user'

interface UserTableProps {
  users: User[]
  onRowClick: (id: string) => void
}

export function UserTable({ users, onRowClick }: UserTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200 text-sm">
        <thead className="bg-gray-50">
          <tr>
            {['Nombre', 'Correo', 'Teléfono', 'Empresa', 'Ciudad', 'Creado'].map(h => (
              <th
                key={h}
                className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-100">
          {users.map(user => (
            <tr
              key={user.id}
              onClick={() => onRowClick(user.id)}
              className="hover:bg-indigo-50 transition-colors cursor-pointer"
            >
              <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">{user.name}</td>
              <td className="px-6 py-4 text-gray-600 whitespace-nowrap">{user.email}</td>
              <td className="px-6 py-4 text-gray-500 whitespace-nowrap">{user.phone ?? '—'}</td>
              <td className="px-6 py-4 text-gray-500 whitespace-nowrap">{user.company ?? '—'}</td>
              <td className="px-6 py-4 text-gray-500 whitespace-nowrap">{user.city ?? '—'}</td>
              <td className="px-6 py-4 text-gray-400 whitespace-nowrap">
                {new Date(user.createdAt).toLocaleDateString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
