import { neon } from "@neondatabase/serverless"

export const sql = neon(process.env.DATABASE_URL!)

export type Config = {
  id: number
  key_name: string
  value: string
  created_at: Date
  updated_at: Date
}

export type PatchFile = {
  id: number
  relative_path: string
  file_hash: string
  file_size: number
  last_modified: Date
  is_active: boolean
  created_at: Date
  updated_at: Date
}

export type News = {
  id: number
  title: string
  content: string
  type: "news" | "event"
  is_active: boolean
  created_at: Date
  updated_at: Date
}

export type DownloadLog = {
  id: number
  ip_address: string
  file_path: string
  file_size: number
  download_speed: number
  status: string | null
  started_at: Date
  completed_at: Date | null
}

export type AdminUser = {
  id: number
  username: string
  password_hash: string
  created_at: Date
  last_login: Date | null
}

// Helper functions
export async function getConfig(key: string): Promise<string | null> {
  const result = await sql`SELECT value FROM config WHERE key_name = ${key}`
  return result[0]?.value ?? null
}

export async function setConfig(key: string, value: string): Promise<void> {
  await sql`
    INSERT INTO config (key_name, value, updated_at) 
    VALUES (${key}, ${value}, NOW())
    ON CONFLICT (key_name) 
    DO UPDATE SET value = ${value}, updated_at = NOW()
  `
}

export async function getAllConfig(): Promise<Record<string, string>> {
  const result = await sql`SELECT key_name, value FROM config`
  return Object.fromEntries(result.map((r) => [r.key_name, r.value]))
}
