import { sql } from "@/lib/db"
import { NextRequest, NextResponse } from "next/server"

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
}

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders })
}

// POST /api/heartbeat - Record user activity
export async function POST(request: NextRequest) {
  try {
    // Get client IP from headers (Vercel provides this)
    const forwardedFor = request.headers.get("x-forwarded-for")
    const realIp = request.headers.get("x-real-ip")
    const clientIP = forwardedFor?.split(",")[0] || realIp || "unknown"

    // Check if heartbeat already exists in last 2 minutes
    const existing = await sql`
      SELECT id FROM download_logs 
      WHERE ip_address = ${clientIP} 
      AND file_path = 'heartbeat'
      AND started_at > NOW() - INTERVAL '2 minutes'
      LIMIT 1
    `

    if (existing.length === 0) {
      await sql`
        INSERT INTO download_logs (ip_address, file_path, file_size, started_at)
        VALUES (${clientIP}, 'heartbeat', 0, NOW())
      `
    }

    return NextResponse.json({ success: true }, { headers: corsHeaders })
  } catch (error) {
    console.error("Error recording heartbeat:", error)
    return NextResponse.json(
      { error: "Failed to record heartbeat" },
      { status: 500, headers: corsHeaders }
    )
  }
}

// GET /api/heartbeat - Simple health check
export async function GET() {
  return NextResponse.json(
    { status: "ok", timestamp: new Date().toISOString() },
    { headers: corsHeaders }
  )
}
