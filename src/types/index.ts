export interface WorkerRecord {
  id: string
  created_at: string
  planning: string
  style_number: string
  so_number: string
  line_number: string
  worker_id: string
  worker_name: string
  point: number
  machine: string
  machine_setup: string
  image_url?: string
  user_id: string
}

export interface Profile {
  id: string
  email: string
  full_name?: string
  avatar_url?: string
}

export interface StatCard {
  title: string
  value: string | number
  icon: string
  change?: string
  changeType?: 'positive' | 'negative' | 'neutral'
}
