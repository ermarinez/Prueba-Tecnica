import { useEffect, useRef, type ReactNode } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { usersApi } from '../api/usersApi'
import { getApiErrorMessage } from '../api/axiosClient'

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

interface CreateUserModalProps {
  open: boolean
  onClose: () => void
  onCreated: () => void
}

export function CreateUserModal({ open, onClose, onCreated }: CreateUserModalProps) {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) })

  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (open) {
      dialogRef.current?.showModal()
    } else {
      dialogRef.current?.close()
      reset()
    }
  }, [open, reset])

  const onSubmit = async (values: FormValues) => {
    try {
      await usersApi.createUser({
        name: values.name,
        email: values.email,
        phone: values.phone || null,
        company: values.company || null,
        city: values.city || null,
      })
      onCreated()
      onClose()
    } catch (err) {
      const msg = getApiErrorMessage(err)
      setError('root', { message: msg })
    }
  }

  if (!open) return null

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      className="rounded-xl shadow-2xl p-0 w-full max-w-lg backdrop:bg-black/40 open:flex open:flex-col"
    >
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
        <h2 className="text-lg font-semibold text-gray-800">Crear usuario</h2>
        <button
          type="button"
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 transition-colors text-xl leading-none"
          aria-label="Close"
        >
          ×
        </button>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="px-6 py-5 flex flex-col gap-4" noValidate>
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
            placeholder="Juan Pérez"
          />
        </Field>

        <Field label="Correo *" error={errors.email?.message}>
          <input
            {...register('email')}
            type="email"
            className={inputClass(!!errors.email)}
            placeholder="juan@ejemplo.com"
          />
        </Field>

        <Field label="Teléfono" error={errors.phone?.message}>
          <input
            {...register('phone')}
            type="text"
            inputMode="numeric"
            className={inputClass(!!errors.phone)}
            placeholder="5551234567"
          />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Empresa" error={errors.company?.message}>
            <input
              {...register('company')}
              type="text"
              className={inputClass(!!errors.company)}
              placeholder="Acme Corp"
            />
          </Field>
          <Field label="Ciudad" error={errors.city?.message}>
            <input
              {...register('city')}
              type="text"
              className={inputClass(!!errors.city)}
              placeholder="Ciudad de México"
            />
          </Field>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-50 transition-colors"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
          >
            {isSubmitting ? 'Creando…' : 'Crear usuario'}
          </button>
        </div>
      </form>
    </dialog>
  )
}

function Field({
  label,
  error,
  children,
}: {
  label: string
  error?: string
  children: ReactNode
}) {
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
