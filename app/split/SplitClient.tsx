'use client'
import { useState, useEffect, useMemo } from 'react'
import { useJobs } from '@/lib/useJobs'
import PorQueNoInput from '@/components/shared/PorQueNoInput'
import EstadoSelect from '@/components/shared/EstadoSelect'
import type { Job, Estado } from '@/lib/types'
import { ESTADOS } from '@/lib/types'

export default function SplitClient() {
  const { data: jobs, isLoading } = useJobs()
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [query, setQuery] = useState('')
  const [filterEstado, setFilterEstado] = useState<Estado | ''>('')
  const [soloSinPqn, setSoloSinPqn] = useState(false)
  const [listIdx, setListIdx] = useState(0)

  const filtered = useMemo(() => {
    if (!jobs) return []
    return jobs.filter((j) => {
      if (soloSinPqn && j.por_que_no) return false
      if (filterEstado && j.estado !== filterEstado) return false
      if (query) {
        const q = query.toLowerCase()
        return (
          j.role.toLowerCase().includes(q) ||
          j.company?.toLowerCase().includes(q) ||
          j.location?.toLowerCase().includes(q) ||
          j.description?.toLowerCase().includes(q)
        )
      }
      return true
    })
  }, [jobs, query, filterEstado, soloSinPqn])

  const selected = jobs?.find((j) => j.id === selectedId) ?? filtered[0] ?? null

  useEffect(() => {
    if (filtered.length > 0 && !filtered.find((j) => j.id === selectedId)) {
      setSelectedId(filtered[0].id)
      setListIdx(0)
    }
  }, [filtered])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = document.activeElement?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (e.key === 'j' || e.key === 'ArrowDown') {
        e.preventDefault()
        const next = Math.min(filtered.length - 1, listIdx + 1)
        setListIdx(next)
        setSelectedId(filtered[next]?.id ?? null)
      }
      if (e.key === 'k' || e.key === 'ArrowUp') {
        e.preventDefault()
        const prev = Math.max(0, listIdx - 1)
        setListIdx(prev)
        setSelectedId(filtered[prev]?.id ?? null)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (isLoading) return <div className="v2-root paper-bg" style={{ padding: 40 }}><span className="mono muted">Cargando…</span></div>

  return (
    <div className="v2-root paper-bg">
      {/* Sidebar list */}
      <aside className="v2-sidebar">
        <div className="v2-filters">
          <input
            className="sk-input"
            placeholder="Buscar…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ width: '100%' }}
          />
          <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
            <select
              className="sk-input"
              value={filterEstado}
              onChange={(e) => setFilterEstado(e.target.value as Estado | '')}
              style={{ flex: 1, minWidth: 100 }}
            >
              <option value="">Todos</option>
              {ESTADOS.map((e) => (
                <option key={e.value} value={e.value}>{e.label}</option>
              ))}
            </select>
            <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={soloSinPqn}
                onChange={(e) => setSoloSinPqn(e.target.checked)}
              />
              <span className="mono" style={{ fontSize: 11 }}>sin pqn</span>
            </label>
          </div>
          <div className="mono muted" style={{ fontSize: 11 }}>{filtered.length} ofertas</div>
        </div>

        <ul className="v2-list">
          {filtered.map((j, i) => (
            <li
              key={j.id}
              className={`v2-item${j.id === selectedId ? ' v2-item-active' : ''}${j.estado === 'descartada' ? ' v2-item-descartada' : ''}`}
              onClick={() => { setSelectedId(j.id); setListIdx(i) }}
            >
              <div className="v2-item-role">{j.role}</div>
              <div className="v2-item-meta mono">
                {j.company ?? '—'} · {j.estado ?? 'pendiente'}
                {j.por_que_no && <span style={{ color: 'var(--accent)' }}> ✓</span>}
              </div>
            </li>
          ))}
          {filtered.length === 0 && <li style={{ padding: '20px 12px', opacity: 0.5 }} className="mono">Sin resultados</li>}
        </ul>
      </aside>

      {/* Detail panel */}
      {selected ? (
        <section className="v2-detail">
          <div className="v2-detail-header">
            <div>
              <h2 className="sk-title sk-scribble-under" style={{ fontSize: 22 }}>{selected.role}</h2>
              <div className="mono muted">@ {selected.company ?? '—'} · {selected.location ?? '—'}</div>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <EstadoSelect jobId={selected.id} value={selected.estado} />
              <a href={selected.url} target="_blank" rel="noreferrer" className="sk-btn mono" style={{ fontSize: 11 }}>🔗 ver</a>
            </div>
          </div>

          <div className="v2-chips">
            {selected.salary    && <span className="sk-chip">💰 {selected.salary}</span>}
            {selected.work_mode && <span className="sk-chip">⏱ {selected.work_mode}</span>}
            {selected.seniority && <span className="sk-chip">🎯 {selected.seniority}</span>}
            {selected.posted_at && <span className="sk-chip mono" style={{ fontSize: 11 }}>{selected.posted_at}</span>}
            {(selected.matched_keywords ?? []).map((k) => (
              <span key={k} className="sk-chip sk-chip-accent">{k}</span>
            ))}
          </div>

          <div className="v2-body">
            <div className="v2-col">
              <div className="sk-title" style={{ fontSize: 14, marginBottom: 6 }}>Descripción</div>
              <div className="v2-text">{selected.description ?? '—'}</div>
            </div>
            <div className="v2-col">
              <div className="sk-title" style={{ fontSize: 14, marginBottom: 6 }}>Requisitos</div>
              <div className="v2-text">{selected.requirements ?? '—'}</div>
            </div>
          </div>

          <div className="v2-pqn sk-box">
            <label className="sk-title" style={{ fontSize: 14 }}>por_que_no</label>
            <PorQueNoInput jobId={selected.id} value={selected.por_que_no} multiline />
          </div>
        </section>
      ) : (
        <section className="v2-detail" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span className="mono muted">Selecciona una oferta</span>
        </section>
      )}
    </div>
  )
}
