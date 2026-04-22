'use client'
import { useState, useEffect, useRef, useMemo } from 'react'
import { useJobs, useUpdateJob } from '@/lib/useJobs'
import PorQueNoInput from '@/components/shared/PorQueNoInput'
import type { Estado } from '@/lib/types'

export default function SwipeClient() {
  const { data: jobs, isLoading, error } = useJobs()
  const { mutate } = useUpdateJob()

  const queue = useMemo(
    () => (jobs ?? []).filter((j) => j.estado !== 'descartada' && j.estado !== 'oferta'),
    [jobs]
  )

  const [idx, setIdx] = useState(0)
  const textRef = useRef<HTMLInputElement>(null)

  const job = queue[idx]
  const total = queue.length

  const next = () => setIdx((i) => Math.min(total - 1, i + 1))
  const prev = () => setIdx((i) => Math.max(0, i - 1))

  const mark = (estado: Estado) => {
    if (!job) return
    mutate({ id: job.id, patch: { estado } })
    next()
  }

  const discard = () => {
    if (!job) return
    mutate({ id: job.id, patch: { estado: 'descartada' } })
    next()
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = document.activeElement?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      if (e.key === 'j' || e.key === 'ArrowRight') next()
      if (e.key === 'k' || e.key === 'ArrowLeft')  prev()
      if (e.key === 'd') discard()
      if (e.key === 'i') mark('interesante')
      if (e.key === 'a') mark('aplicada')
      if (e.key === '/') { e.preventDefault(); textRef.current?.focus() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (isLoading) return <div className="v1-root paper-bg" style={{ padding: 40 }}><span className="mono muted">Cargando ofertas…</span></div>
  if (error)     return <div className="v1-root paper-bg" style={{ padding: 40 }}><span className="mono" style={{ color: 'var(--danger)' }}>Error: {String(error)}</span></div>
  if (!job)      return <div className="v1-root paper-bg" style={{ padding: 40 }}><span className="mono muted">Sin ofertas pendientes 🎉</span></div>

  const keywords = job.matched_keywords ?? []

  return (
    <div className="v1-root paper-bg">
      <header className="v1-header">
        <div className="v1-header-left">
          <div className="sk-title" style={{ fontSize: 22 }}>Triage de ofertas</div>
          <div className="mono muted">una-a-una · estado: <b>{job.estado ?? 'pendiente'}</b></div>
        </div>
        <div className="v1-header-mid">
          <div className="mono muted">#{job.id} · {job.posted_at ?? '—'}</div>
          <h2 className="sk-title sk-scribble-under v1-puesto">{job.role}</h2>
          <div className="v1-empresa">@ {job.company ?? '—'}</div>
        </div>
        <div className="v1-progress">
          <div className="sk-title" style={{ fontSize: 20 }}>
            {idx + 1} <span className="muted">/ {total}</span>
          </div>
          <div className="v1-bar sk-box-flat">
            <div className="v1-bar-fill" style={{ width: `${((idx + 1) / total) * 100}%` }} />
          </div>
        </div>
      </header>

      <div className="v1-stage">
        <button className="sk-btn v1-side-btn" onClick={prev} disabled={idx === 0}>←</button>

        <div className="v1-card-stack">
          {idx + 2 < total && <div className="v1-card-peek v1-card-peek-2" />}
          {idx + 1 < total && <div className="v1-card-peek v1-card-peek-1" />}

          <article key={job.id} className="v1-card sk-box sk-shadow">
            <div className="v1-card-grid">

              <section className="v1-desc-block sk-box-dashed">
                <div className="v1-block-head">
                  <span className="sk-title v1-block-title">descripción</span>
                  <a href={job.url} target="_blank" rel="noreferrer" className="mono muted" style={{ fontSize: 11 }}>🔗 ver oferta</a>
                </div>
                <div className="v1-desc-body">{job.description ?? '—'}</div>
              </section>

              <section className="v1-reqs-block sk-box-dashed">
                <div className="v1-block-head">
                  <span className="sk-title v1-block-title">requisitos</span>
                </div>
                <div className="v1-desc-body">{job.requirements ?? '—'}</div>
              </section>

              <aside className="v1-sidebar">
                <div className="v1-meta-line">
                  {job.salary    && <span className="sk-chip">💰 {job.salary}</span>}
                  {job.location  && <span className="sk-chip">📍 {job.location}</span>}
                  {job.work_mode && <span className="sk-chip">⏱ {job.work_mode}</span>}
                  {job.seniority && <span className="sk-chip">🎯 {job.seniority}</span>}
                  {job.source    && <span className="sk-chip mono" style={{ fontSize: 11 }}>{job.source}</span>}
                </div>
                {keywords.length > 0 && (
                  <div className="v1-stack-line">
                    {keywords.map((k) => <span key={k} className="sk-chip sk-chip-accent">{k}</span>)}
                  </div>
                )}
              </aside>
            </div>
          </article>
        </div>

        <button className="sk-btn v1-side-btn" onClick={next} disabled={idx === total - 1}>→</button>
      </div>

      <div className="v1-writer-compact sk-box">
        <label className="sk-title v1-pqn-label" htmlFor="v1-pqn-input">
          por_que_no
        </label>
        <PorQueNoInput jobId={job.id} value={job.por_que_no} />
      </div>

      <div className="v1-actions">
        <button className="sk-btn sk-btn-danger" onClick={discard}>
          ✗ Descartar <span className="sk-kbd">D</span>
        </button>
        <button className="sk-btn" onClick={() => mark('pendiente')}>Dejar pendiente</button>
        <button className="sk-btn" onClick={() => mark('interesante')}>
          ★ Interesante <span className="sk-kbd">I</span>
        </button>
        <button className="sk-btn sk-btn-good" onClick={() => mark('aplicada')}>
          ✓ Aplicar <span className="sk-kbd">A</span>
        </button>
        <span className="v1-legend mono">
          <span className="sk-kbd">J/K</span> navegar · <span className="sk-kbd">/</span> motivo
        </span>
      </div>
    </div>
  )
}
