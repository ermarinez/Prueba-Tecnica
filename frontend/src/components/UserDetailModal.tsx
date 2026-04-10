import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { usersApi } from '../api/usersApi'
import { getApiErrorMessage } from '../api/axiosClient'
import type { User } from '../types/user'

const schema = z.object({
  name: z.string().min(1, 'El nombre es requerido').max(100, 'Máximo 100 caracteres').regex(/^[^\d]+$/, 'El nombre no puede contener números'),
  email: z.string().min(1, 'El correo es requerido').max(150, 'Máximo 150 caracteres').email('Correo inválido'),
  phone: z
    .string()
    .max(20, 'Máximo 20 caracteres')
    .regex(/^\+?[\d\s\-()+]+$/, 'El teléfono contiene caracteres no permitidos')
    .optional()
    .or(z.literal('')),
  company: z.string().max(100, 'Máximo 100 caracteres').optional().or(z.literal('')),
  city: z.string().max(100, 'Máximo 100 caracteres').optional().or(z.literal('')),
})

type FormValues = z.infer<typeof schema>

interface UserDetailModalProps {
  userId: string | null
  onClose: () => void
  onUpdated: () => void
  onDelete: (id: string) => void
}

export function UserDetailModal({ userId, onClose, onUpdated, onDelete }: UserDetailModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(false)
  const [fetchError, setFetchError] = useState<string | null>(null)
  const [editing, setEditing] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) })

  // Open/close dialog and fetch user when userId changes
  useEffect(() => {
    if (userId) {
      dialogRef.current?.showModal()
      setLoading(true)
      setFetchError(null)
      setUser(null)
      setEditing(false)
      const controller = new AbortController()
      usersApi
        .getUserById(userId, controller.signal)
        .then(setUser)
        .catch(err => setFetchError(getApiErrorMessage(err)))
        .finally(() => setLoading(false))
      return () => controller.abort()
    } else {
      dialogRef.current?.close()
      setEditing(false)
    }
  }, [userId])

  // Pre-fill form whenever user data arrives (separate from edit state)
  useEffect(() => {
    if (user) reset(toForm(user))
  }, [user, reset])

  const handleClose = () => {
    setEditing(false)
    onClose()
  }

  const cancelEdit = () => {
    setEditing(false)
    if (user) reset(toForm(user))
  }

  const onSubmit = async (values: FormValues) => {
    if (!userId) return
    try {
      const updatedUser = await usersApi.updateUser(userId, {
        name: values.name,
        email: values.email,
        phone: values.phone || null,
        company: values.company || null,
        city: values.city || null,
      })
      onUpdated()
      setUser(updatedUser)
      setEditing(false)
    } catch (err) {
      setError('root', { message: getApiErrorMessage(err) })
    }
  }

  if (!userId) return null

  return (
    <dialog
      ref={dialogRef}
      onClose={handleClose}
      className="rounded-xl shadow-2xl p-0 w-full max-w-md backdrop:bg-black/40 open:flex open:flex-col"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
        <h2 className="text-lg font-semibold text-gray-800">
          {editing ? 'Editar usuario' : 'Detalle de usuario'}
        </h2>
        <button
          type="button"
          onClick={handleClose}
          className="text-gray-400 hover:text-gray-600 transition-colors text-xl leading-none"
          aria-label="Close"
        >
          ×
        </button>
      </div>

      {/* Body */}
      <div className="px-6 py-5">
        {loading && (
          <div className="space-y-3 animate-pulse">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-10 bg-gray-100 rounded-lg" />
            ))}
          </div>
        )}

        {fetchError && (
          <div className="bg-red-50 text-red-700 text-sm px-4 py-3 rounded-lg">{fetchError}</div>
        )}

        {/* View mode */}
        {user && !editing && (
          <dl className="flex flex-col gap-4">
            <DetailRow label="Nombre" value={user.name} />
            <DetailRow label="Correo" value={user.email} />
            <DetailRow label="Teléfono" value={user.phone ?? '—'} />
            <DetailRow label="Empresa" value={user.company ?? '—'} />
            <DetailRow label="Ciudad" value={user.city ?? '—'} />
            <DetailRow label="Creado" value={new Date(user.createdAt).toLocaleDateString()} />
          </dl>
        )}

        {/* Edit mode */}
        {user && editing && (
          <form
            id="edit-user-form"
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-4"
            noValidate
          >
            {errors.root && (
              <div className="bg-red-50 text-red-700 text-sm px-4 py-3 rounded-lg">
                {errors.root.message}
              </div>
            )}

            <Field label="Nombre *" error={errors.name?.message}>
              <input
                {...register('name')}
                type="text"
                className={inputClass(!!errors.name)}
              />
            </Field>

            <Field label="Correo *" error={errors.email?.message}>
              <input
                {...register('email')}
                type="email"
                className={inputClass(!!errors.email)}
              />
            </Field>

            <Field label="Teléfono" error={errors.phone?.message}>
              <input
                {...register('phone')}
                type="text"
                inputMode="numeric"
                className={inputClass(!!errors.phone)}
              />
            </Field>

            <div className="grid grid-cols-2 gap-4">
              <Field label="Empresa" error={errors.company?.message}>
                <input
                  {...register('company')}
                  type="text"
                  className={inputClass(!!errors.company)}
                />
              </Field>
              <Field label="Ciudad" error={errors.city?.message}>
                <input
                  {...register('city')}
                  type="text"
                  className={inputClass(!!errors.city)}
                />
              </Field>
            </div>
          </form>
        )}
      </div>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-gray-100 flex justify-between">
        {!editing ? (
          <>
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Cerrar
            </button>
            {user && (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onDelete(user.id)}
                  className="px-4 py-2 text-sm font-medium text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
                >
                  Eliminar
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  Editar
                </button>
              </div>
            )}
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={cancelEdit}
              disabled={isSubmitting}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="edit-user-form"
              disabled={isSubmitting}
              className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
            >
              {isSubmitting ? 'Guardando…' : 'Guardar cambios'}
            </button>
          </>
        )}
      </div>
    </dialog>
  )
}

function toForm(u: User): FormValues {
  return {
    name: u.name,
    email: u.email,
    phone: u.phone ?? '',
    company: u.company ?? '',
    city: u.city ?? '',
  }
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{label}</dt>
      <dd className="text-sm text-gray-900 bg-gray-50 rounded-lg px-3 py-2">{value}</dd>
    </div>
  )
}

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-sm font-medium text-gray-700">{label}</label>
      {children}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  )
}

function inputClass(hasError: boolean) {
  return [
    'border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 transition',
    hasError
      ? 'border-red-400 focus:ring-red-300'
      : 'border-gray-300 focus:ring-indigo-500 focus:border-transparent',
  ].join(' ')
}
