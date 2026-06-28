import { supabase } from './supabase'
import type { WorkerRecord } from '@/types'

const DEMO_MODE = !supabase?.from

function notFound(msg: string): never {
  throw new Error(msg)
}

export async function getRecords(search?: string, limit = 50) {
  if (DEMO_MODE) return [] as WorkerRecord[]

  let query = supabase
    .from('worker_records')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit)

  if (search) {
    query = query.or(
      `worker_name.ilike.%${search}%,style_number.ilike.%${search}%,worker_id.ilike.%${search}%`
    )
  }

  const { data, error } = await query
  if (error) throw error
  return data as WorkerRecord[]
}

export async function getRecordById(id: string) {
  if (DEMO_MODE) notFound('Demo mode: no records')

  const { data, error } = await supabase
    .from('worker_records')
    .select('*')
    .eq('id', id)
    .single()

  if (error) throw error
  return data as WorkerRecord
}

export async function createRecord(record: Omit<WorkerRecord, 'id' | 'created_at'>) {
  if (DEMO_MODE) return null

  const { data, error } = await supabase
    .from('worker_records')
    .insert(record)
    .select()
    .single()

  if (error) throw error
  return data as WorkerRecord
}

export async function updateRecord(id: string, record: Partial<WorkerRecord>) {
  if (DEMO_MODE) notFound('Demo mode: update unavailable')

  const { data, error } = await supabase
    .from('worker_records')
    .update(record)
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data as WorkerRecord
}

export async function deleteRecord(id: string) {
  if (DEMO_MODE) notFound('Demo mode: delete unavailable')

  const { error } = await supabase
    .from('worker_records')
    .delete()
    .eq('id', id)

  if (error) throw error
}

export async function uploadImage(file: File, userId: string) {
  if (DEMO_MODE) return ''

  const fileExt = file.name.split('.').pop()
  const fileName = `${userId}/${Date.now()}.${fileExt}`
  const { data, error } = await supabase.storage
    .from('record-images')
    .upload(fileName, file)

  if (error) throw error

  const { data: { publicUrl } } = supabase.storage
    .from('record-images')
    .getPublicUrl(data.path)

  return publicUrl
}

export async function getStats() {
  if (DEMO_MODE) return { totalWorkers: 0, totalStyles: 0, totalRecords: 0 }

  const { data: totalWorkers, error: workersError } = await supabase
    .from('worker_records')
    .select('worker_id', { count: 'exact', head: true })

  const { data: totalStyles, error: stylesError } = await supabase
    .from('worker_records')
    .select('style_number', { count: 'exact', head: true })

  const { count: totalRecords, error: recordsError } = await supabase
    .from('worker_records')
    .select('*', { count: 'exact', head: true })

  if (workersError || stylesError || recordsError) throw workersError || stylesError || recordsError

  return {
    totalWorkers: totalWorkers?.length || 0,
    totalStyles: totalStyles?.length || 0,
    totalRecords: totalRecords || 0,
  }
}
