import { sql } from "./db"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import { cookies } from "next/headers"

const JWT_SECRET = process.env.JWT_SECRET || "metin2-patcher-secret-key-change-in-production"

export interface JWTPayload {
  userId: number
  username: string
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12)
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

export function createToken(payload: JWTPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" })
}

export function verifyToken(token: string): JWTPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload
  } catch {
    return null
  }
}

export async function getSession(): Promise<JWTPayload | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get("admin_token")?.value
  if (!token) return null
  return verifyToken(token)
}

export async function createAdminUser(username: string, password: string): Promise<boolean> {
  try {
    const passwordHash = await hashPassword(password)
    await sql`
      INSERT INTO admin_users (username, password_hash)
      VALUES (${username}, ${passwordHash})
      ON CONFLICT (username) DO NOTHING
    `
    return true
  } catch {
    return false
  }
}

export async function validateAdmin(username: string, password: string): Promise<JWTPayload | null> {
  const result = await sql`
    SELECT id, username, password_hash FROM admin_users WHERE username = ${username}
  `
  
  if (result.length === 0) return null
  
  const user = result[0]
  const isValid = await verifyPassword(password, user.password_hash)
  
  if (!isValid) return null
  
  // Update last login
  await sql`UPDATE admin_users SET last_login = NOW() WHERE id = ${user.id}`
  
  return { userId: user.id, username: user.username }
}

export async function ensureDefaultAdmin(): Promise<void> {
  const result = await sql`SELECT COUNT(*) as count FROM admin_users`
  if (Number(result[0].count) === 0) {
    await createAdminUser("admin", "admin123")
  }
}
