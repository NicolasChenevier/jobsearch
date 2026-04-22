'use client'
import { useState, useEffect } from 'react'
import { useJobs, useUpdateJob } from '@/lib/useJobs'
import PorQueNoInput from '@/components/shared/PorQueNoInput'
import { ESTADOS } from '@/lib/types'
import type { Job, Estado } from '@/lib/types'

export default function KanbanClient() {
  const { data: jobs, isLoading } = useJobs()
  const { mutate } = useUpdateJob()
  const [peekId, setPeekId] = useState<number | null>(null)
  const [dragId, setDragId] = useState<number | null>(null)

  const peekJob = jobs?.find((j) => j.id === peekId) ?? null

  useEffect(() => {
    if (!peekId) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPeekId(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [peekId])

  const moveTo = (jobId: number, estado: Estado) => {
    mutate({ id: jobId, patch: { estado } })
  }

  if (isLoading) return <div className="v4-root paper-bg" style={{ padding: 40 }}><span className="mono muted">Cargando…</span></div>

  const jobsByEstado = (estado: Estado) =>
    (jobs ?? []).filter((j) => (j.estado ?? 'pendiente') === estado)

  return (
    <div className="v4-root paper-bg">
      <div className="v4-board">
        {ESTADOS.map((col) => {
          const colJobs = jobsByEstado(col.value)
          return (
            <div
              key={col.value}
              className="v4-col"
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragId !== null) moveTo(dragId, col.value)
                setDragId(null)
              }}
            >
              <div className="v4-col-header sk-box-flat">
                <span className="sk-title" style={{ fontSize: 14 }}>{col.label}</span>
                <span className="mono muted" style={{ fontSize: 11, marginLeft: 'auto' }}>{colJobs.length}</span>
              </div>
              <div className="v4-cards">
                {colJobs.map((j) => (
                  <KanbanCard
                    key={j.id}
                    job={j}
                    onPeek={() => setPeekId(j.id)}
                    onDragStart={() => setDragId(j.id)}
                    missingPqn={col.value === 'descartada' && !j.por_que_no}
                  />
                ))}
                {colJobs.length === 0 && (
                  <div className="v4-empty mono muted">vacío</div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Peek drawer */}
      {peekJob && (
        <>
          <div className="v4-backdrop" onClick={() => setPeekId(null)} />
          <aside className="v4-drawer sk-box sk-shadow">
            <div className="v4-drawer-header">
              <div>
                <h3 className="sk-title" style={{ fontSize: 18 }}>{peekJob.role}</h3>
                <div className="mono muted">@ {peekJob.company ?? '—'} · {peekJob.location ?? '—'}</div>
              </div>
              <button className="sk-btn" onClick={() => setPeekId(null)}>✗</button>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
              {peekJob.salary    && <span className="sk-chip">💰 {peekJob.salary}</span>}
              {peekJob.work_mode && <span className="sk-chip">⏱ {peekJob.work_mode}</span>}
              {peekJob.seniority && <span className="sk-chip">🎯 {peekJob.seniority}</span>}
              <a href={peekJob.url} target="_blank" rel="noreferrer" className="sk-btn mono" style={{ fontSize: 11 }}>🔗 ver</a>
            </div>

            <div className="v4-drawer-desc">{peekJob.description ?? '—'}</div>

            <div style={{ marginTop: 12 }}>
              <div className="sk-title" style={{ fontSize: 13, marginBottom: 4 }}>Mover a:</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {ESTADOS.filter((e) => e.value !== (peekJob.estado ?? 'pendiente')).map((e) => (
                  <button
                    key={e.value}
                    className="sk-btn"
                    style={{ fontSize: 12 }}
                    onClick={() => moveTo(peekJob.id, e.value)}
                  >
                    → {e.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="v4-drawer-pqn sk-box-dashed" style={{ marginTop: 14 }}>
              <label className="sk-title" style={{ fontSize: 13 }}>por_que_no</label>
              <PorQueNoInput jobId={peekJob.id} value={peekJob.por_que_no} multiline />
            </div>

            <div className="mono muted" style={{ fontSize: 11, marginTop: 10, textAlign: 'right' }}>
              <span className="sk-kbd">Esc</span> cerrar
            </div>
          </aside>
        </>
      )}
    </div>
  )
}

function KanbanCard({
  job,
  onPeek,
  onDragStart,
  missingPqn,
}: {
  job: Job
  onPeek: () => void
  onDragStart: () => void
  missingPqn: boolean
}) {
  return (
    <article
      className="v4-card sk-box"
      draggable
      onDragStart={onDragStart}
      onClick={onPeek}
      style={{ cursor: 'pointer' }}
    >
      <div className="v4-card-role">{job.role}</div>
      <div className="v4-card-company mono muted">{job.company ?? '—'}</div>
      {job.location && <div className="mono muted" style={{ fontSize: 11 }}>📍 {job.location}</div>}
      {(job.matched_keywords ?? []).slice(0, 3).map((k) => (
        <span key={k} className="sk-chip sk-chip-accent" style={{ fontSize: 10 }}>{k}</span>
      ))}
      {missingPqn && (
        <div className="v4-missing mono" style={{ fontSize: 11, color: 'var(--accent)' }}>⚠ falta pqn</div>
      )}
    </article>
  )
}
