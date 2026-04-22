export type Estado =
  | 'pendiente'
  | 'interesante'
  | 'aplicada'
  | 'entrevista'
  | 'descartada'
  | 'oferta'

export interface Job {
  id: number
  url: string
  posted_at: string | null
  role: string
  company: string | null
  description: string | null
  requirements: string | null
  work_mode: string | null
  location: string | null
  salary: string | null
  source: string | null
  seniority: string | null
  matched_keywords: string[] | null
  raw_snippet: string | null
  inserted_at: string
  updated_at: string
  por_que_no: string | null
  estado: Estado | null
}

export type JobPatch = Partial<Pick<Job, 'por_que_no' | 'estado'>>

export const ESTADOS: { value: Estado; label: string; color: string }[] = [
  { value: 'pendiente',    label: 'Pendiente',    color: '#888' },
  { value: 'interesante',  label: 'Interesante',  color: '#2563eb' },
  { value: 'aplicada',     label: 'Aplicada',     color: '#7c3aed' },
  { value: 'entrevista',   label: 'Entrevista',   color: '#d97706' },
  { value: 'descartada',   label: 'Descartada',   color: '#dc2626' },
  { value: 'oferta',       label: 'Oferta',       color: '#16a34a' },
]

export const MOTIVOS_SUGERIDOS = [
  'Oferta caducada',
  'Salario bajo',
  'Stack legacy',
  'Solo presencial',
  'Empresa desconocida',
  'Requiere más seniority',
  'Demasiado lejos',
  'Ya no me interesa el rol',
  'Mala reputación empresa',
]
