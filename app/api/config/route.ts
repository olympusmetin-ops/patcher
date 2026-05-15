import { getAllConfig, setConfig } from "@/lib/db"
import { NextResponse } from "next/server"

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
}

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders })
}

// GET /api/config - Returns patcher configuration
export async function GET() {
  try {
    const config = await getAllConfig()

    return NextResponse.json(
      {
        patcher_name: config.patcher_name || "Metin2 Patcher",
        patcher_version: config.patcher_version || "1.0.0",
        game_exe_name: config.game_exe_name || "metin2client.exe",
        config_exe_name: config.config_exe_name || "config.exe",
        maintenance_mode: config.maintenance_mode === "1",
        files_base_url: config.files_base_url || "",
      },
      { headers: corsHeaders }
    )
  } catch (error) {
    console.error("Error fetching config:", error)
    return NextResponse.json(
      { error: "Database error" },
      { status: 500, headers: corsHeaders }
    )
  }
}

// POST /api/config - Update configuration (admin only)
export async function POST(request: Request) {
  try {
    const body = await request.json()

    const allowedKeys = [
      "patcher_name",
      "patcher_version",
      "game_exe_name",
      "config_exe_name",
      "maintenance_mode",
      "files_base_url",
    ]

    for (const [key, value] of Object.entries(body)) {
      if (allowedKeys.includes(key)) {
        await setConfig(key, String(value))
      }
    }

    return NextResponse.json(
      { success: true, message: "Configuration updated" },
      { headers: corsHeaders }
    )
  } catch (error) {
    console.error("Error updating config:", error)
    return NextResponse.json(
      { error: "Database error" },
      { status: 500, headers: corsHeaders }
    )
  }
}
