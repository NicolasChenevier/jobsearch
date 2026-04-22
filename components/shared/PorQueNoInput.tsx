'use client'
import { useState, useEffect, useRef } from 'react'
import { useUpdateJob } from '@/lib/useJobs'
import MotivosButtons from './MotivosButtons'

interface Props {
  jobId: number
  value: string | null
  multiline?: boolean
}

export default function PorQueNoInput({ jobId, value, multiline = false }: Props) {
  const [text, setText] = useState(value ?? '')
  const [saving, setSaving] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const { mutate } = useUpdateJob()
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => { setText(value ?? '') }, [value])

  const save = (val: string) => {
    if (timerRef.current) clearTimeout(timerRef.current)
    setSaving('saving')
    timerRef.current = setTimeout(() => {
      mutate(
        { id: jobId, patch: { por_que_no: val || null } },
        {
          onSuccess: () => { setSaving('saved'); setTimeout(() => setSaving('idle'), 1500) },
          onError: () => { setSaving('error'); setTimeout(() => setSaving('idle'), 2000) },
        }
      )
    }, 500)
  }

  const handleChange = (val: string) => {
    setText(val)
    save(val)
  }

  return (
    <div>
      {multiline ? (
        <textarea
          className="sk-input sk-textarea"
          value={text}
          onChange={(e) => handleChange(e.target.value)}
          placeholder="¿Por qué no esta oferta?"
          rows={2}
          style={{ width: '100%', resize: 'vertical' }}
        />
      ) : (
        <input
          className="sk-input"
          type="text"
          value={text}
          onChange={(e) => handleChange(e.target.value)}
          placeholder="¿Por qué no?"
          style={{ width: '100%' }}
        />
      )}
      <MotivosButtons current={text} onSelect={handleChange} />
      {saving === 'saving' && <span className="mono muted" style={{ fontSize: 11 }}>guardando…</span>}
      {saving === 'saved'  && <span className="mono" style={{ fontSize: 11, color: 'var(--good)' }}>✓ guardado</span>}
      {saving === 'error'  && <span className="mono" style={{ fontSize: 11, color: 'var(--danger)' }}>⚠ error al guardar</span>}
    </div>
  )
}
