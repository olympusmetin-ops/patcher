import { sql } from "@/lib/db"
import { NextResponse } from "next/server"

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
}

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders })
}

// GET /api/stats - Returns dashboard statistics
export async function GET() {
  try {
    // Active users (users downloading in last 10 seconds)
    const activeUsersResult = await sql`
      SELECT COUNT(DISTINCT ip_address) as count 
      FROM download_logs 
      WHERE started_at > NOW() - INTERVAL '10 seconds'
    `
    const activeUsers = Number(activeUsersResult[0]?.count || 0)

    // Average download speed today (weighted by file size)
    const avgSpeedResult = await sql`
      SELECT CASE 
        WHEN SUM(file_size) > 0 THEN SUM(download_speed * file_size) / SUM(file_size)
        ELSE 0 
      END as weighted_avg_speed
      FROM download_logs 
      WHERE DATE(started_at) = CURRENT_DATE
      AND file_path != 'heartbeat' 
      AND download_speed > 0 
      AND completed_at IS NOT NULL
      AND file_size > 0
    `
    const avgSpeed = Math.round((avgSpeedResult[0]?.weighted_avg_speed || 0) * 100) / 100

    // Data transferred today (in GB)
    const dataResult = await sql`
      SELECT COALESCE(SUM(file_size), 0) / 1024.0 / 1024.0 / 1024.0 as data_gb
      FROM download_logs 
      WHERE DATE(started_at) = CURRENT_DATE 
      AND file_path != 'heartbeat' 
      AND completed_at IS NOT NULL
    `
    const dataToday = Math.round((dataResult[0]?.data_gb || 0) * 1000) / 1000

    // Top downloaded files today
    const topFiles = await sql`
      SELECT file_path, COUNT(*) as download_count 
      FROM download_logs 
      WHERE DATE(started_at) = CURRENT_DATE 
      AND file_path != 'heartbeat' 
      GROUP BY file_path 
      ORDER BY download_count DESC 
      LIMIT 5
    `

    // Hourly download data
    const hourlyStats = await sql`
      SELECT 
        EXTRACT(HOUR FROM started_at)::int as hour,
        COALESCE(SUM(file_size), 0) / 1024.0 / 1024.0 as data_mb
      FROM download_logs 
      WHERE DATE(started_at) = CURRENT_DATE 
      AND file_path != 'heartbeat' 
      AND completed_at IS NOT NULL
      GROUP BY hour 
      ORDER BY hour
    `

    // Fill in all 24 hours
    const hourlyData = Array.from({ length: 24 }, (_, i) => ({
      hour: i.toString().padStart(2, "0"),
      data_mb: 0,
    }))

    hourlyStats.forEach((stat) => {
      const hourIndex = Number(stat.hour)
      if (hourIndex >= 0 && hourIndex < 24) {
        hourlyData[hourIndex].data_mb = Math.round(stat.data_mb * 100) / 100
      }
    })

    // Total files count
    const filesResult = await sql`SELECT COUNT(*) as count FROM files WHERE is_active = TRUE`
    const totalFiles = Number(filesResult[0]?.count || 0)

    return NextResponse.json(
      {
        active_users: activeUsers,
        data_transferred: {
          today_gb: dataToday,
        },
        avg_download_speed: avgSpeed,
        top_files: topFiles,
        hourly_data: hourlyData,
        system: {
          total_files: totalFiles,
          disk_usage_mb: 0, // Not applicable - files are on Hostinger
        },
        last_updated: new Date().toISOString(),
      },
      { headers: corsHeaders }
    )
  } catch (error) {
    console.error("Error fetching stats:", error)
    return NextResponse.json(
      { error: "Database error" },
      { status: 500, headers: corsHeaders }
    )
  }
}

// POST /api/stats - Clear logs (admin only)
export async function POST(request: Request) {
  try {
    const body = await request.json()

    if (body.action === "clear_logs") {
      const result = await sql`DELETE FROM download_logs RETURNING id`
      return NextResponse.json(
        { success: true, deleted: result.length },
        { headers: corsHeaders }
      )
    }

    return NextResponse.json(
      { error: "Invalid action" },
      { status: 400, headers: corsHeaders }
    )
  } catch (error) {
    console.error("Error clearing logs:", error)
    return NextResponse.json(
      { error: "Database error" },
      { status: 500, headers: corsHeaders }
    )
  }
}
