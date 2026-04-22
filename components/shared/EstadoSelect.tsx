'use client'
import { ESTADOS, type Estado } from '@/lib/types'
import { useUpdateJob } from '@/lib/useJobs'

interface Props {
  jobId: number
  value: Estado | null
}

export default function EstadoSelect({ jobId, value }: Props) {
  const { mutate } = useUpdateJob()

  return (
    <select
      className="sk-input"
      value={value ?? 'pendiente'}
      onChange={(e) => mutate({ id: jobId, patch: { estado: e.target.value as Estado } })}
      style={{ fontSize: 13 }}
    >
      {ESTADOS.map((e) => (
        <option key={e.value} value={e.value}>
          {e.label}
        </option>
      ))}
    </select>
  )
}
