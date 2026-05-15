import { sql } from "@/lib/db"
import { NextRequest, NextResponse } from "next/server"

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
}

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders })
}

// POST /api/download-log - Log a download event from patcher client
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { file_path, file_size, download_speed, completed } = body

    // Get client IP
    const forwardedFor = request.headers.get("x-forwarded-for")
    const realIp = request.headers.get("x-real-ip")
    const clientIP = forwardedFor?.split(",")[0] || realIp || "unknown"

    if (!file_path) {
      return NextResponse.json(
        { error: "file_path is required" },
        { status: 400, headers: corsHeaders }
      )
    }

    if (completed) {
      // Log completed download
      await sql`
        INSERT INTO download_logs (ip_address, file_path, file_size, download_speed, started_at, completed_at)
        VALUES (${clientIP}, ${file_path}, ${file_size || 0}, ${download_speed || 0}, NOW(), NOW())
      `
    } else {
      // Log started download
      await sql`
        INSERT INTO download_logs (ip_address, file_path, file_size, download_speed, started_at)
        VALUES (${clientIP}, ${file_path}, ${file_size || 0}, ${download_speed || 0}, NOW())
      `
    }

    return NextResponse.json({ success: true }, { headers: corsHeaders })
  } catch (error) {
    console.error("Error logging download:", error)
    return NextResponse.json(
      { error: "Failed to log download" },
      { status: 500, headers: corsHeaders }
    )
  }
}
