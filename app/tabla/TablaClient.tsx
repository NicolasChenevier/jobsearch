'use client'
import { useState, useEffect, useMemo } from 'react'
import { useJobs } from '@/lib/useJobs'
import PorQueNoInput from '@/components/shared/PorQueNoInput'
import EstadoSelect from '@/components/shared/EstadoSelect'
import { ESTADOS } from '@/lib/types'
import type { Estado } from '@/lib/types'

type SortKey = 'posted_at' | 'company' | 'estado'

export default function TablaClient() {
  const { data: jobs, isLoading } = useJobs()
  const [modalId, setModalId] = useState<number | null>(null)
  const [sortBy, setSortBy] = useState<SortKey>('posted_at')
  const [sortDir, setSortDir] = useState<1 | -1>(-1)
  const [soloSinPqn, setSoloSinPqn] = useState(false)
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    if (!jobs) return []
    let list = [...jobs]
    if (soloSinPqn) list = list.filter((j) => !j.por_que_no)
    if (query) {
      const q = query.toLowerCase()
      list = list.filter((j) =>
        j.role.toLowerCase().includes(q) ||
        j.company?.toLowerCase().includes(q) ||
        j.location?.toLowerCase().includes(q)
      )
    }
    list.sort((a, b) => {
      const av = (a[sortBy] ?? '') as string
      const bv = (b[sortBy] ?? '') as string
      return av < bv ? -sortDir : av > bv ? sortDir : 0
    })
    return list
  }, [jobs, sortBy, sortDir, soloSinPqn, query])

  const modalJob = jobs?.find((j) => j.id === modalId) ?? null
  const modalIdx = filtered.findIndex((j) => j.id === modalId)

  const openModal = (id: number) => setModalId(id)
  const closeModal = () => setModalId(null)

  const modalNext = () => {
    if (modalIdx < filtered.length - 1) setModalId(filtered[modalIdx + 1].id)
  }
  const modalPrev = () => {
    if (modalIdx > 0) setModalId(filtered[modalIdx - 1].id)
  }

  useEffect(() => {
    if (!modalId) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal()
      const tag = document.activeElement?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      if (e.key === 'j' || e.key === 'ArrowDown') { e.preventDefault(); modalNext() }
      if (e.key === 'k' || e.key === 'ArrowUp')   { e.preventDefault(); modalPrev() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [modalId, modalIdx, filtered])

  const toggleSort = (key: SortKey) => {
    if (sortBy === key) setSortDir((d) => (d === 1 ? -1 : 1))
    else { setSortBy(key); setSortDir(-1) }
  }
  const sortIcon = (key: SortKey) => sortBy === key ? (sortDir === 1 ? ' ↑' : ' ↓') : ''

  const total = jobs?.length ?? 0
  const sinPqn = jobs?.filter((j) => !j.por_que_no).length ?? 0
  const conPqn = total - sinPqn

  if (isLoading) return <div className="v3-root paper-bg" style={{ padding: 40 }}><span className="mono muted">Cargando…</span></div>

  return (
    <div className="v3-root paper-bg">
      <div className="v3-toolbar">
        <div className="v3-stats sk-box-flat">
          <span className="mono">{total} total</span>
          <span className="mono" style={{ color: 'var(--good)' }}>✓ {conPqn} revisadas</span>
          <span className="mono muted">{sinPqn} pendientes</span>
        </div>
        <input
          className="sk-input"
          placeholder="Buscar…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          style={{ width: 200 }}
        />
        <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, cursor: 'pointer' }}>
          <input type="checkbox" checked={soloSinPqn} onChange={(e) => setSoloSinPqn(e.target.checked)} />
          <span className="mono" style={{ fontSize: 11 }}>solo sin por_que_no</span>
        </label>
      </div>

      <div className="v3-table-wrap">
        <table className="v3-table sk-box-flat">
          <thead>
            <tr>
              <th onClick={() => toggleSort('posted_at')} style={{ cursor: 'pointer' }}>
                Fecha{sortIcon('posted_at')}
              </th>
              <th>Rol / Empresa</th>
              <th>Ubicación</th>
              <th onClick={() => toggleSort('estado')} style={{ cursor: 'pointer' }}>
                Estado{sortIcon('estado')}
              </th>
              <th>por_que_no</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((j) => (
              <tr
                key={j.id}
                onClick={() => openModal(j.id)}
                className={`v3-row${j.estado === 'descartada' ? ' v3-row-descartada' : ''}`}
                style={{ cursor: 'pointer' }}
              >
                <td className="mono" style={{ fontSize: 12, whiteSpace: 'nowrap' }}>{j.posted_at ?? '—'}</td>
                <td>
                  <div style={{ fontWeight: 600 }}>{j.role}</div>
                  <div className="mono muted" style={{ fontSize: 12 }}>{j.company ?? '—'}</div>
                </td>
                <td className="mono" style={{ fontSize: 12 }}>{j.location ?? '—'}</td>
                <td>
                  <span className={`sk-chip estado-${j.estado ?? 'pendiente'}`} style={{ fontSize: 11 }}>
                    {j.estado ?? 'pendiente'}
                  </span>
                </td>
                <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {j.por_que_no
                    ? <span className="mono" style={{ fontSize: 11 }}>{j.por_que_no}</span>
                    : <span className="mono muted" style={{ fontSize: 11 }}>—</span>
                  }
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {modalJob && (
        <>
          <div className="v3-overlay" onClick={closeModal} />
          <div className="v3-modal sk-box sk-shadow">
            <div className="v3-modal-header">
              <div>
                <div className="mono muted" style={{ fontSize: 11 }}>
                  {modalIdx + 1} / {filtered.length} · #{modalJob.id}
                </div>
                <h2 className="sk-title" style={{ fontSize: 20 }}>{modalJob.role}</h2>
                <div className="mono muted">@ {modalJob.company ?? '—'} · {modalJob.location ?? '—'}</div>
              </div>
              <div style={{ display: 'flex', gap: 6, alignItems: 'flex-start' }}>
                <EstadoSelect jobId={modalJob.id} value={modalJob.estado} />
                <a href={modalJob.url} target="_blank" rel="noreferrer" className="sk-btn mono" style={{ fontSize: 11 }}>🔗</a>
                <button className="sk-btn" onClick={closeModal} style={{ fontSize: 13 }}>✗</button>
              </div>
            </div>

            <div className="v3-modal-chips">
              {modalJob.salary    && <span className="sk-chip">💰 {modalJob.salary}</span>}
              {modalJob.work_mode && <span className="sk-chip">⏱ {modalJob.work_mode}</span>}
              {modalJob.seniority && <span className="sk-chip">🎯 {modalJob.seniority}</span>}
              {(modalJob.matched_keywords ?? []).map((k) => (
                <span key={k} className="sk-chip sk-chip-accent">{k}</span>
              ))}
            </div>

            <div className="v3-modal-body">
              <div className="v3-modal-col">
                <div className="sk-title" style={{ fontSize: 13, marginBottom: 6 }}>Descripción</div>
                <div className="v3-modal-text">{modalJob.description ?? '—'}</div>
              </div>
              <div className="v3-modal-col">
                <div className="sk-title" style={{ fontSize: 13, marginBottom: 6 }}>Requisitos</div>
                <div className="v3-modal-text">{modalJob.requirements ?? '—'}</div>
              </div>
            </div>

            <div className="v3-pqn sk-box-dashed">
              <label className="sk-title" style={{ fontSize: 14 }}>por_que_no</label>
              <PorQueNoInput jobId={modalJob.id} value={modalJob.por_que_no} multiline />
            </div>

            <div className="v3-modal-nav">
              <button className="sk-btn" onClick={modalPrev} disabled={modalIdx === 0}>
                ← <span className="sk-kbd">K</span>
              </button>
              <button className="sk-btn" onClick={modalNext} disabled={modalIdx === filtered.length - 1}>
                <span className="sk-kbd">J</span> →
              </button>
              <span className="mono muted" style={{ marginLeft: 'auto', fontSize: 11 }}>
                <span className="sk-kbd">Esc</span> cerrar
              </span>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
