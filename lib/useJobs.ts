'use client'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import type { Job, JobPatch } from './types'

async function fetchJobs(): Promise<Job[]> {
  const res = await fetch('/api/jobs')
  if (!res.ok) throw new Error('Error cargando ofertas')
  return res.json()
}

async function patchJob(id: number, patch: JobPatch): Promise<Job> {
  const res = await fetch(`/api/jobs/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(patch),
  })
  if (!res.ok) throw new Error('Error guardando')
  return res.json()
}

export function useJobs() {
  return useQuery({ queryKey: ['jobs'], queryFn: fetchJobs, staleTime: 30_000 })
}

export function useUpdateJob() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, patch }: { id: number; patch: JobPatch }) =>
      patchJob(id, patch),
    onMutate: async ({ id, patch }) => {
      await qc.cancelQueries({ queryKey: ['jobs'] })
      const prev = qc.getQueryData<Job[]>(['jobs'])
      qc.setQueryData<Job[]>(['jobs'], (old) =>
        old?.map((j) => (j.id === id ? { ...j, ...patch } : j)) ?? []
      )
      return { prev }
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prev) qc.setQueryData(['jobs'], ctx.prev)
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ['jobs'] }),
  })
}
