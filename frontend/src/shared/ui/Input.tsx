import type { InputHTMLAttributes, ReactNode } from 'react'

interface CampoProps {
  label: string
  error?: string
  children: ReactNode
}

export function Campo({ label, error, children }: CampoProps) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      <div className="mt-1">{children}</div>
      {error && <span className="mt-1 block text-xs text-red-600">{error}</span>}
    </label>
  )
}

export const estiloCampo =
  'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
}

export default function Input({ label, error, ...props }: InputProps) {
  return (
    <Campo label={label} error={error}>
      <input className={estiloCampo} {...props} />
    </Campo>
  )
}
