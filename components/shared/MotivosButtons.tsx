'use client'
import { MOTIVOS_SUGERIDOS } from '@/lib/types'

interface Props {
  current: string | null
  onSelect: (m: string) => void
}

export default function MotivosButtons({ current, onSelect }: Props) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
      {MOTIVOS_SUGERIDOS.map((m) => (
        <button
          key={m}
          className={`sk-chip${current === m ? ' sk-chip-active' : ''}`}
          onClick={() => onSelect(current === m ? '' : m)}
          type="button"
        >
          {m}
        </button>
      ))}
    </div>
  )
}
